import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Download,
  ExternalLink,
  FileText,
  MessageSquare,
  Printer,
  Search,
  X,
} from 'lucide-react';
import { TimetableUnitMeta, UnitGuideContent, UnitTheme } from '../data/unitsData';
import {
  RecallConfidence,
  StudyProfile,
  UploadedStudyDoc,
} from '../utils/studyProfile';
import { PracticeQuiz } from './PracticeQuiz';
import { PWAInstallButton } from './PWAControls';
import { RecallFlashcards } from './RecallFlashcards';
import { UploadedNotesSection } from './UploadedNotesSection';

interface GenericUnitViewProps {
  meta: TimetableUnitMeta;
  theme: UnitTheme;
  content: UnitGuideContent;
  profile: StudyProfile;
  unitDocs: UploadedStudyDoc[];
  isOnline: boolean;
  pdfDownloaded: boolean;
  onDownloadPdf: () => void;
  onPrint: () => void;
  onOpenTutor: () => void;
  onToggleSectionReviewed: (sectionId: string) => void;
  onRateRecallCard: (cardId: string, confidence: RecallConfidence) => void;
  onResetRecallConfidence: () => void;
  onRecordQuizAnswer: (category: string, isCorrect: boolean) => void;
  onAddDoc: (doc: UploadedStudyDoc) => void;
  onUpdateDoc: (doc: UploadedStudyDoc) => void;
  onRemoveDoc: (docId: string) => void;
}

