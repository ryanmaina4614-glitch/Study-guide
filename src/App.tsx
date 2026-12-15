import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Download,
  MessageSquare,
  Printer,
  Search,
  X,
} from 'lucide-react';
import { BusArchitectureDiagram } from './components/BusArchitectureDiagram';
import { GenericUnitView } from './components/GenericUnitView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import { PracticeQuiz } from './components/PracticeQuiz';
import { RecallFlashcards } from './components/RecallFlashcards';
import { StudyAssistantDrawer } from './components/StudyAssistantDrawer';
import { StudyMomentumBar } from './components/StudyMomentumBar';
import { TimetablePage } from './components/TimetablePage';
import { UploadedNotesSection } from './components/UploadedNotesSection';
import {
  ADDRESSING_MODES,
  ARCHITECTURE_COMPARISON,
  CACHE_MAPPING_POLICIES,
  IO_METHODS_COMPARISON,
  KEY_REGISTERS,
  LOGIC_GATES_SUMMARY,
  PIPELINE_HAZARDS,
  SECTION_INDEX,
  SYSTEM_BUSES,
} from './data/coaGuideData';
import {
  AppPageId,
  OTHER_UNITS_CONTENT,
  TIMETABLE_UNITS,
  UNIT_THEMES,
  UnitId,
} from './data/unitsData';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { generateCoaExamPdf } from './utils/generateCoaPdf';
import { generateUnitExamPdf } from './utils/generateUnitPdf';
import {
  loadStudyProfile,
  RecallConfidence,
  saveStudyProfile,
  StudyProfile,
  UploadedStudyDoc,
} from './utils/studyProfile';

type SectionGroupFilter = 'all' | 'core' | 'buses' | 'memory' | 'traps';

const FILTER_OPTIONS: { id: SectionGroupFilter; label: string }[] = [
  { id: 'all', label: 'All Sections' },
  { id: 'core', label: 'CPU & Cycle' },
  { id: 'buses', label: 'Buses & I/O' },
  { id: 'memory', label: 'Memory & ISA' },
  { id: 'traps', label: 'Math & Traps' },
];

const VALID_UNIT_IDS = new Set<UnitId>(TIMETABLE_UNITS.map((u) => u.id));

function parsePageFromHash(): AppPageId | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  if (hash === '#timetable') return 'timetable';
  if (hash.startsWith('#unit/')) {
    const maybeId = hash.slice('#unit/'.length) as UnitId;
    if (VALID_UNIT_IDS.has(maybeId)) return maybeId;
  }
  return null;
}

