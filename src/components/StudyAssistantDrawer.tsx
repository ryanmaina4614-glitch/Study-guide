import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Globe,
  Mic,
  MicOff,
  Send,
  X,
} from 'lucide-react';

interface ChatSource {
  uri: string;
  title: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  model?: string;
  sources?: ChatSource[];
}

interface LiveTranscriptEntry {
  id: string;
  speaker: 'You' | 'Tutor';
  text: string;
}

interface StudyAssistantDrawerProps {
  open: boolean;
  onClose: () => void;
}

function pcmFloat32ToBase64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToFloat32Pcm(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 0x8000;
  }
  return float32;
}

const STARTER_PROMPTS = [
  'Explain MAR vs PC with an example',
  'Compare Shannon-Weaver vs Schramm communication models',
  'Convert 45 decimal to binary and show 2s complement',
];

export function StudyAssistantDrawer({ open, onClose }: StudyAssistantDrawerProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'voice'>('chat');

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Ask me any question across your 7 timetable units—COA, Communication Skills, Math / Foundation of IT, Computer Society, Programming Methodology, Foundations of IT, or Development Studies.',
      model: 'gemini-4-hydrogen',
    },
  ]);
  const [input, setInput] = useState('');
  const [selectedModel, setSelectedModel] = useState<'gemini-4-hydrogen' | 'gemini-3.1-flash-lite'>(
    'gemini-4-hydrogen'
  );
  const [useSearch, setUseSearch] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Live Voice state
  const [voiceActive, setVoiceActive] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<'idle' | 'connecting' | 'live'>('idle');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<LiveTranscriptEntry[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const stopVoiceSession = () => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // Ignore already-stopped nodes
      }
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }
    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close().catch(() => {});
      outputAudioCtxRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setVoiceActive(false);
    setVoiceStatus('idle');
  };

  useEffect(() => {
    return () => {
      stopVoiceSession();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopVoiceSession();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyForApi = messages
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setChatError(null);
    setIsSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyForApi,
          model: selectedModel,
          useSearch,
        }),
      });

      const data = (await res.json()) as {
        text?: string;
        model?: string;
        sources?: ChatSource[];
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || `Request failed with status ${res.status}`);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.text || 'No response generated.',
          model: data.model,
          sources: data.sources,
        },
      ]);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to reach Gemini tutor.');
    } finally {
      setIsSending(false);
    }
  };

  const startVoiceSession = async () => {
    setVoiceError(null);
    setVoiceStatus('connecting');
    setVoiceActive(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/live`);
      wsRef.current = ws;

      ws.onopen = () => {
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (event) => {
          if (wsRef.current?.readyState !== WebSocket.OPEN) return;
          const channelData = event.inputBuffer.getChannelData(0);
          const base64Audio = pcmFloat32ToBase64(channelData);
          wsRef.current.send(JSON.stringify({ audio: base64Audio }));
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      };

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data as string) as {
          status?: string;
          audio?: string;
          interrupted?: boolean;
          inputTranscript?: string;
          outputTranscript?: string;
          error?: string;
        };

        if (msg.error) {
          setVoiceError(msg.error);
          stopVoiceSession();
          return;
        }

        if (msg.status === 'connected') {
          setVoiceStatus('live');
        }

        if (msg.interrupted) {
          activeSourcesRef.current.forEach((src) => {
            try {
              src.stop();
            } catch {
              // Ignore
            }
          });
          activeSourcesRef.current.clear();
          if (outputAudioCtxRef.current) {
            nextStartTimeRef.current = outputAudioCtxRef.current.currentTime;
          }
        }

        if (msg.inputTranscript) {
          setTranscripts((prev) => [
            ...prev.slice(-14),
            { id: `in-${Date.now()}-${Math.random()}`, speaker: 'You', text: msg.inputTranscript! },
          ]);
        }

        if (msg.outputTranscript) {
          setTranscripts((prev) => [
            ...prev.slice(-14),
            { id: `out-${Date.now()}-${Math.random()}`, speaker: 'Tutor', text: msg.outputTranscript! },
          ]);
        }

        if (msg.audio && outputAudioCtxRef.current) {
          const ctx = outputAudioCtxRef.current;
          const pcm = base64ToFloat32Pcm(msg.audio);
          const audioBuffer = ctx.createBuffer(1, pcm.length, 24000);
          audioBuffer.getChannelData(0).set(pcm);

          const sourceNode = ctx.createBufferSource();
          sourceNode.buffer = audioBuffer;
          sourceNode.connect(ctx.destination);

          const startAt = Math.max(ctx.currentTime, nextStartTimeRef.current);
          sourceNode.start(startAt);
          nextStartTimeRef.current = startAt + audioBuffer.duration;

          activeSourcesRef.current.add(sourceNode);
          sourceNode.onended = () => {
            activeSourcesRef.current.delete(sourceNode);
          };
        }
      };

      ws.onerror = () => {
        setVoiceError('Live voice WebSocket connection failed.');
        stopVoiceSession();
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          stopVoiceSession();
        }
      };
    } catch (err) {
      setVoiceError(
        err instanceof Error ? err.message : 'Microphone access or Live session failed.'
      );
      stopVoiceSession();
    }
  };

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="COA Study Tutor"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopVoiceSession();
          onClose();
        }
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-serif text-lg font-semibold text-slate-900">
              COA Study Tutor
            </h2>
            <p className="text-xs text-slate-500">
              Text Q&amp;A · Search Grounding · Live Voice
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopVoiceSession();
              onClose();
            }}
            aria-label="Close Study Tutor"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="border-b border-slate-200 px-5 py-3">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === 'chat'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Chat &amp; Search
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('voice')}
              className={`rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === 'voice'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Live Voice Tutor
            </button>
          </div>
        </div>

        {activeTab === 'chat' ? (
          <>
            {/* Chat Options */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-5 py-2.5 text-xs">
              <label className="flex items-center gap-2 text-slate-700">
                <span className="font-medium">Model:</span>
                <select
                  value={selectedModel}
                  onChange={(e) =>
                    setSelectedModel(
                      e.target.value as 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite'
                    )
                  }
                  disabled={useSearch}
                  className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800 disabled:opacity-60"
                >
                  <option value="gemini-4-hydrogen">Standard (gemini-4-hydrogen)</option>
                  <option value="gemini-3.1-flash-lite">Fast (gemini-3.1-flash-lite)</option>
                </select>
              </label>

              <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useSearch}
                  onChange={(e) => setUseSearch(e.target.checked)}
                  className="rounded border-slate-300 text-blue-900"
                />
                <Globe className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Google Search</span>
              </label>
            </div>

            {/* Scrollable Thread */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <span className="mb-1 text-[11px] font-medium text-slate-400">
                    {msg.role === 'user' ? 'You' : 'COA Tutor'}
                  </span>
                  <div
                    className={`max-w-[90%] break-words rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-blue-900 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    {msg.text}

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 border-t border-slate-200 pt-2">
                        <p className="text-[11px] font-semibold text-slate-500">
                          Grounded Web Sources
                        </p>
                        <ul className="mt-1 space-y-1">
                          {msg.sources.slice(0, 4).map((src) => (
                            <li key={src.uri}>
                              <a
                                href={src.uri}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-blue-900 hover:underline break-all"
                              >
                                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>{src.title}</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isSending && (
                <div className="text-xs text-slate-500">Thinking...</div>
              )}

              {chatError && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
                  <span>{chatError}</span>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Quick Prompts & Input */}
            <div className="border-t border-slate-200 bg-white p-4">
              <div className="mb-2.5 flex flex-wrap gap-1.5">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    disabled={isSending}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-700 hover:bg-slate-100 cursor-pointer disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about registers, buses, or RTN..."
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isSending}
                  aria-label="Send message"
                  className="inline-flex items-center justify-center rounded-lg bg-blue-900 p-2.5 text-white hover:bg-blue-800 disabled:opacity-40 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col overflow-y-auto p-5">
            <div className="flex flex-1 flex-col space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-500">
                  Real-Time Spoken COA Practice · gemini-3.8-live
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  Start a live microphone session to talk through CPU components, instruction
                  cycles, or bus behavior out loud in short conversational turns.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {!voiceActive ? (
                    <button
                      type="button"
                      onClick={startVoiceSession}
                      className="inline-flex min-h-11 sm:min-h-0 items-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors cursor-pointer"
                    >
                      <Mic className="h-4 w-4" aria-hidden="true" />
                      <span>Start Voice Session</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopVoiceSession}
                      className="inline-flex min-h-11 sm:min-h-0 items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-900 hover:bg-rose-100 transition-colors cursor-pointer"
                    >
                      <MicOff className="h-4 w-4" aria-hidden="true" />
                      <span>End Voice Session</span>
                    </button>
                  )}

                  <span className="text-xs font-medium text-slate-600">
                    {voiceStatus === 'connecting'
                      ? 'Connecting...'
                      : voiceStatus === 'live'
                      ? 'Listening live'
                      : 'Microphone idle'}
                  </span>
                </div>
              </div>

              {voiceError && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
                  <span>{voiceError}</span>
                </div>
              )}

              <div className="flex flex-1 flex-col min-h-40">
                <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                  Live Transcript
                </h3>
                <div className="mt-2 flex-1 min-h-36 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 space-y-2.5 text-sm">
                  {transcripts.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Transcript lines from your voice session will appear here.
                    </p>
                  ) : (
                    transcripts.map((t) => (
                      <div key={t.id} className="leading-relaxed break-words">
                        <span className="font-semibold text-slate-900">{t.speaker}: </span>
                        <span className="text-slate-700">{t.text}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
