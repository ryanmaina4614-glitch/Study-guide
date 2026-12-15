import { QuizQuestion } from '../data/coaQuizBank';

export interface ExtractedTerm {
  term: string;
  definition: string;
}

export interface UploadedStudyDoc {
  id: string;
  title: string;
  fileName: string;
  uploadedAt: string;
  wordCount: number;
  summaryPoints: string[];
  keyTerms: ExtractedTerm[];
  generatedQuestions: QuizQuestion[];
  rawExcerpt: string;
  aiEnhanced: boolean;
}

export interface TopicAccuracy {
  answered: number;
  correct: number;
}

export type RecallConfidence = 'confident' | 'review';

export interface StudyProfile {
  streakDays: number;
  lastStudyDate: string;
  totalSessions: number;
  reviewedSectionIds: string[];
  topicStats: Record<string, TopicAccuracy>;
  recallConfidence: Record<string, RecallConfidence>;
  uploadedDocs: UploadedStudyDoc[]; // legacy fallback
  unitUploadedDocs: Record<string, UploadedStudyDoc[]>;
}

const STORAGE_KEY = 'coa_study_profile_v1';

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayIsoDate(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadStudyProfile(): StudyProfile {
  const today = getTodayIsoDate();
  const yesterday = getYesterdayIsoDate();

  const fallback: StudyProfile = {
    streakDays: 1,
    lastStudyDate: today,
    totalSessions: 1,
    reviewedSectionIds: [],
    topicStats: {},
    recallConfidence: {},
    uploadedDocs: [],
    unitUploadedDocs: {},
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
      return fallback;
    }

    const parsed = JSON.parse(raw) as Partial<StudyProfile>;
    let streakDays = typeof parsed.streakDays === 'number' && parsed.streakDays > 0 ? parsed.streakDays : 1;
    let totalSessions = typeof parsed.totalSessions === 'number' && parsed.totalSessions > 0 ? parsed.totalSessions : 1;

    if (parsed.lastStudyDate !== today) {
      if (parsed.lastStudyDate === yesterday) {
        streakDays += 1;
      } else if (parsed.lastStudyDate) {
        streakDays = 1;
      }
      totalSessions += 1;
    }

    const rawConfidence =
      parsed.recallConfidence && typeof parsed.recallConfidence === 'object'
        ? parsed.recallConfidence
        : {};
    const recallConfidence: Record<string, RecallConfidence> = {};
    for (const [cardId, val] of Object.entries(rawConfidence)) {
      if (val === 'confident' || val === 'review') {
        recallConfidence[cardId] = val;
      }
    }

    const rawUnitDocs =
      parsed.unitUploadedDocs && typeof parsed.unitUploadedDocs === 'object'
        ? parsed.unitUploadedDocs
        : {};
    const unitUploadedDocs: Record<string, UploadedStudyDoc[]> = {};
    for (const [uId, docs] of Object.entries(rawUnitDocs)) {
      if (Array.isArray(docs)) {
        unitUploadedDocs[uId] = docs;
      }
    }
    // If coa doesn't have docs yet but legacy uploadedDocs exists, seed coa with them
    const legacyDocs = Array.isArray(parsed.uploadedDocs) ? parsed.uploadedDocs : [];
    if (!unitUploadedDocs['coa'] && legacyDocs.length > 0) {
      unitUploadedDocs['coa'] = legacyDocs;
    }

    const updated: StudyProfile = {
      streakDays,
      lastStudyDate: today,
      totalSessions,
      reviewedSectionIds: Array.isArray(parsed.reviewedSectionIds) ? parsed.reviewedSectionIds : [],
      topicStats: parsed.topicStats && typeof parsed.topicStats === 'object' ? parsed.topicStats : {},
      recallConfidence,
      uploadedDocs: legacyDocs,
      unitUploadedDocs,
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return fallback;
  }
}

export function saveStudyProfile(profile: StudyProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function isTextGarbledOrEmpty(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 25) return true;

  const nonSpace = trimmed.replace(/\s+/g, '');
  if (nonSpace.length < 20) return true;

  // Replacement characters or ASCII control characters indicate broken font encoding
  const badChars = (nonSpace.match(/[\uFFFD\u0000-\u0008\u000B\u000C\u000E-\u001F]/g) ?? []).length;
  if (badChars / nonSpace.length > 0.05) return true;

  // Check ratio of standard readable letters/digits/common punctuation
  const readableChars = (nonSpace.match(/[A-Za-z0-9.,;:!?'"()\-/%&+*=<>@#[\]{}]/g) ?? []).length;
  if (readableChars / nonSpace.length < 0.65) return true;

  // Ensure there are actual multi-letter words rather than random symbol fragments
  const realWords = trimmed.match(/\b[A-Za-z]{3,}\b/g) ?? [];
  return realWords.length < 4;
}

async function extractPdfWithPdfJs(bytes: Uint8Array): Promise<string> {
  const pdfjsLib = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;
  }

  const loadingTask = pdfjsLib.getDocument({
    data: bytes,
    useSystemFonts: true,
    disableFontFace: true,
  });
  const pdf = await loadingTask.promise;
  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    let pageStr = '';
    let lastY: number | null = null;

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const textItem = item as { str: string; hasEOL?: boolean; transform?: number[] };
      const y = Array.isArray(textItem.transform) ? textItem.transform[5] : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        pageStr += '\n';
      }
      pageStr += textItem.str;
      if (textItem.hasEOL) {
        pageStr += '\n';
      } else if (textItem.str && !textItem.str.endsWith(' ')) {
        pageStr += ' ';
      }
      if (y !== null) {
        lastY = y;
      }
    }

    const cleanedPage = pageStr
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (cleanedPage) {
      pageTexts.push(cleanedPage);
    }
  }

  return pageTexts.join('\n\n').trim();
}

