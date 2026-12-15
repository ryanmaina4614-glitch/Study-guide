import { useEffect, useRef, useState } from 'react';
import { BookOpenCheck, FileText, Sparkles, Trash2, Upload } from 'lucide-react';
import {
  buildStudyDocLocally,
  extractTextFromFile,
  isTextGarbledOrEmpty,
  UploadedStudyDoc,
} from '../utils/studyProfile';

interface UploadedNotesSectionProps {
  docs: UploadedStudyDoc[];
  isOnline: boolean;
  unitTitle?: string;
  sectionNumber?: string;
  onAddDoc: (doc: UploadedStudyDoc) => void;
  onUpdateDoc: (doc: UploadedStudyDoc) => void;
  onRemoveDoc: (docId: string) => void;
}

export function UploadedNotesSection({
  docs,
  isOnline,
  unitTitle = 'Computer Organization & Architecture',
  sectionNumber = '18',
  onAddDoc,
  onUpdateDoc,
  onRemoveDoc,
}: UploadedNotesSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteBody, setPasteBody] = useState('');
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isReadingFiles, setIsReadingFiles] = useState(false);
  const [enhancingId, setEnhancingId] = useState<string | null>(null);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setIsReadingFiles(true);

    try {
      for (const file of Array.from(files)) {
        try {
          const text = await extractTextFromFile(file, { allowServerOcr: isOnline });
          if (!text || text.length < 20) {
            setUploadError(
              `"${file.name}" did not contain enough readable text. Try a .txt/.md file or paste your notes directly.`
            );
            continue;
          }
          const doc = buildStudyDocLocally('', file.name, text);
          onAddDoc(doc);
        } catch (err) {
          setUploadError(
            err instanceof Error ? err.message : `Could not read "${file.name}".`
          );
        }
      }
    } finally {
      setIsReadingFiles(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handlePasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    if (pasteBody.trim().length < 20) {
      setUploadError('Please paste at least a couple of sentences or term definitions.');
      return;
    }
    const doc = buildStudyDocLocally(pasteTitle, 'pasted-notes.txt', pasteBody);
    onAddDoc(doc);
    setPasteTitle('');
    setPasteBody('');
    setShowPasteBox(false);
  };

  const handleEnhanceWithAI = async (doc: UploadedStudyDoc) => {
    if (!isOnline || enhancingId) return;
    if (isTextGarbledOrEmpty(doc.rawExcerpt)) {
      setUploadError(
        `"${doc.title}" contains unreadable/corrupted text from an earlier upload. Please delete this card and re-upload the PDF so the updated PDF reader can parse it cleanly.`
      );
      return;
    }
    setEnhancingId(doc.id);
    setUploadError(null);

    try {
      const res = await fetch('/api/analyze-doc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: doc.title,
          unitTitle,
          content: doc.rawExcerpt,
        }),
      });
      const data = (await res.json()) as {
        summaryPoints?: string[];
        keyTerms?: { term: string; definition: string }[];
        questions?: {
          question: string;
          options: string[];
          correctIndex: number;
          explanation: string;
        }[];
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || 'AI enhancement failed.');
      }

      const enhancedDoc: UploadedStudyDoc = {
        ...doc,
        aiEnhanced: true,
        summaryPoints:
          Array.isArray(data.summaryPoints) && data.summaryPoints.length > 0
            ? data.summaryPoints
            : doc.summaryPoints,
        keyTerms:
          Array.isArray(data.keyTerms) && data.keyTerms.length > 0
            ? data.keyTerms
            : doc.keyTerms,
        generatedQuestions:
          Array.isArray(data.questions) && data.questions.length > 0
            ? data.questions.map((q, idx) => ({
                id: `${doc.id}-ai-${idx}`,
                category: 'Uploaded Notes',
                question: q.question,
                options: q.options,
                correctIndex: q.correctIndex,
                explanation: q.explanation,
              }))
            : doc.generatedQuestions,
      };
      onUpdateDoc(enhancedDoc);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Could not enhance document with AI.'
      );
    } finally {
      setEnhancingId(null);
    }
  };

  return (
    <section id="sec-uploads" className="scroll-mt-24 border-t border-slate-200 pt-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-slate-500">
            <span>Works Offline</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>Grows Your Sheet &amp; Quiz Pool</span>
          </p>
          <h2 className="mt-1 font-serif text-xl font-semibold text-slate-900">
            {sectionNumber}. Your Uploaded Course Notes
          </h2>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.csv,.json,.html,.htm,.pdf"
            multiple
            onChange={(e) => handleFilesSelected(e.target.files)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => setShowPasteBox((v) => !v)}
            className="inline-flex min-h-11 sm:min-h-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showPasteBox ? 'Cancel Paste' : 'Paste Notes'}</span>
          </button>
          <button
            type="button"
            disabled={isReadingFiles}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-11 sm:min-h-0 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isReadingFiles ? 'Reading PDF...' : 'Upload Document'}</span>
          </button>
        </div>
      </div>

      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
        Upload lecture notes, slide summaries, or past-paper text files (`.txt`, `.md`, `.pdf`,
        `.csv`). Key terms and summary bullets are saved locally in your browser so your revision
        sheet, practice quiz, and PDF export keep growing with your coursework—even offline.
      </p>

      {uploadError && (
        <div className="no-print mt-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs leading-relaxed text-amber-950">
          {uploadError}
        </div>
      )}

      {showPasteBox && (
        <form
          onSubmit={handlePasteSubmit}
          className="no-print mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
        >
          <input
            type="text"
            value={pasteTitle}
            onChange={(e) => setPasteTitle(e.target.value)}
            placeholder="Topic title (e.g., Week 4 Cache Mapping Notes)"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none"
          />
          <textarea
            rows={4}
            value={pasteBody}
            onChange={(e) => setPasteBody(e.target.value)}
            placeholder="Paste lecture definitions or notes here. Tip: lines formatted as 'Term: Definition' automatically generate new multiple-choice quiz questions!"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 cursor-pointer"
            >
              Add to Revision Sheet
            </button>
          </div>
        </form>
      )}

      {docs.length === 0 ? (
        <div className="no-print mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-6 text-center">
          <BookOpenCheck className="mx-auto h-6 w-6 text-slate-400" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-slate-800">
            No custom documents uploaded yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Upload a file or paste lecture notes above to expand this guide and unlock custom quiz
            questions.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {docs.map((doc) => (
            <EditableDocCard
              key={doc.id}
              doc={doc}
              isOnline={isOnline}
              enhancingId={enhancingId}
              onUpdateDoc={onUpdateDoc}
              onRemoveDoc={onRemoveDoc}
              onEnhanceWithAI={handleEnhanceWithAI}
            />
          ))}
        </div>
      )}
    </section>
  );
}