export function GenericUnitView({
  meta,
  theme,
  content,
  profile,
  unitDocs,
  isOnline,
  pdfDownloaded,
  onDownloadPdf,
  onPrint,
  onOpenTutor,
  onToggleSectionReviewed,
  onRateRecallCard,
  onResetRecallConfidence,
  onRecordQuizAnswer,
  onAddDoc,
  onUpdateDoc,
  onRemoveDoc,
}: GenericUnitViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const recallNumber = String(content.sections.length + 1).padStart(2, '0');
  const quizNumber = String(content.sections.length + 2).padStart(2, '0');
  const uploadsNumber = String(content.sections.length + 3).padStart(2, '0');

  const tocItems = useMemo(
    () => [
      ...content.sections.map((s) => ({ id: s.id, number: s.number, title: s.title })),
      { id: 'sec-recall', number: recallNumber, title: 'Recall Flashcards' },
      { id: 'sec-quiz', number: quizNumber, title: 'Practice Quiz' },
      { id: 'sec-uploads', number: uploadsNumber, title: 'Uploaded Course Notes' },
    ],
    [content.sections, recallNumber, quizNumber, uploadsNumber]
  );

  const visibleSections = useMemo(() => {
    if (!normalizedQuery) return content.sections;
    return content.sections.filter((sec) => {
      const hay = [
        sec.title,
        sec.overview ?? '',
        ...(sec.bullets?.map((b) => `${b.lead} ${b.text}`) ?? []),
        ...(sec.table?.rows.flat() ?? []),
        sec.codeBlock ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [content.sections, normalizedQuery]);

  const customQuestions = useMemo(
    () => unitDocs.flatMap((d) => d.generatedQuestions),
    [unitDocs]
  );

  const reviewedCountForUnit = tocItems.filter((item) =>
    profile.reviewedSectionIds.includes(item.id)
  ).length;

  return (
    <>
      {/* Unit-Themed Masthead */}
      <section className={`no-print border-b border-slate-200 ${theme.headerBg}`}>
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-slate-500">
                <span className={`font-semibold ${theme.accentText}`}>{theme.themeName}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>{content.sourcesLabel}</span>
              </p>
              <h1
                className={`mt-2 ${theme.headingFontClass} text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl text-balance`}
              >
                {meta.title} Revision Guide
              </h1>
              <p className="mt-2.5 text-base leading-relaxed text-slate-600">
                {content.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
              <PWAInstallButton />

              <button
                type="button"
                onClick={onOpenTutor}
                className="inline-flex min-h-11 sm:min-h-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>AI Tutor &amp; Voice</span>
              </button>

              <button
                type="button"
                onClick={onPrint}
                className="inline-flex min-h-11 sm:min-h-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print View</span>
              </button>

              <button
                type="button"
                onClick={onDownloadPdf}
                className={`inline-flex min-h-11 sm:min-h-0 items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${theme.accentBg} ${theme.accentBgHover}`}
              >
                {pdfDownloaded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>PDF Downloaded</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download Unit PDF</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Scheduled <strong className="text-slate-700">{meta.day}</strong> ·{' '}
              <span className="font-mono tabular-nums">{meta.time}</span> · Venue{' '}
              <strong className="text-slate-700">{meta.venue}</strong> · Lecturer{' '}
              <strong className="text-slate-700">{meta.lecturer}</strong>
            </p>

            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Filter ${meta.shortTitle} topics...`}
                aria-label={`Filter ${meta.title} topics`}
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-700 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: Sticky Rail + Paper Sheet */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          {/* Left Sticky Chapter Rail */}
          <aside className="no-print w-full lg:sticky lg:top-20 lg:w-64 shrink-0">
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <button
                type="button"
                onClick={() => setMobileTocOpen((v) => !v)}
                aria-expanded={mobileTocOpen}
                className="flex w-full items-center justify-between text-left lg:pointer-events-none cursor-pointer"
              >
                <span className="text-xs font-semibold tracking-wider text-slate-500">
                  {meta.shortTitle} Contents
                </span>
                <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400 tabular-nums">
                  <span>
                    {reviewedCountForUnit}/{tocItems.length}
                  </span>
                  <span className="lg:hidden">
                    {mobileTocOpen ? (
                      <ChevronUp className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    )}
                  </span>
                </span>
              </button>

              <ol className={`mt-3 space-y-1 text-sm ${mobileTocOpen ? 'block' : 'hidden lg:block'}`}>
                {tocItems.map((item) => {
                  const reviewed = profile.reviewedSectionIds.includes(item.id);
                  return (
                    <li key={item.id} className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleSectionReviewed(item.id)}
                        aria-label={
                          reviewed
                            ? `Unmark ${item.title} as reviewed`
                            : `Mark ${item.title} as reviewed`
                        }
                        className="shrink-0 rounded p-2 lg:p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {reviewed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                        ) : (
                          <Circle className="h-4 w-4 text-slate-300" aria-hidden="true" />
                        )}
                      </button>
                      <a
                        href={`#${item.id}`}
                        onClick={() => setMobileTocOpen(false)}
                        className={`flex min-w-0 flex-1 items-baseline gap-2 rounded-md px-1.5 py-2 lg:py-1.5 transition-colors ${
                          reviewed
                            ? 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span className="font-mono text-xs tabular-nums text-slate-400">
                          {item.number}
                        </span>
                        <span className="leading-snug truncate">{item.title}</span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>
          </aside>

          {/* Right Paper Sheet */}
          <article className="print-sheet min-w-0 w-full flex-1 rounded-xl border border-slate-200 bg-white p-5 sm:p-10">
            <div className="space-y-10">
              {content.sourceDocuments && content.sourceDocuments.length > 0 && (
                <section
                  aria-label="Course reference documents"
                  className={`no-print rounded-xl border ${theme.accentSoftBorder} ${theme.surfaceTint} p-5`}
                >
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <h2 className={`text-sm font-semibold ${theme.accentText}`}>
                      Unit Reference PDFs ({content.sourceDocuments.length})
                    </h2>
                    <span className="text-xs text-slate-500">
                      Notes synthesized directly into sections below
                    </span>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {content.sourceDocuments.map((doc) => (
                      <a
                        key={doc.href}
                        href={doc.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3.5 hover:border-slate-300 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                            <FileText className={`h-4 w-4 shrink-0 ${theme.accentText}`} aria-hidden="true" />
                            <span className="truncate">{doc.title}</span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-2">
                            {doc.subtitle}
                          </p>
                          <p className="mt-1.5 font-mono text-[11px] text-slate-500">
                            {doc.pagesLabel}
                          </p>
                        </div>
                        <ExternalLink className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {visibleSections.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-base font-medium text-slate-900">
                    No topics in {meta.title} match "{searchQuery}"
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="mt-3 rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Clear Search
                  </button>
                </div>
              ) : (
                visibleSections.map((sec) => (
                  <section key={sec.id} id={sec.id} className="scroll-mt-24">
                    <h2
                      className={`${theme.headingFontClass} text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2`}
                    >
                      {sec.number}. {sec.title}
                    </h2>

                    {sec.overview && (
                      <p className="mt-4 text-[15px] leading-relaxed text-slate-700">
                        {sec.overview}
                      </p>
                    )}

                    {sec.table && (
                      <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 print-break-inside-avoid">
                        <table className="w-full border-collapse text-left text-sm">
                          <thead className={`${theme.tableHeadBg} text-xs font-semibold text-slate-700`}>
                            <tr>
                              {sec.table.headers.map((h) => (
                                <th key={h} className="border-b border-slate-200 px-4 py-2.5">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 text-slate-700">
                            {sec.table.rows.map((row, rIdx) => (
                              <tr key={`${sec.id}-r-${rIdx}`}>
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={`${sec.id}-r-${rIdx}-c-${cIdx}`}
                                    className={`px-4 py-2.5 align-top leading-relaxed ${
                                      cIdx === 0 ? 'font-semibold text-slate-900 whitespace-nowrap' : ''
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {sec.codeBlock && (
                      <pre
                        className={`mt-4 overflow-x-auto rounded-lg border border-slate-200 ${theme.surfaceTint} p-4 font-mono text-xs leading-6 text-slate-800 tabular-nums print-break-inside-avoid`}
                      >
                        {sec.codeBlock}
                      </pre>
                    )}

                    {sec.bullets && (
                      <ul className="mt-4 space-y-2 text-[15px] leading-relaxed text-slate-700 list-disc pl-5">
                        {sec.bullets.map((b) => (
                          <li key={b.lead}>
                            <strong className="text-slate-900">{b.lead}:</strong> {b.text}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))
              )}

              {/* Unit Exam Traps */}
              <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-5 print-break-inside-avoid">
                <div className="flex items-center gap-2 text-amber-900">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <h3 className="text-sm font-semibold">
                    {meta.shortTitle} Exam Traps to Avoid
                  </h3>
                </div>
                <ol className="mt-3 space-y-2 text-sm leading-relaxed text-slate-800 list-decimal pl-5 tabular-nums">
                  {content.examTraps.map((trap, idx) => (
                    <li key={idx}>{trap}</li>
                  ))}
                </ol>
              </div>

              {/* Unit Recall Flashcards */}
              <RecallFlashcards
                cards={content.recallCards}
                confidenceMap={profile.recallConfidence}
                onRateCard={onRateRecallCard}
                onResetConfidence={onResetRecallConfidence}
                accentBgClass={`${theme.accentBg} ${theme.accentBorder} ${theme.accentBgHover}`}
                accentTextClass={theme.accentText}
                accentSoftBorderClass={theme.accentSoftBorder}
                accentSoftBgClass={`${theme.accentBorder} ${theme.accentSoftBg}`}
              />

              {/* Unit 5-Question Quiz */}
              <PracticeQuiz
                customQuestions={customQuestions}
                topicStats={profile.topicStats}
                onRecordAnswer={onRecordQuizAnswer}
                unitPool={content.quizQuestions}
                unitTitle={meta.title}
                sectionNumber={quizNumber}
                accentButtonClass={`${theme.accentBg} ${theme.accentBgHover}`}
                accentTextClass={theme.accentText}
                accentSoftClass={`${theme.accentSoftBorder} ${theme.accentSoftBg} ${theme.accentSoftText}`}
              />

              {/* Growing Uploaded Course Notes (Isolated to this Unit) */}
              <UploadedNotesSection
                docs={unitDocs}
                isOnline={isOnline}
                unitTitle={meta.title}
                sectionNumber={uploadsNumber}
                onAddDoc={onAddDoc}
                onUpdateDoc={onUpdateDoc}
                onRemoveDoc={onRemoveDoc}
              />
            </div>
          </article>
        </div>
      </main>
    </>
  );
}