function uint8ToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

/**
 * Extracts readable text from plain text, markdown, HTML, CSV, JSON, or PDF files.
 * PDFs are parsed locally via pdfjs-dist (supports FlateDecode & Unicode fonts offline),
 * with an optional server OCR fallback when online for scanned or custom-encoded PDFs.
 */
export async function extractTextFromFile(
  file: File,
  options?: { allowServerOcr?: boolean }
): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';

  if (ext === 'pdf' || file.type === 'application/pdf') {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    let localText = '';
    try {
      localText = await extractPdfWithPdfJs(bytes);
    } catch {
      localText = '';
    }

    if (localText && !isTextGarbledOrEmpty(localText)) {
      return localText;
    }

    // Fallback: scanned PDF or custom font encoding without ToUnicode map
    if (options?.allowServerOcr && bytes.byteLength <= 14 * 1024 * 1024) {
      const res = await fetch('/api/extract-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          dataBase64: uint8ToBase64(bytes),
        }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (res.ok && typeof data.text === 'string' && !isTextGarbledOrEmpty(data.text)) {
        return data.text.trim();
      }
      if (!res.ok && data.error) {
        throw new Error(data.error);
      }
    }

    throw new Error(
      `Could not extract readable text from "${file.name}". It may be a scanned image PDF or use custom font encoding—connect to the internet for AI PDF reading, or copy-paste the text via "Paste Notes".`
    );
  }

  const rawText = await file.text();
  if (ext === 'html' || ext === 'htm') {
    return rawText
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  return rawText.trim();
}

export function buildStudyDocLocally(titleInput: string, fileName: string, rawText: string): UploadedStudyDoc {
  const cleanText = rawText.replace(/\r\n/g, '\n').trim();
  const title =
    titleInput.trim() ||
    fileName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') ||
    'Uploaded Course Notes';

  const lines = cleanText
    .split(/\n+/)
    .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter((l) => l.length >= 18);

  // Extract term: definition pairs (e.g., "MAR: Holds the memory address...")
  const keyTerms: ExtractedTerm[] = [];
  const seenTerms = new Set<string>();

  for (const line of lines) {
    const colonMatch = line.match(/^([A-Za-z0-9\s/()-]{2,42}):\s+(.{14,220})$/);
    if (colonMatch) {
      const term = colonMatch[1].trim();
      const definition = colonMatch[2].trim();
      if (!seenTerms.has(term.toLowerCase()) && !term.toLowerCase().startsWith('http')) {
        seenTerms.add(term.toLowerCase());
        keyTerms.push({ term, definition });
      }
    }
    if (keyTerms.length >= 8) break;
  }

  // Fallback sentence extraction if no explicit Term: Definition pairs were present
  const sentences = cleanText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 25 && s.length <= 240);

  const summaryPoints = (lines.length >= 3 ? lines : sentences)
    .filter((pt) => !pt.startsWith('http'))
    .slice(0, 6);

  if (summaryPoints.length === 0 && cleanText.length > 0) {
    summaryPoints.push(cleanText.slice(0, 220));
  }

  // Build custom practice questions from extracted key terms
  const generatedQuestions: QuizQuestion[] = [];
  if (keyTerms.length >= 2) {
    const distractorPool = [
      'None of the other listed definitions accurately match this term',
      'An unrelated administrative step omitted from the primary framework',
      'A temporary placeholder excluded from formal evaluation criteria',
      'The inverse outcome produced when primary requirements are unmet',
    ];

    keyTerms.slice(0, 4).forEach((item, idx) => {
      const otherDefs = keyTerms
        .filter((_, j) => j !== idx)
        .map((t) => t.definition);
      const wrongOptions = [...otherDefs, ...distractorPool].slice(0, 3);

      generatedQuestions.push({
        id: `doc-${Date.now()}-${idx}`,
        category: 'Uploaded Notes',
        question: `From your "${title}" notes: Which description best matches "${item.term}"?`,
        options: [item.definition, ...wrongOptions],
        correctIndex: 0,
        explanation: `From "${title}": ${item.term} — ${item.definition}`,
      });
    });
  }

  const wordCount = cleanText.split(/\s+/).filter(Boolean).length;

  return {
    id: `doc-${Date.now()}`,
    title,
    fileName,
    uploadedAt: getTodayIsoDate(),
    wordCount,
    summaryPoints,
    keyTerms,
    generatedQuestions,
    rawExcerpt: cleanText.slice(0, 10000),
    aiEnhanced: false,
  };
}