interface EditableDocCardProps {
  doc: UploadedStudyDoc;
  isOnline: boolean;
  enhancingId: string | null;
  onUpdateDoc: (doc: UploadedStudyDoc) => void;
  onRemoveDoc: (docId: string) => void;
  onEnhanceWithAI: (doc: UploadedStudyDoc) => void;
}

function EditableDocCard({
  doc,
  isOnline,
  enhancingId,
  onUpdateDoc,
  onRemoveDoc,
  onEnhanceWithAI,
}: EditableDocCardProps) {
  const [title, setTitle] = useState(doc.title);
  const [excerpt, setExcerpt] = useState(doc.rawExcerpt);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setTitle(doc.title);
    setExcerpt(doc.rawExcerpt);
  }, [doc.id, doc.title, doc.rawExcerpt]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    setSaveStatus('saving');
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      onUpdateDoc({ ...doc, title: val.trim() || 'Untitled Notes' });
      setSaveStatus('saved');
    }, 400);
  };

  const handleExcerptChange = (val: string) => {
    setExcerpt(val);
    setSaveStatus('saving');
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      const updated = buildStudyDocLocally(title, doc.fileName, val);
      onUpdateDoc({
        ...updated,
        id: doc.id,
        title: title.trim() || updated.title,
        uploadedAt: doc.uploadedAt,
        aiEnhanced: doc.aiEnhanced,
      });
      setSaveStatus('saved');
    }, 500);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 print-break-inside-avoid shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            aria-label="Document Title"
            className="w-full font-serif text-lg font-semibold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-800 focus:outline-none px-0 py-0.5 transition-colors"
          />
          <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
            <span>{doc.fileName}</span>
            <span>·</span>
            <span>{doc.wordCount} words</span>
            <span>·</span>
            <span>{doc.generatedQuestions.length} quiz Qs</span>
            <span>·</span>
            <span className={saveStatus === 'saving' ? 'text-amber-600 font-medium' : 'text-emerald-700 font-medium'}>
              {saveStatus === 'saving' ? 'Auto-saving...' : 'All changes saved'}
            </span>
          </div>
        </div>

        <div className="no-print flex items-center gap-2 shrink-0">
          {isOnline && !doc.aiEnhanced && (
            <button
              type="button"
              disabled={enhancingId === doc.id}
              onClick={() => onEnhanceWithAI(doc)}
              className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-blue-900 hover:bg-blue-100 disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{enhancingId === doc.id ? 'Enhancing...' : 'AI Extract'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onRemoveDoc(doc.id)}
            aria-label={`Remove ${doc.title}`}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-700 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3.5 space-y-2">
        <label className="block text-xs font-semibold text-slate-600">
          Editable Notes Content / Excerpt (Auto-Saves As You Type)
        </label>
        <textarea
          rows={4}
          value={excerpt}
          onChange={(e) => handleExcerptChange(e.target.value)}
          aria-label="Editable Notes Excerpt"
          className="w-full rounded-lg border border-slate-300 bg-slate-50/50 p-3 text-sm leading-relaxed text-slate-800 focus:border-blue-800 focus:bg-white focus:outline-none transition-colors"
        />
      </div>

      {doc.keyTerms.length > 0 && (
        <div className="mt-3.5">
          <p className="text-xs font-semibold tracking-wide text-slate-500">
            Key Terms Extracted
          </p>
          <dl className="mt-2 space-y-1.5 text-sm text-slate-700">
            {doc.keyTerms.map((kt) => (
              <div key={kt.term}>
                <dt className="inline font-semibold text-slate-900">{kt.term}: </dt>
                <dd className="inline">{kt.definition}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {doc.summaryPoints.length > 0 && (
        <div className="mt-3.5">
          <p className="text-xs font-semibold tracking-wide text-slate-500">
            Summary Highlights
          </p>
          <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-slate-700 list-disc pl-5">
            {doc.summaryPoints.map((pt, idx) => (
              <li key={idx}>{pt}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
