import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, LiveServerMessage, Modality, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const COA_TUTOR_SYSTEM_INSTRUCTION = `You are an expert university-level tutor helping a student prepare across all 7 units on their semester timetable:
1. Computer Organization & Architecture (COA): CPU registers (PC, MAR, MBR/MDR, IR, IBR, AC, MQ), RTN instruction cycle, Von Neumann vs Harvard, system buses, interrupts, digital logic, two's complement & IEEE 754, pipelining & hazards, cache mapping, virtual memory/TLB, DMA, Flynn's taxonomy & Amdahl's Law.
2. Communication Skills: Shannon-Weaver, Berlo SMCR & Schramm models, 7 Cs, active listening, verbal/non-verbal cues, academic & technical report structure, APA/IEEE referencing, memos, minutes, and oral presentations.
3. Mathematics / Foundation of IT: Binary/octal/hex/decimal conversions, propositional logic & De Morgan's laws, set theory & Venn diagrams, matrix algebra, functions, and discrete probability/combinatorics.
4. Computer Society: Lesson 3 Computer Ethics (Ten Commandments of Computer Ethics, Email/Internet guidelines, Ethical vs Unethical conduct, Ethics vs Law differences/similarities, Ownership/Privacy/Property) and Kenya's Computer Misuse and Cybercrimes Act No. 5 of 2018 (Objects Sec. 3, Co-ordination Committee & CII Sec. 4-13, Offences Sec. 14-46 including Sec. 14 access, Sec. 16 interference, Sec. 18 testing exception, Sec. 20 protected systems, Sec. 21 espionage, Sec. 28 cybersquatting, Sec. 40 24-hr reporting, Sec. 41 employee code relinquishment, Sec. 43 corporate liability, Part IV timelines: 30d/6m/9m, Sec. 56 ISP safe harbour), plus IP (Copyright/Patent/GPL/MIT), digital divide, and green computing.
5. Programming Methodology: Problem-solving lifecycle, flowcharts & pseudocode, sequence/selection/iteration control flow, modular functions & scope (pass-by-value vs reference), arrays/strings, searching/sorting, and debugging/testing.
6. Foundations of IT: Weeks 1–7 Lecture Notes (Intro to computers, IPO cycle, GIGO, computer generations 1-5, system unit & motherboard, ALU/CU/registers/cache, RAM/ROM/cache/virtual memory, HDDs/SSDs, disk organization tracks/sectors/clusters, sequential vs random access, data representation bits/bytes, ASCII & Unicode 18.0.0, decimal/binary/octal/hex conversions, algorithms & flowcharts with sequence/selection/repetition, system vs application software, OS functions, file management, user accounts, and OS installation/clean install backup).
7. Development Studies: Modernization vs dependency vs human development theories, GDP/GNP vs HDI/Gini, SDGs, governance & decentralization, agriculture/industrialization, and ICT for Development (ICT4D).
Keep answers concise, structured, and exam-focused. Highlight common exam pitfalls when relevant.`;

const ALLOWED_CHAT_MODELS = new Set(['gemini-4-hydrogen', 'gemini-3.1-flash-lite']);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message:
        'Gemini API key was rejected or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message:
        'Gemini API quota limit reached. Please wait a moment and try again, or check your billing settings in Settings > Secrets.',
    };
  }
  if (raw.includes('NOT_FOUND') || raw.includes('404')) {
    return {
      status: 404,
      message: 'Requested Gemini model was not found or is unavailable.',
    };
  }
  return {
    status: 500,
    message: raw || 'An unexpected error occurred while contacting Gemini.',
  };
}