export default function App() {
  const [activePage, setActivePage] = useState<AppPageId>(() => parsePageFromHash() ?? 'timetable');
  const [groupFilter, setGroupFilter] = useState<SectionGroupFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [pdfDownloaded, setPdfDownloaded] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [studyProfile, setStudyProfile] = useState<StudyProfile>(() => loadStudyProfile());
  const { isOnline, swReady } = useOnlineStatus();
  const pdfTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parsePageFromHash();
      if (parsed) {
        setActivePage(parsed);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    return () => {
      if (pdfTimerRef.current !== null) {
        window.clearTimeout(pdfTimerRef.current);
      }
    };
  }, []);

  const navigateToPage = (page: AppPageId) => {
    setActivePage(page);
    setMobileTocOpen(false);
    if (typeof window !== 'undefined') {
      const targetHash = page === 'timetable' ? '#timetable' : `#unit/${page}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const updateProfile = (updater: (prev: StudyProfile) => StudyProfile) => {
    setStudyProfile((prev) => {
      const next = updater(prev);
      saveStudyProfile(next);
      return next;
    });
  };

  const handleDownloadPdf = (targetUnit?: UnitId) => {
    const unitToExport = targetUnit ?? (activePage === 'timetable' ? 'coa' : activePage);
    if (unitToExport === 'coa') {
      generateCoaExamPdf(studyProfile.uploadedDocs);
    } else {
      const meta = TIMETABLE_UNITS.find((u) => u.id === unitToExport);
      if (meta) {
        generateUnitExamPdf(meta, OTHER_UNITS_CONTENT[unitToExport], studyProfile.uploadedDocs);
      }
    }
    setPdfDownloaded(true);
    if (pdfTimerRef.current !== null) {
      window.clearTimeout(pdfTimerRef.current);
    }
    pdfTimerRef.current = window.setTimeout(() => {
      setPdfDownloaded(false);
    }, 4000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleRateRecallCard = (cardId: string, confidence: RecallConfidence) => {
    updateProfile((prev) => ({
      ...prev,
      recallConfidence: {
        ...prev.recallConfidence,
        [cardId]: confidence,
      },
    }));
  };

  const handleResetRecallConfidence = () => {
    updateProfile((prev) => ({
      ...prev,
      recallConfidence: {},
    }));
  };

  const handleToggleSectionReviewed = (sectionId: string) => {
    updateProfile((prev) => {
      const exists = prev.reviewedSectionIds.includes(sectionId);
      return {
        ...prev,
        reviewedSectionIds: exists
          ? prev.reviewedSectionIds.filter((id) => id !== sectionId)
          : [...prev.reviewedSectionIds, sectionId],
      };
    });
  };

  const handleRecordQuizAnswer = (category: string, isCorrect: boolean) => {
    updateProfile((prev) => {
      const existing = prev.topicStats[category] ?? { answered: 0, correct: 0 };
      return {
        ...prev,
        topicStats: {
          ...prev.topicStats,
          [category]: {
            answered: existing.answered + 1,
            correct: existing.correct + (isCorrect ? 1 : 0),
          },
        },
      };
    });
  };

  const currentUnitKey = activePage === 'timetable' ? 'coa' : activePage;
  const currentUnitDocs = studyProfile.unitUploadedDocs?.[currentUnitKey] ?? (currentUnitKey === 'coa' ? studyProfile.uploadedDocs : []);

  const handleAddUploadedDoc = (doc: UploadedStudyDoc) => {
    updateProfile((prev) => {
      const existingMap = prev.unitUploadedDocs ?? {};
      const unitList = existingMap[currentUnitKey] ?? (currentUnitKey === 'coa' ? prev.uploadedDocs : []);
      const updatedList = [doc, ...unitList];
      return {
        ...prev,
        unitUploadedDocs: {
          ...existingMap,
          [currentUnitKey]: updatedList,
        },
        uploadedDocs: currentUnitKey === 'coa' ? updatedList : prev.uploadedDocs,
      };
    });
  };

  const handleUpdateUploadedDoc = (updatedDoc: UploadedStudyDoc) => {
    updateProfile((prev) => {
      const existingMap = prev.unitUploadedDocs ?? {};
      const unitList = existingMap[currentUnitKey] ?? (currentUnitKey === 'coa' ? prev.uploadedDocs : []);
      const updatedList = unitList.map((d) => (d.id === updatedDoc.id ? updatedDoc : d));
      return {
        ...prev,
        unitUploadedDocs: {
          ...existingMap,
          [currentUnitKey]: updatedList,
        },
        uploadedDocs: currentUnitKey === 'coa' ? updatedList : prev.uploadedDocs,
      };
    });
  };

  const handleRemoveUploadedDoc = (docId: string) => {
    updateProfile((prev) => {
      const existingMap = prev.unitUploadedDocs ?? {};
      const unitList = existingMap[currentUnitKey] ?? (currentUnitKey === 'coa' ? prev.uploadedDocs : []);
      const updatedList = unitList.filter((d) => d.id !== docId);
      return {
        ...prev,
        unitUploadedDocs: {
          ...existingMap,
          [currentUnitKey]: updatedList,
        },
        uploadedDocs: currentUnitKey === 'coa' ? updatedList : prev.uploadedDocs,
      };
    });
  };

  const coaDocs = studyProfile.unitUploadedDocs?.['coa'] ?? studyProfile.uploadedDocs;

  const customQuestions = useMemo(
    () => coaDocs.flatMap((d) => d.generatedQuestions),
    [coaDocs]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleSections = useMemo(() => {
    const matchesSearch = (keywords: string) =>
      !normalizedQuery || keywords.toLowerCase().includes(normalizedQuery);

    const sectionSearchCorpus: Record<string, string> = {
      'sec-1':
        'architecture vs organization programmer visible hardware compatibility x86 system 370 data processing storage movement control input output',
      'sec-2':
        'stored program concept von neumann harvard bottleneck unified separate memory space bus dsp microcontroller',
      'sec-3':
        'cpu components control unit cu alu arithmetic logic unit registers pc mar mdr mbr ir ibr ac mq sr psr status flags index ias 40-bit 20-bit opcode 3-bus op1 op2 dest iar',
      'sec-4':
        'instruction cycle fetch decode execute store write-back interrupt check register transfer notation rtn mar pc mbr ir hex trace 1940 5941 2941 alu xor not sub',
      'sec-5':
        'interrupts polling busy wait irq isr service routine maskable nmi non-maskable hardware software program parity save state context priority',
      'sec-6':
        'system bus address bus data bus control bus unidirectional bidirectional hierarchy local expansion mezzanine pci agp port propagation delay dedicated multiplexed arbitration synchronous asynchronous',
      'sec-7':
        'clock cycle instruction cycle hz ghz cpi instruction count pipelining l1 l2 cache branch prediction speculative execution dram mismatch',
      'sec-8':
        'instruction set isa data transfer arithmetic logical control jump branch call return risc cisc addressing modes immediate direct indirect register indexed',
      'sec-9':
        'memory hierarchy registers cache l1 l2 l3 ram ssd hdd volatile non-volatile rom flash sram dram flip-flops capacitors refresh hit miss temporal spatial locality',
      'sec-10':
        'math addressable memory 2^n powers of 2 byte word kib mib exam traps mar pc bus widths clock cycle state explain draw flashcards recall confidence',
      'sec-11':
        'digital logic boolean algebra combinational sequential gates and or not nand nor xor universal de morgan half adder full adder multiplexer mux decoder flip-flop sr d jk register counter',
      'sec-12':
        'data representation binary hexadecimal octal signed integer twos complement sign magnitude overflow ieee 754 floating point bias 127 mantissa exponent single precision',
      'sec-13':
        'control unit hardwired microprogrammed control memory instruction pipelining stages if id ex mem wb speedup hazards structural data raw war waw forwarding bypassing control branch prediction stall',
      'sec-14':
        'cache mapping direct mapped fully associative k-way set associative tag line index block offset replacement policy lru fifo lfu write through write back dirty bit amat miss penalty',
      'sec-15':
        'virtual memory paging page table virtual page number vpn physical frame number pfn page offset translation lookaside buffer tlb page fault thrashing',
      'sec-16':
        'dma direct memory access cycle stealing programmed io interrupt driven io channels flynn taxonomy sisd simd misd mimd multicore smp cache coherence amdahl law speedup',
      'sec-quiz':
        'practice quiz multiple choice questions cpu registers system buses pc mar mbr ir ibr ac mq address bus data bus control bus logic twos complement pipelining cache virtual memory dma',
      'sec-uploads': `uploaded course notes documents paste pdf ${coaDocs
        .map((d) => `${d.title} ${d.keyTerms.map((t) => t.term).join(' ')}`)
        .join(' ')}`,
    };

    return SECTION_INDEX.filter((sec) => {
      const matchesGroup = groupFilter === 'all' || sec.group === groupFilter;
      const matchesText = matchesSearch(`${sec.title} ${sectionSearchCorpus[sec.id] ?? ''}`);
      return matchesGroup && matchesText;
    });
  }, [groupFilter, normalizedQuery, coaDocs]);

  const isSectionVisible = (id: string) => visibleSections.some((s) => s.id === id);

  const activeMeta =
    activePage === 'timetable'
      ? null
      : TIMETABLE_UNITS.find((u) => u.id === activePage) ?? null;
  const activeTheme = activePage === 'timetable' ? null : UNIT_THEMES[activePage];
  const otherUnitContent =
    activePage !== 'timetable' && activePage !== 'coa'
      ? OTHER_UNITS_CONTENT[activePage]
      : null;

  return (
    <div
      className={`min-h-screen overflow-x-clip ${
        activeTheme ? activeTheme.pageBg : 'bg-slate-50'
      } text-slate-900`}
    >
      {/* Top Bar + Per-Unit Theme Switcher */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 sm:gap-8 px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigateToPage('timetable')}
            className="font-serif text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer hover:opacity-80 transition-opacity text-left"
          >
            Semester Study Hub
          </button>

          {activePage === 'coa' && (
            <nav
              aria-label="COA sections"
              className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600"
            >
              <a
                href="#sec-1"
                className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Overview
              </a>
              <a
                href="#sec-3"
                className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                CPU &amp; Logic
              </a>
              <a
                href="#sec-13"
                className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Pipelining &amp; Cache
              </a>
              <a
                href="#sec-16"
                className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                DMA &amp; Quiz
              </a>
            </nav>
          )}

          {otherUnitContent && (
            <nav
              aria-label="Unit sections"
              className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600"
            >
              <a
                href={`#${otherUnitContent.sections[0].id}`}
                className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Core Notes
              </a>
              <a
                href="#sec-recall"
                className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Flashcards
              </a>
              <a
                href="#sec-quiz"
                className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Practice Quiz
              </a>
              <a
                href="#sec-uploads"
                className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Uploaded Notes
              </a>
            </nav>
          )}

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setTutorOpen(true)}
              className="inline-flex min-h-10 sm:min-h-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>AI Tutor</span>
            </button>

            {activePage !== 'timetable' && activeTheme && (
              <button
                type="button"
                onClick={() => handleDownloadPdf()}
                className={`inline-flex min-h-10 sm:min-h-0 items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium text-white active:translate-y-px transition-all whitespace-nowrap shrink-0 cursor-pointer ${activeTheme.accentBg} ${activeTheme.accentBgHover}`}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download PDF</span>
              </button>
            )}
          </div>
        </div>

        {/* Weekly Timetable + 7 Unit Pages Strip */}
        <nav
          aria-label="Timetable units"
          className="border-t border-slate-200/80 bg-slate-50/70"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => navigateToPage('timetable')}
              aria-current={activePage === 'timetable' ? 'page' : undefined}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'timetable'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              Timetable (All 7)
            </button>

            {TIMETABLE_UNITS.map((unit) => {
              const theme = UNIT_THEMES[unit.id];
              const isActive = activePage === unit.id;
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => navigateToPage(unit.id)}
                  aria-current={isActive ? 'page' : undefined}
                  style={
                    !isActive
                      ? { borderBottomColor: theme.swatchColor, borderBottomWidth: '2px' }
                      : undefined
                  }
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? `${theme.accentBg} text-white font-semibold`
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className={isActive ? 'opacity-80' : 'text-slate-400'}>
                    {unit.day.slice(0, 3)}
                  </span>
                  <span aria-hidden="true" className="mx-1.5">
                    ·
                  </span>
                  <span>{unit.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {activePage === 'timetable' && (
        <TimetablePage
          onSelectUnit={(unitId) => navigateToPage(unitId)}
          reviewedSectionIds={studyProfile.reviewedSectionIds}
        />
      )}

      {otherUnitContent && activeMeta && activeTheme && (
        <GenericUnitView
          key={activeMeta.id}
          meta={activeMeta}
          theme={activeTheme}
          content={otherUnitContent}
          profile={studyProfile}
          unitDocs={studyProfile.unitUploadedDocs?.[activeMeta.id] ?? []}
          isOnline={isOnline}
          pdfDownloaded={pdfDownloaded}
          onDownloadPdf={() => handleDownloadPdf(activeMeta.id)}
          onPrint={handlePrint}
          onOpenTutor={() => setTutorOpen(true)}
          onToggleSectionReviewed={handleToggleSectionReviewed}
          onRateRecallCard={handleRateRecallCard}
          onResetRecallConfidence={handleResetRecallConfidence}
          onRecordQuizAnswer={handleRecordQuizAnswer}
          onAddDoc={handleAddUploadedDoc}
          onUpdateDoc={handleUpdateUploadedDoc}
          onRemoveDoc={handleRemoveUploadedDoc}
        />
      )}

      {activePage === 'coa' && (
        <>
          {/* Hero Masthead & Controls */}
          <section id="top" className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-slate-500">
                <span>Stallings Ch. 1</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>Bistriceanu Ch. 2</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>CAT Revision Notes</span>
              </p>
              <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl text-balance">
                Computer Organization &amp; Architecture Revision Sheet
              </h1>
              <p className="mt-2.5 text-base leading-relaxed text-slate-600">
                Complete high-yield summary of CPU registers, instruction cycle transfers, bus
                hierarchies, memory systems, and common exam pitfalls—formatted for quick review
                and direct PDF download.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
              <PWAInstallButton />

              <button
                type="button"
                onClick={() => setTutorOpen(true)}
                className="inline-flex min-h-11 sm:min-h-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>AI Tutor &amp; Voice</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex min-h-11 sm:min-h-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print View</span>
              </button>

              <button
                type="button"
                onClick={() => handleDownloadPdf('coa')}
                className="inline-flex min-h-11 sm:min-h-0 items-center gap-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
              >
                {pdfDownloaded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>PDF Downloaded</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download PDF Document</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Filter & Search Toolbar */}
          <div className="mt-7 flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="group"
              aria-label="Filter sections by topic"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {FILTER_OPTIONS.map((opt) => {
                const active = groupFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGroupFilter(opt.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter topic, register, or term..."
                aria-label="Filter revision topics"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none"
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

      {/* Study Momentum & Adaptive Progress */}
      <StudyMomentumBar profile={studyProfile} isOnline={isOnline} swReady={swReady} />

      {/* Main Content: Sticky Chapter Rail + Editorial Paper Document */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          {/* Left Sticky Chapter Index (Collapsible on Mobile) */}
          <aside className="no-print w-full lg:sticky lg:top-20 lg:w-64 shrink-0">
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setMobileTocOpen((v) => !v)}
                  aria-expanded={mobileTocOpen}
                  className="flex flex-1 items-center justify-between text-left lg:pointer-events-none cursor-pointer"
                >
                  <span className="text-xs font-semibold tracking-wider text-slate-500">
                    Document Contents
                  </span>
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400 tabular-nums">
                    <span>
                      {studyProfile.reviewedSectionIds.length}/{SECTION_INDEX.length}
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
              </div>
              <ol
                className={`mt-3 space-y-1 text-sm ${
                  mobileTocOpen ? 'block' : 'hidden lg:block'
                }`}
              >
                {SECTION_INDEX.map((item) => {
                  const shown = isSectionVisible(item.id);
                  const reviewed = studyProfile.reviewedSectionIds.includes(item.id);
                  return (
                    <li key={item.id} className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleSectionReviewed(item.id)}
                        aria-label={
                          reviewed
                            ? `Unmark ${item.title} as reviewed`
                            : `Mark ${item.title} as reviewed`
                        }
                        title={reviewed ? 'Reviewed' : 'Mark as reviewed'}
                        className="shrink-0 rounded p-2 lg:p-1 text-slate-400 hover:text-blue-900 cursor-pointer"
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
                          shown
                            ? reviewed
                              ? 'text-slate-500 hover:bg-slate-50 hover:text-blue-900'
                              : 'text-slate-700 hover:bg-slate-50 hover:text-blue-900'
                            : 'text-slate-300 pointer-events-none'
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

              <div
                className={`mt-5 border-t border-slate-200 pt-4 ${
                  mobileTocOpen ? 'block' : 'hidden lg:block'
                }`}
              >
                <p className="text-xs leading-relaxed text-slate-500">
                  Check off sections as you go, or upload lecture notes in Section 18 to expand
                  your guide.
                </p>
              </div>
            </div>
          </aside>

          {/* Right Paper Sheet */}
          <article className="print-sheet min-w-0 w-full flex-1 rounded-xl border border-slate-200 bg-white p-5 sm:p-10">
            {/* Print-only Header */}
            <div className="hidden print:block border-b-2 border-blue-900 pb-4 mb-6">
              <p className="text-xs font-semibold tracking-wider text-blue-900">
                HIGH-YIELD EXAM REVISION SHEET
              </p>
              <h1 className="mt-1 font-serif text-2xl font-bold text-slate-900">
                Computer Organization &amp; Architecture
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Stallings Ch. 1 · Bistriceanu Ch. 2 · CAT Revision Notes
              </p>
            </div>

            {visibleSections.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-base font-medium text-slate-900">
                  No sections match "{searchQuery}"
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Try clearing the search box or selecting All Sections.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setGroupFilter('all');
                  }}
                  className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="space-y-10">
                {/* 01 */}
                {isSectionVisible('sec-1') && (
                  <section id="sec-1" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      01. Architecture vs. Organization &amp; Core Functions
                    </h2>
                    <dl className="mt-4 space-y-3 text-[15px] leading-relaxed text-slate-700">
                      <div>
                        <dt className="inline font-semibold text-slate-900">
                          Computer Architecture:{' '}
                        </dt>
                        <dd className="inline">
                          Attributes <strong>visible to the programmer</strong> that directly affect
                          logical program execution (instruction set, bits per data type, I/O
                          mechanisms, addressing modes). Enables backwards code compatibility across
                          hardware families (e.g., Intel x86, IBM System/370).
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-900">
                          Computer Organization:{' '}
                        </dt>
                        <dd className="inline">
                          <strong>How hardware implements</strong> the architecture—transparent to
                          the programmer (control signals, bus interfaces, memory technology, and
                          whether multiplication uses a dedicated circuit or repeated addition).
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-900">
                          Four Basic Computer Functions:{' '}
                        </dt>
                        <dd className="inline">
                          Stallings defines <strong>Data processing</strong>,{' '}
                          <strong>Data storage</strong>, <strong>Data movement</strong>, and{' '}
                          <strong>Control</strong>. Your class notebook groups these as{' '}
                          <strong>Input</strong>, <strong>Processing</strong>,{' '}
                          <strong>Output</strong>, and <strong>Storage</strong>.
                        </dd>
                      </div>
                    </dl>
                  </section>
                )}

                {/* 02 */}
                {isSectionVisible('sec-2') && (
                  <section id="sec-2" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      02. Stored-Program Concept &amp; System Architectures
                    </h2>
                    <p className="mt-4 text-[15px] leading-relaxed text-slate-700">
                      <strong className="text-slate-900">Stored-Program Concept:</strong> Both
                      program instructions and data are stored in main memory, and the CPU fetches
                      instructions sequentially to execute them. The key advantage is changing what
                      a machine does by loading new software rather than rewiring hardware.
                    </p>

                    <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 print-break-inside-avoid">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold text-slate-700">
                          <tr>
                            <th className="border-b border-slate-200 px-4 py-2.5 w-36">Feature</th>
                            <th className="border-b border-slate-200 px-4 py-2.5">
                              Von Neumann Architecture
                            </th>
                            <th className="border-b border-slate-200 px-4 py-2.5">
                              Harvard Architecture
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-slate-700">
                          {ARCHITECTURE_COMPARISON.map((row) => (
                            <tr key={row.feature}>
                              <td className="px-4 py-2.5 font-medium text-slate-900 align-top">
                                {row.feature}
                              </td>
                              <td className="px-4 py-2.5 align-top">{row.vonNeumann}</td>
                              <td className="px-4 py-2.5 align-top">{row.harvard}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {/* 03 */}
                {isSectionVisible('sec-3') && (
                  <section id="sec-3" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      03. CPU Components &amp; Must-Memorize Registers
                    </h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4">
                        <h3 className="text-sm font-semibold text-slate-900">
                          4 Major Computer Components
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                          CPU, Main Memory, I/O Devices, and System Interconnection (System Bus).
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4">
                        <h3 className="text-sm font-semibold text-slate-900">
                          4 Internal CPU Components
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                          Control Unit (CU), Arithmetic Logic Unit (ALU), Registers, and Internal
                          CPU Interconnections.
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 overflow-x-auto rounded-lg border border-slate-200 print-break-inside-avoid">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold text-slate-700">
                          <tr>
                            <th className="border-b border-slate-200 px-4 py-2.5 w-28">Symbol</th>
                            <th className="border-b border-slate-200 px-4 py-2.5 w-48">Full Name</th>
                            <th className="border-b border-slate-200 px-4 py-2.5">
                              Function &amp; Exam Distinction
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-slate-700">
                          {KEY_REGISTERS.map((reg) => (
                            <tr key={reg.symbol}>
                              <td className="px-4 py-2.5 font-mono text-xs font-semibold text-blue-900 align-top whitespace-nowrap">
                                {reg.symbol}
                              </td>
                              <td className="px-4 py-2.5 font-medium text-slate-900 align-top">
                                {reg.fullName}
                              </td>
                              <td className="px-4 py-2.5 align-top leading-relaxed">
                                {reg.role}{' '}
                                <span className="text-slate-500">({reg.examTip})</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="mt-4 space-y-2 text-[15px] leading-relaxed text-slate-700">
                      <p>
                        <strong className="text-slate-900">Classic IAS Word Layout:</strong>{' '}
                        <span className="font-mono text-xs tabular-nums">40-bit</span> word holding
                        either one 40-bit integer or{' '}
                        <span className="font-mono text-xs tabular-nums">two 20-bit</span>{' '}
                        instructions (each ={' '}
                        <span className="font-mono text-xs tabular-nums">8-bit</span> opcode +{' '}
                        <span className="font-mono text-xs tabular-nums">12-bit</span> address).
                      </p>
                      <p>
                        <strong className="text-slate-900">Internal Datapath (Bistriceanu):</strong>{' '}
                        A <em>single-bus CPU</em> relies heavily on the Accumulator (AC); a modern{' '}
                        <em>3-bus CPU</em> (<code className="font-mono text-xs">Op1</code>,{' '}
                        <code className="font-mono text-xs">Op2</code>,{' '}
                        <code className="font-mono text-xs">Dest</code>) supplies two operands and
                        writes results in parallel alongside <code className="font-mono text-xs">temp</code>{' '}
                        and <code className="font-mono text-xs">IAR</code>.
                      </p>
                    </div>
                  </section>
                )}

                {/* 04 */}
                {isSectionVisible('sec-4') && (
                  <section id="sec-4" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      04. Instruction Cycle &amp; Register-Transfer Notation (RTN)
                    </h2>
                    <p className="mt-4 text-[15px] leading-relaxed text-slate-700">
                      <strong className="text-slate-900">Full Cycle Sequence:</strong> Fetch →
                      Decode → Execute → Store / Write-back → Interrupt Check.
                    </p>

                    <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-6 text-slate-800 print-break-inside-avoid">
{`MAR <- PC                   (Place next instruction address into MAR)
MBR <- M[MAR]               (Read instruction word from memory into MBR)
IR  <- instruction opcode   (Load instruction/opcode into IR)
PC  <- PC + 1               (Point PC to the following instruction)`}
                    </pre>

                    <ul className="mt-4 space-y-2 text-[15px] leading-relaxed text-slate-700 list-disc pl-5">
                      <li>
                        <strong className="text-slate-900">Stallings Hex Trace Example:</strong>{' '}
                        <code className="font-mono text-xs tabular-nums">1940</code> (Opcode{' '}
                        <code className="font-mono text-xs">1</code>: Load AC from address{' '}
                        <code className="font-mono text-xs">940</code>) →{' '}
                        <code className="font-mono text-xs tabular-nums">5941</code> (Opcode{' '}
                        <code className="font-mono text-xs">5</code>: Add memory{' '}
                        <code className="font-mono text-xs">941</code> to AC) →{' '}
                        <code className="font-mono text-xs tabular-nums">2941</code> (Opcode{' '}
                        <code className="font-mono text-xs">2</code>: Store AC into address{' '}
                        <code className="font-mono text-xs">941</code>).
                      </li>
                      <li>
                        <strong className="text-slate-900">ALU Logic Encoding Tricks:</strong> Build{' '}
                        <code className="font-mono text-xs">XOR</code> from{' '}
                        <code className="font-mono text-xs">AND/OR/NOT</code> via{' '}
                        <code className="font-mono text-xs">(NOT A AND B) OR (A AND NOT B)</code>.
                        Build <code className="font-mono text-xs">NOT</code> using{' '}
                        <code className="font-mono text-xs">SUB r2, r0, 1</code> (creates all{' '}
                        <code className="font-mono text-xs">1</code>s when{' '}
                        <code className="font-mono text-xs">r0 = 0</code>) followed by{' '}
                        <code className="font-mono text-xs">XOR r2, r2, r1</code>.
                      </li>
                    </ul>
                  </section>
                )}

                {/* 05 */}
                {isSectionVisible('sec-5') && (
                  <section id="sec-5" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      05. Interrupts &amp; I/O Handling
                    </h2>
                    <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-slate-700">
                      <p>
                        <strong className="text-slate-900">Polling vs. Interrupts:</strong> In{' '}
                        <em>polling</em>, the CPU repeatedly tests a device status flag in a
                        busy-wait loop, wasting processor cycles. In{' '}
                        <em>interrupt-driven I/O</em>, the CPU runs other work until a device
                        raises an interrupt request (IRQ).
                      </p>
                      <p>
                        <strong className="text-slate-900">Categories:</strong> By source:{' '}
                        <em>Hardware</em> (keyboard, disk, timer), <em>Software</em> (trap),{' '}
                        <em>Program</em> (overflow, divide-by-zero), and <em>Hardware failure</em>{' '}
                        (parity error). By control: <em>Maskable</em> (can be disabled) vs.{' '}
                        <em>Non-Maskable / NMI</em> (high-priority, cannot be ignored).
                      </p>
                    </div>

                    <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4 print-break-inside-avoid">
                      <h3 className="text-sm font-semibold text-slate-900">
                        Interrupt Servicing Sequence (Memorize Order)
                      </h3>
                      <ol className="mt-2.5 space-y-1.5 text-sm text-slate-700 list-decimal pl-5 tabular-nums">
                        <li>Device or event raises an interrupt request (IRQ).</li>
                        <li>
                          CPU finishes the <strong>current instruction</strong> and checks enabled
                          interrupts.
                        </li>
                        <li>
                          CPU saves current context/state (especially <code className="font-mono text-xs">PC</code> and{' '}
                          <code className="font-mono text-xs">Status/PSR</code>).
                        </li>
                        <li>
                          CPU loads the start address of the{' '}
                          <strong>Interrupt Service Routine (ISR)</strong> into{' '}
                          <code className="font-mono text-xs">PC</code>.
                        </li>
                        <li>ISR handles the event and clears/acknowledges the interrupt.</li>
                        <li>CPU restores the saved state and resumes the interrupted program.</li>
                      </ol>
                    </div>
                  </section>
                )}

                {/* 06 */}
                {isSectionVisible('sec-6') && (
                  <section id="sec-6" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      06. System Buses &amp; Bus Hierarchies
                    </h2>

                    <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 print-break-inside-avoid">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold text-slate-700">
                          <tr>
                            <th className="border-b border-slate-200 px-4 py-2.5 w-32">Bus</th>
                            <th className="border-b border-slate-200 px-4 py-2.5">Carries</th>
                            <th className="border-b border-slate-200 px-4 py-2.5 w-48">Direction</th>
                            <th className="border-b border-slate-200 px-4 py-2.5">Key Impact</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-slate-700">
                          {SYSTEM_BUSES.map((bus) => (
                            <tr key={bus.name}>
                              <td className="px-4 py-2.5 font-semibold text-slate-900 align-top whitespace-nowrap">
                                {bus.name}
                              </td>
                              <td className="px-4 py-2.5 align-top">{bus.carries}</td>
                              <td className="px-4 py-2.5 font-mono text-xs text-slate-700 align-top">
                                {bus.direction}
                              </td>
                              <td className="px-4 py-2.5 align-top">{bus.impact}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <BusArchitectureDiagram />

                    <p className="mt-3 text-[15px] leading-relaxed text-slate-700">
                      <strong className="text-slate-900">Why Bus Hierarchies Exist:</strong>{' '}
                      Attaching too many devices to one shared bus causes propagation delays and a
                      bus bottleneck. Traditional hierarchies separate the <em>Local Bus</em>{' '}
                      (CPU–Cache), <em>System Bus</em> (Memory), and <em>Expansion Bus</em> (slow
                      I/O), while mezzanine designs like <strong>PCI</strong> bridge high-speed I/O
                      close to the processor. <em>Note:</em> AGP is a point-to-point{' '}
                      <strong>port</strong>, not a shared bus.
                    </p>
                  </section>
                )}

                {/* 07 */}
                {isSectionVisible('sec-7') && (
                  <section id="sec-7" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      07. Clock, Timing &amp; Performance
                    </h2>
                    <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-slate-700 list-disc pl-5">
                      <li>
                        <strong className="text-slate-900">Clock Cycle vs. Instruction Cycle:</strong>{' '}
                        A clock cycle is a single timing pulse (measured in Hz / GHz, where{' '}
                        <span className="font-mono text-xs tabular-nums">1 GHz = 10^9</span>{' '}
                        cycles/s). One instruction cycle (fetch–decode–execute) commonly requires
                        multiple clock cycles.
                      </li>
                      <li>
                        <strong className="text-slate-900">Why Higher GHz ≠ Always Faster:</strong>{' '}
                        Real performance also depends on Instruction Count (IC), Cycles Per
                        Instruction (CPI), core count, cache hit rate, and memory bandwidth.
                      </li>
                      <li>
                        <strong className="text-slate-900">Processor–Memory Speed Gap:</strong> CPU
                        speeds outpace DRAM transfer speeds. Mitigated via{' '}
                        <strong>Pipelining</strong>, on-chip <strong>L1/L2 Cache</strong>,{' '}
                        <strong>Branch Prediction</strong>, <strong>Speculative Execution</strong>,
                        and wider DRAM/data buses.
                      </li>
                    </ul>
                  </section>
                )}

                {/* 08 */}
                {isSectionVisible('sec-8') && (
                  <section id="sec-8" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      08. Instruction Set (ISA) &amp; Addressing Modes
                    </h2>
                    <p className="mt-4 text-[15px] leading-relaxed text-slate-700">
                      <strong className="text-slate-900">5 Instruction Categories:</strong> Data
                      Transfer (<code className="font-mono text-xs">LOAD, STORE, MOVE</code>),
                      Arithmetic (<code className="font-mono text-xs">ADD, SUB, MUL, DIV</code>),
                      Logical/Bit (<code className="font-mono text-xs">AND, OR, NOT, XOR, SHIFT</code>),
                      Control Transfer (
                      <code className="font-mono text-xs">JUMP, BRANCH, CALL, RETURN</code>), and
                      I/O (<code className="font-mono text-xs">IN, OUT</code>).
                    </p>

                    <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 print-break-inside-avoid">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold text-slate-700">
                          <tr>
                            <th className="border-b border-slate-200 px-4 py-2.5 w-32">Mode</th>
                            <th className="border-b border-slate-200 px-4 py-2.5">
                              How the Operand Is Located
                            </th>
                            <th className="border-b border-slate-200 px-4 py-2.5 w-36">Example</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-slate-700">
                          {ADDRESSING_MODES.map((m) => (
                            <tr key={m.mode}>
                              <td className="px-4 py-2.5 font-medium text-slate-900 align-top">
                                {m.mode}
                              </td>
                              <td className="px-4 py-2.5 align-top">{m.mechanism}</td>
                              <td className="px-4 py-2.5 font-mono text-xs text-blue-900 align-top whitespace-nowrap">
                                {m.example}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {/* 09 */}
                {isSectionVisible('sec-9') && (
                  <section id="sec-9" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      09. Memory Hierarchy, SRAM vs. DRAM &amp; Cache
                    </h2>
                    <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-slate-700 list-disc pl-5">
                      <li>
                        <strong className="text-slate-900">
                          Hierarchy (Fastest / Costliest → Slowest / Largest):
                        </strong>{' '}
                        CPU Registers → Cache (L1, L2, L3) → Main Memory (RAM) → Secondary Storage
                        (SSD/HDD) → Offline/Tertiary Storage.
                      </li>
                      <li>
                        <strong className="text-slate-900">Volatile vs. Non-Volatile:</strong>{' '}
                        Volatile loses data on power loss (RAM, Cache, Registers); Non-Volatile
                        retains data without power (ROM, Flash, SSD, HDD).
                      </li>
                      <li>
                        <strong className="text-slate-900">SRAM vs. DRAM:</strong>{' '}
                        <strong>SRAM</strong> uses flip-flops, needs no refreshing, and is faster
                        and costlier → used for <strong>Cache</strong>. <strong>DRAM</strong> uses
                        capacitors and transistors, requires periodic refreshing, and is denser and
                        cheaper → used for <strong>Main Memory</strong>.
                      </li>
                      <li>
                        <strong className="text-slate-900">Cache Hits &amp; Locality:</strong>{' '}
                        <em>Cache Hit</em> = found in cache (fast); <em>Cache Miss</em> = fetched
                        from RAM (slow). <em>Temporal locality</em> = recently accessed data reused
                        soon; <em>Spatial locality</em> = nearby addresses accessed soon.
                      </li>
                    </ul>
                  </section>
                )}

                {/* 10 */}
                {isSectionVisible('sec-10') && (
                  <section id="sec-10" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      10. Quick Math &amp; Common Exam Traps
                    </h2>

                    <pre className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-6 text-slate-800 tabular-nums print-break-inside-avoid">
{`Addressable Memory Capacity = 2^n locations  (where n = address bus width)
Always check byte-addressable vs. word-addressable!
2^10 = 1 KiB (1,024)   |   2^16 = 64 KiB (65,536)   |   2^20 = 1 MiB (1,048,576)`}
                    </pre>

                    <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/60 p-5 print-break-inside-avoid">
                      <div className="flex items-center gap-2 text-amber-900">
                        <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <h3 className="text-sm font-semibold">
                          Exam Traps to Avoid (Read Right Before the Test)
                        </h3>
                      </div>
                      <ol className="mt-3 space-y-2 text-sm leading-relaxed text-slate-800 list-decimal pl-5 tabular-nums">
                        <li>
                          <strong>Do NOT confuse MAR and PC:</strong> PC tracks the next
                          instruction; MAR holds whichever memory address is currently accessed
                          (instruction OR data).
                        </li>
                        <li>
                          <strong>Do NOT memorize fixed bus widths:</strong> 32 data lines or 16
                          control lines vary by architecture—never state them as universal laws.
                        </li>
                        <li>
                          <strong>Interrupts check at instruction boundaries:</strong> In the
                          standard instruction cycle, the CPU finishes the current instruction
                          before branching to the ISR.
                        </li>
                        <li>
                          <strong>Clock cycle ≠ Instruction cycle:</strong> One instruction often
                          takes multiple clock cycles.
                        </li>
                        <li>
                          <strong>Cache ≠ RAM:</strong> Cache is fast SRAM storing copies of
                          frequently accessed blocks from DRAM.
                        </li>
                        <li>
                          <strong>RISC ≠ "always 1 cycle" &amp; CISC ≠ "always slow":</strong>{' '}
                          Modern CPUs blend techniques from both.
                        </li>
                        <li>
                          <strong>Match the question verb:</strong> <em>State</em> = concise
                          bullets; <em>Explain</em> = name + function/why; <em>Draw</em> = labeled
                          blocks + directional arrows.
                        </li>
                      </ol>
                    </div>

                    {/* Interactive Flashcard Deck (hidden in print) */}
                    <RecallFlashcards
                      confidenceMap={studyProfile.recallConfidence}
                      onRateCard={handleRateRecallCard}
                      onResetConfidence={handleResetRecallConfidence}
                    />
                  </section>
                )}

                {/* 11 */}
                {isSectionVisible('sec-11') && (
                  <section id="sec-11" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      11. Digital Logic, Boolean Algebra &amp; Sequential Circuits
                    </h2>

                    <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 print-break-inside-avoid">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold text-slate-700">
                          <tr>
                            <th className="border-b border-slate-200 px-4 py-2.5 w-36">
                              Gate / Block
                            </th>
                            <th className="border-b border-slate-200 px-4 py-2.5 w-56">
                              Boolean Expression
                            </th>
                            <th className="border-b border-slate-200 px-4 py-2.5">
                              Hardware Role &amp; Exam Point
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-slate-700">
                          {LOGIC_GATES_SUMMARY.map((item) => (
                            <tr key={item.gate}>
                              <td className="px-4 py-2.5 font-semibold text-slate-900 align-top whitespace-nowrap">
                                {item.gate}
                              </td>
                              <td className="px-4 py-2.5 font-mono text-xs text-blue-900 align-top">
                                {item.expression}
                              </td>
                              <td className="px-4 py-2.5 align-top leading-relaxed">
                                {item.keyBehavior}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <ul className="mt-4 space-y-2 text-[15px] leading-relaxed text-slate-700 list-disc pl-5">
                      <li>
                        <strong className="text-slate-900">De Morgan&apos;s Laws:</strong>{' '}
                        <code className="font-mono text-xs">(A · B)&apos; = A&apos; + B&apos;</code>{' '}
                        and{' '}
                        <code className="font-mono text-xs">(A + B)&apos; = A&apos; · B&apos;</code>
                        —essential for converting sum-of-products into NAND-only or NOR-only gates.
                      </li>
                      <li>
                        <strong className="text-slate-900">MUX vs. Decoder:</strong> A{' '}
                        <code className="font-mono text-xs">2^n : 1</code> Multiplexer routes one of{' '}
                        <code className="font-mono text-xs">2^n</code> inputs using{' '}
                        <code className="font-mono text-xs">n</code> select lines; an{' '}
                        <code className="font-mono text-xs">n : 2^n</code> Decoder activates one
                        unique output line per binary input (used for memory chip selection).
                      </li>
                      <li>
                        <strong className="text-slate-900">Combinational vs. Sequential:</strong>{' '}
                        Combinational circuits have no memory (output depends only on current
                        inputs). Sequential circuits store state in clock-edge-triggered{' '}
                        <strong>flip-flops</strong> (SR, D, JK) to build registers, counters, and
                        control FSMs.
                      </li>
                    </ul>
                  </section>
                )}

                {/* 12 */}
                {isSectionVisible('sec-12') && (
                  <section id="sec-12" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      12. Data Representation, Two&apos;s Complement &amp; IEEE 754
                    </h2>

                    <div className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-slate-700">
                      <p>
                        <strong className="text-slate-900">Signed Integer Systems:</strong>{' '}
                        <em>Sign-Magnitude</em> and <em>One&apos;s Complement</em> suffer from two
                        representations of zero (<code className="font-mono text-xs">+0</code> and{' '}
                        <code className="font-mono text-xs">-0</code>). Modern CPUs use{' '}
                        <strong>Two&apos;s Complement</strong>: invert all bits and add{' '}
                        <code className="font-mono text-xs">1</code>, yielding a single zero and
                        n-bit range{' '}
                        <code className="font-mono text-xs tabular-nums">
                          -2^(n-1) to +2^(n-1) - 1
                        </code>
                        .
                      </p>
                      <p>
                        <strong className="text-slate-900">Signed Overflow Rule:</strong> Overflow
                        occurs when adding two operands of the <strong>same sign</strong> produces a
                        result with the <strong>opposite sign</strong> (equivalently, carry-in to
                        MSB ≠ carry-out from MSB).
                      </p>
                    </div>

                    <pre className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-6 text-slate-800 tabular-nums print-break-inside-avoid">
{`Two's Complement Example (8-bit -18):
  +18 = 0001 0010  ->  Invert: 1110 1101  ->  Add 1: 1110 1110  (0xEE)

IEEE 754 Single Precision (32-bit):
  [ Sign: 1 bit | Biased Exponent: 8 bits (Bias = 127) | Fraction: 23 bits ]
  Value = (-1)^S × (1.Fraction)_2 × 2^(E - 127)
  Worked -6.5:  6.5 = 110.1_2 = 1.101 × 2^2  ->  S=1, E=129 (10000001), F=101000...`}
                    </pre>
                  </section>
                )}

                {/* 13 */}
                {isSectionVisible('sec-13') && (
                  <section id="sec-13" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      13. Control Units &amp; Instruction Pipelining
                    </h2>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4">
                        <h3 className="text-sm font-semibold text-slate-900">
                          Hardwired Control Unit
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                          Generates control signals directly via combinational logic gates and a
                          step counter. Very fast, compact, and typical of <strong>RISC</strong>{' '}
                          processors, but hard to modify after silicon tape-out.
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4">
                        <h3 className="text-sm font-semibold text-slate-900">
                          Microprogrammed Control Unit
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                          Decodes instructions by sequencing microinstructions stored in a{' '}
                          <strong>Control Memory</strong>. Slower than hardwired logic, but
                          flexible and ideal for complex <strong>CISC</strong> instructions.
                        </p>
                      </div>
                    </div>

                    <pre className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-6 text-slate-800 tabular-nums print-break-inside-avoid">
{`5-Stage Classic Pipeline:  [ IF ] -> [ ID ] -> [ EX ] -> [ MEM ] -> [ WB ]
Ideal k-Stage Speedup ≈ k  (Throughput = 1 instruction/cycle once full, latency unchanged)`}
                    </pre>

                    <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 print-break-inside-avoid">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold text-slate-700">
                          <tr>
                            <th className="border-b border-slate-200 px-4 py-2.5 w-44">
                              Pipeline Hazard
                            </th>
                            <th className="border-b border-slate-200 px-4 py-2.5">Root Cause</th>
                            <th className="border-b border-slate-200 px-4 py-2.5">
                              Hardware Mitigation
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-slate-700">
                          {PIPELINE_HAZARDS.map((item) => (
                            <tr key={item.hazard}>
                              <td className="px-4 py-2.5 font-semibold text-slate-900 align-top">
                                {item.hazard}
                              </td>
                              <td className="px-4 py-2.5 align-top leading-relaxed">
                                {item.cause}
                              </td>
                              <td className="px-4 py-2.5 align-top leading-relaxed">
                                {item.mitigation}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {/* 14 */}
                {isSectionVisible('sec-14') && (
                  <section id="sec-14" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      14. Cache Mapping, Replacement &amp; Write Policies
                    </h2>

                    <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 print-break-inside-avoid">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold text-slate-700">
                          <tr>
                            <th className="border-b border-slate-200 px-4 py-2.5 w-40">Scheme</th>
                            <th className="border-b border-slate-200 px-4 py-2.5 w-48">
                              Address Fields
                            </th>
                            <th className="border-b border-slate-200 px-4 py-2.5">
                              Placement Rule &amp; Trade-off
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-slate-700">
                          {CACHE_MAPPING_POLICIES.map((row) => (
                            <tr key={row.scheme}>
                              <td className="px-4 py-2.5 font-semibold text-slate-900 align-top whitespace-nowrap">
                                {row.scheme}
                              </td>
                              <td className="px-4 py-2.5 font-mono text-xs text-blue-900 align-top">
                                {row.addressSplit}
                              </td>
                              <td className="px-4 py-2.5 align-top leading-relaxed">
                                {row.placementRule}{' '}
                                <span className="text-slate-500">({row.tradeoff})</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <ul className="mt-4 space-y-2 text-[15px] leading-relaxed text-slate-700 list-disc pl-5">
                      <li>
                        <strong className="text-slate-900">Replacement Policies:</strong> Used when
                        a set or fully associative cache is full—<strong>LRU</strong> (evict least
                        recently used, exploits temporal locality), <strong>FIFO</strong>,{' '}
                        <strong>LFU</strong>, or <strong>Random</strong>.
                      </li>
                      <li>
                        <strong className="text-slate-900">Write-Through vs. Write-Back:</strong>{' '}
                        <em>Write-Through</em> updates both cache and RAM on every store (simple
                        coherence, higher bus traffic). <em>Write-Back</em> updates only the cache
                        line and sets a <strong>Dirty Bit</strong>, flushing to RAM only on
                        eviction.
                      </li>
                    </ul>

                    <pre className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-6 text-slate-800 tabular-nums print-break-inside-avoid">
{`Worked Split (32-bit addr, 64 KiB Direct-Mapped Cache, 64-byte blocks):
  Block Offset = log2(64) = 6 bits
  Cache Lines  = 64 KiB / 64 B = 1,024 = 2^10  ->  Line Index = 10 bits
  Tag Bits     = 32 - (10 + 6) = 16 bits
  AMAT         = Hit Time + (Miss Rate × Miss Penalty)`}
                    </pre>
                  </section>
                )}

                {/* 15 */}
                {isSectionVisible('sec-15') && (
                  <section id="sec-15" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      15. Virtual Memory, Paging &amp; Translation Lookaside Buffer (TLB)
                    </h2>

                    <p className="mt-4 text-[15px] leading-relaxed text-slate-700">
                      <strong className="text-slate-900">Why Paging Exists:</strong> Virtual memory
                      gives every process an isolated, contiguous address space larger than physical
                      RAM, enforces memory protection bits, and lets multiple programs safely share
                      physical frames.
                    </p>

                    <pre className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-6 text-slate-800 tabular-nums print-break-inside-avoid">
{`Virtual Address  : [ Virtual Page Number (VPN)   | Page Offset (unchanged) ]
                             | (TLB hit or Page Table walk)
Physical Address : [ Physical Frame Number (PFN) | Page Offset (identical) ]`}
                    </pre>

                    <ul className="mt-4 space-y-2 text-[15px] leading-relaxed text-slate-700 list-disc pl-5">
                      <li>
                        <strong className="text-slate-900">Page Offset Invariance:</strong> Because
                        virtual pages and physical frames have the same byte size (e.g.,{' '}
                        <code className="font-mono text-xs tabular-nums">4 KiB = 12</code> offset
                        bits), the lower offset bits pass straight through unchanged.
                      </li>
                      <li>
                        <strong className="text-slate-900">TLB Acceleration:</strong> Since the
                        full Page Table sits in main RAM, translating every instruction/data access
                        would double RAM traffic. The <strong>TLB</strong> is a small, ultra-fast
                        associative cache inside the MMU holding recent{' '}
                        <code className="font-mono text-xs">VPN → PFN</code> mappings.
                      </li>
                      <li>
                        <strong className="text-slate-900">Page Faults &amp; Thrashing:</strong>{' '}
                        If the Page Table&apos;s valid/present bit is{' '}
                        <code className="font-mono text-xs">0</code>, the hardware triggers a{' '}
                        <strong>Page Fault</strong> trap so the OS loads the missing page from
                        SSD/disk (millions of cycles slower than a cache miss). Excessive page
                        swapping causes <em>thrashing</em>.
                      </li>
                    </ul>
                  </section>
                )}

                {/* 16 */}
                {isSectionVisible('sec-16') && (
                  <section id="sec-16" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2">
                      16. DMA, I/O Channels &amp; Parallel Architectures
                    </h2>

                    <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 print-break-inside-avoid">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold text-slate-700">
                          <tr>
                            <th className="border-b border-slate-200 px-4 py-2.5 w-40">
                              I/O Method
                            </th>
                            <th className="border-b border-slate-200 px-4 py-2.5">
                              CPU Involvement
                            </th>
                            <th className="border-b border-slate-200 px-4 py-2.5">
                              Transfer Unit &amp; Best Use
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-slate-700">
                          {IO_METHODS_COMPARISON.map((item) => (
                            <tr key={item.method}>
                              <td className="px-4 py-2.5 font-semibold text-slate-900 align-top whitespace-nowrap">
                                {item.method}
                              </td>
                              <td className="px-4 py-2.5 align-top leading-relaxed">
                                {item.cpuInvolvement}
                              </td>
                              <td className="px-4 py-2.5 align-top leading-relaxed">
                                {item.transferUnit}.{' '}
                                <span className="text-slate-500">({item.bestUse})</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <ul className="mt-4 space-y-2 text-[15px] leading-relaxed text-slate-700 list-disc pl-5">
                      <li>
                        <strong className="text-slate-900">DMA Cycle Stealing &amp; I/O Channels:</strong>{' '}
                        A DMA controller temporarily borrows bus cycles from the CPU to move blocks
                        between peripherals and RAM, raising only one IRQ at completion. Dedicated{' '}
                        <em>I/O Processors (Channels)</em> execute full I/O programs independently.
                      </li>
                      <li>
                        <strong className="text-slate-900">Flynn&apos;s Taxonomy:</strong>{' '}
                        <strong>SISD</strong> (single-core scalar), <strong>SIMD</strong> (vector
                        units &amp; GPU warp lanes), <strong>MISD</strong> (rare fault-tolerant
                        pipelines), and <strong>MIMD</strong> (multicore CPUs &amp; symmetric
                        multiprocessors requiring hardware <em>cache coherence</em>).
                      </li>
                      <li>
                        <strong className="text-slate-900">Amdahl&apos;s Law:</strong>{' '}
                        <code className="font-mono text-xs tabular-nums">
                          Speedup = 1 / ((1 - f) + f / S)
                        </code>
                        —even infinite parallel cores cannot eliminate the sequential bottleneck{' '}
                        <code className="font-mono text-xs">(1 - f)</code>.
                      </li>
                    </ul>
                  </section>
                )}

                {/* 17: Interactive Practice Quiz */}
                {isSectionVisible('sec-quiz') && (
                  <PracticeQuiz
                    customQuestions={customQuestions}
                    topicStats={studyProfile.topicStats}
                    onRecordAnswer={handleRecordQuizAnswer}
                  />
                )}

                {/* 12: Growing Uploaded Course Notes */}
                {isSectionVisible('sec-uploads') && (
                  <UploadedNotesSection
                    docs={currentUnitDocs}
                    isOnline={isOnline}
                    unitTitle="Computer Organization & Architecture"
                    sectionNumber="18"
                    onAddDoc={handleAddUploadedDoc}
                    onUpdateDoc={handleUpdateUploadedDoc}
                    onRemoveDoc={handleRemoveUploadedDoc}
                  />
                )}
              </div>
            )}
          </article>
        </div>
      </main>
        </>
      )}

      <StudyAssistantDrawer open={tutorOpen} onClose={() => setTutorOpen(false)} />
      <OfflineIndicator />

      {/* Quiet Editorial Footer */}
      <footer className="no-print border-t border-slate-200 bg-white mt-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            {activeMeta
              ? `${activeMeta.title} · ${activeMeta.day} · ${activeMeta.venue} · ${activeMeta.lecturer}`
              : 'My Semester Timetable · 7 Units · Monday – Friday'}
          </p>
          {activeMeta && activeTheme ? (
            <button
              type="button"
              onClick={() => handleDownloadPdf(activeMeta.id)}
              className={`font-medium ${activeTheme.accentText} hover:underline underline-offset-4 cursor-pointer self-start sm:self-auto`}
            >
              Download PDF Copy ({activeMeta.shortTitle} Revision Guide)
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigateToPage('coa')}
              className="font-medium text-blue-900 hover:underline underline-offset-4 cursor-pointer self-start sm:self-auto"
            >
              Open Monday Unit: Computer Organization &amp; Architecture
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