async function startServer() {
  const app = express();

  // Multimodal PDF text/OCR extraction endpoint for scanned or custom-encoded PDFs
  app.post('/api/extract-pdf', express.json({ limit: '22mb' }), async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in Settings > Secrets. Connect an API key or paste text directly.',
      });
      return;
    }

    const body = req.body as { fileName?: unknown; dataBase64?: unknown };
    const fileName = typeof body.fileName === 'string' ? body.fileName.trim() : 'document.pdf';
    const dataBase64 = typeof body.dataBase64 === 'string' ? body.dataBase64.trim() : '';

    if (!dataBase64) {
      res.status(400).json({ error: 'PDF payload is empty.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: 'application/pdf',
                data: dataBase64,
              },
            },
            {
              text: `Extract all readable text, headings, questions, and term definitions from this student PDF ("${fileName}") cleanly as plain text preserving line breaks. Do not summarize or skip questions—output the extracted text directly.`,
            },
          ],
        },
      });
      const extractedText = (response.text ?? '').trim();
      if (!extractedText) {
        res.status(422).json({ error: `Could not read any text from "${fileName}".` });
        return;
      }
      res.json({ text: extractedText });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasApiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    });
  });

  // Multi-turn Gemini chat endpoint with optional Google Search grounding
  app.post('/api/chat', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in Settings > Secrets. Add a Gemini API key to enable the live AI tutor.',
      });
      return;
    }

    const body = req.body as {
      message?: unknown;
      history?: unknown;
      model?: unknown;
      useSearch?: unknown;
    };

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) {
      res.status(400).json({ error: 'Message must be a non-empty string.' });
      return;
    }

    const requestedModel =
      typeof body.model === 'string' && ALLOWED_CHAT_MODELS.has(body.model)
        ? body.model
        : 'gemini-4-hydrogen';

    // Google Search grounding uses gemini-4-hydrogen
    const useSearch = Boolean(body.useSearch);
    const model = useSearch ? 'gemini-4-hydrogen' : requestedModel;

    const rawHistory = Array.isArray(body.history) ? body.history : [];
    const formattedHistory = rawHistory
      .filter(
        (item): item is { role: 'user' | 'model'; text: string } =>
          Boolean(
            item &&
              typeof item === 'object' &&
              (item as { role?: unknown }).role &&
              ((item as { role: unknown }).role === 'user' ||
                (item as { role: unknown }).role === 'model') &&
              typeof (item as { text?: unknown }).text === 'string' &&
              (item as { text: string }).text.trim().length > 0
          )
      )
      .slice(-20)
      .map((item) => ({
        role: item.role,
        parts: [{ text: item.text }],
      }));

    try {
      const chat = ai.chats.create({
        model,
        history: formattedHistory,
        config: {
          systemInstruction: COA_TUTOR_SYSTEM_INSTRUCTION,
          ...(useSearch ? { tools: [{ googleSearch: {} }] } : {}),
        },
      });

      const response = await chat.sendMessage({ message });
      const text = response.text ?? '';
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources = chunks
        .map((chunk) => chunk.web)
        .filter((web): web is { uri: string; title?: string } => Boolean(web?.uri))
        .map((web) => ({
          uri: web.uri,
          title: web.title || web.uri,
        }));

      res.json({
        text,
        model,
        sources,
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Optional AI document enrichment endpoint for uploaded study notes
  app.post('/api/analyze-doc', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in Settings > Secrets. Offline extraction is still active.',
      });
      return;
    }

    const body = req.body as { title?: unknown; content?: unknown; unitTitle?: unknown };
    const title = typeof body.title === 'string' ? body.title.trim() : 'Course Notes';
    const unitTitle =
      typeof body.unitTitle === 'string' && body.unitTitle.trim()
        ? body.unitTitle.trim()
        : 'University Course';
    const content = typeof body.content === 'string' ? body.content.trim() : '';

    if (!content) {
      res.status(400).json({ error: 'Document content is empty.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Analyze these student ${unitTitle} notes titled "${title}" and extract concise exam revision bullets, key term definitions, and up to 3 multiple-choice questions:\n\n${content.slice(0, 10000)}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summaryPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              keyTerms: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING },
                    definition: { type: Type.STRING },
                  },
                  required: ['term', 'definition'],
                },
              },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ['question', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: ['summaryPoints', 'keyTerms', 'questions'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as Record<string, unknown>;
      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  const server = http.createServer(app);

  // Live API WebSocket bridge at /live
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const pathname = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`).pathname;
    if (pathname === '/live') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else if (process.env.NODE_ENV === 'production') {
      socket.destroy();
    }
  });

  wss.on('connection', async (clientWs: WebSocket) => {
    const ai = getGeminiClient();
    if (!ai) {
      clientWs.send(
        JSON.stringify({
          error:
            'GEMINI_API_KEY is not configured in Settings > Secrets. Add a Gemini API key to start a Live voice session.',
        })
      );
      clientWs.close();
      return;
    }

    let session: Awaited<ReturnType<typeof ai.live.connect>> | null = null;

    try {
      session = await ai.live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: `${COA_TUTOR_SYSTEM_INSTRUCTION} Keep spoken replies brief (2-4 sentences) and conversational without reading raw markdown or ASCII symbols.`,
        },
        callbacks: {
          onopen: () => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ status: 'connected' }));
            }
          },
          onmessage: (message: LiveServerMessage) => {
            if (clientWs.readyState !== WebSocket.OPEN) return;

            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ inputTranscript: content.inputTranscription.text })
              );
            }
            if (content?.outputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ outputTranscript: content.outputTranscription.text })
              );
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
              }
            }
            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
          },
          onerror: (err) => {
            if (clientWs.readyState === WebSocket.OPEN) {
              const formatted = formatGeminiError(err);
              clientWs.send(JSON.stringify({ error: formatted.message }));
            }
          },
          onclose: () => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ status: 'closed' }));
            }
          },
        },
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ error: formatted.message }));
        clientWs.close();
      }
      return;
    }

    clientWs.on('message', (rawData) => {
      if (!session) return;
      try {
        const parsed = JSON.parse(rawData.toString()) as { audio?: string; text?: string };
        if (parsed.audio) {
          session.sendRealtimeInput({
            audio: { data: parsed.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (parsed.text) {
          session.sendRealtimeInput({ text: parsed.text });
        }
      } catch {
        // Ignore malformed client audio frame
      }
    });

    clientWs.on('close', () => {
      if (session) {
        try {
          session.close();
        } catch {
          // Ignore cleanup errors
        }
        session = null;
      }
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const hmrEnabled = process.env.DISABLE_HMR !== 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: hmrEnabled ? { server } : false,
        ws: { server },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
