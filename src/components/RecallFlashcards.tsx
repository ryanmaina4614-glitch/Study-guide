import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { RECALL_CARDS, RecallCard } from '../data/coaGuideData';
import { RecallConfidence } from '../utils/studyProfile';

type DeckFilter = 'all' | 'review' | 'confident';

interface RecallFlashcardsProps {
  cards?: RecallCard[];
  confidenceMap: Record<string, RecallConfidence>;
  onRateCard: (cardId: string, confidence: RecallConfidence) => void;
  onResetConfidence: () => void;
  accentBgClass?: string;
  accentTextClass?: string;
  accentSoftBorderClass?: string;
  accentSoftBgClass?: string;
}

export function RecallFlashcards({
  cards = RECALL_CARDS,
  confidenceMap,
  onRateCard,
  onResetConfidence,
  accentBgClass = 'bg-blue-900 border-blue-900 hover:bg-blue-800',
  accentTextClass = 'text-blue-900',
  accentSoftBorderClass = 'border-blue-200',
  accentSoftBgClass = 'border-blue-900 bg-blue-50/70',
}: RecallFlashcardsProps) {
  const [filter, setFilter] = useState<DeckFilter>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const advanceTimerRef = useRef<number | null>(null);

  const counts = useMemo(() => {
    let confident = 0;
    let review = 0;
    for (const card of cards) {
      const rating = confidenceMap[card.id];
      if (rating === 'confident') confident++;
      else if (rating === 'review') review++;
    }
    return {
      total: cards.length,
      confident,
      review,
      unrated: cards.length - confident - review,
    };
  }, [cards, confidenceMap]);

  const deck = useMemo(() => {
    if (filter === 'review') {
      return cards.filter((c) => confidenceMap[c.id] === 'review');
    }
    if (filter === 'confident') {
      return cards.filter((c) => confidenceMap[c.id] === 'confident');
    }
    return cards;
  }, [cards, filter, confidenceMap]);

  useEffect(() => {
    setFilter('all');
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [cards]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  // Clamp index whenever filtered deck size shrinks
  const safeIndex = deck.length > 0 ? Math.min(currentIndex, deck.length - 1) : 0;
  const activeCard = deck[safeIndex] ?? null;
  const activeConfidence = activeCard ? confidenceMap[activeCard.id] : undefined;

  const selectFilter = (nextFilter: DeckFilter) => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    setFilter(nextFilter);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const goToIndex = (index: number) => {
    if (deck.length === 0) return;
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    const normalized = (index + deck.length) % deck.length;
    setIsFlipped(false);
    setCurrentIndex(normalized);
  };

  const handleRate = (rating: RecallConfidence) => {
    if (!activeCard) return;
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }

    const prevDeckLength = deck.length;
    const prevIndex = safeIndex;
    onRateCard(activeCard.id, rating);

    // Briefly show selection confirmation, then advance to the next card smoothly
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      setIsFlipped(false);
      // If filtering removes the card we just rated, stay at clamped index; otherwise step forward
      if (filter === 'all') {
        if (prevIndex < prevDeckLength - 1) {
          setCurrentIndex(prevIndex + 1);
        }
      } else {
        setCurrentIndex((idx) => Math.max(0, Math.min(idx, Math.max(0, prevDeckLength - 2))));
      }
    }, 240);
  };

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      setIsFlipped((v) => !v);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToIndex(safeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToIndex(safeIndex - 1);
    }
  };

  const hasAnyRated = counts.confident + counts.review > 0;

  return (
    <div id="sec-recall" className="no-print mt-8 border-t border-slate-200 pt-6 scroll-mt-24">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-slate-500 tabular-nums">
            <span>Active Recall Flashcards</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{counts.confident}/{counts.total} known</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{counts.review} need review</span>
          </p>
          <h3 className="mt-1 font-serif text-lg font-semibold text-slate-900">
            Last-Minute Recall Flashcards
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter recall flashcards by confidence"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            <button
              type="button"
              onClick={() => selectFilter('all')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({counts.total})
            </button>
            <button
              type="button"
              onClick={() => selectFilter('review')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'review'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Need Review ({counts.review})
            </button>
            <button
              type="button"
              onClick={() => selectFilter('confident')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'confident'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Known ({counts.confident})
            </button>
          </div>

          {hasAnyRated && (
            <button
              type="button"
              onClick={() => {
                onResetConfidence();
                selectFilter('all');
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset Confidence
            </button>
          )}
        </div>
      </div>

      {/* Card Deck Stage */}
      {!activeCard ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center">
          <p className="text-sm font-medium text-slate-900">
            {filter === 'review'
              ? 'No flashcards marked for review'
              : 'No flashcards marked as known yet'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {filter === 'review'
              ? 'Cards you mark as "Need review" will collect here for focused revision.'
              : 'Flip any card and click "I know this" to build your mastered deck.'}
          </p>
          <button
            type="button"
            onClick={() => selectFilter('all')}
            className="mt-4 inline-flex min-h-11 sm:min-h-0 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            View All {counts.total} Flashcards
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {/* 3D Flip Scene */}
          <div className="flashcard-scene">
            <div
              role="button"
              tabIndex={0}
              aria-pressed={isFlipped}
              aria-label={`Flashcard ${safeIndex + 1} of ${deck.length}: ${activeCard.topic}. ${
                isFlipped ? 'Showing answer. Activate to flip to question.' : 'Showing question. Activate to flip to answer.'
              }`}
              onClick={() => setIsFlipped((v) => !v)}
              onKeyDown={handleCardKeyDown}
              className={`flashcard-inner grid w-full cursor-pointer select-none rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 ${
                isFlipped ? 'is-flipped' : ''
              }`}
            >
              {/* Front Face (Prompt) */}
              <div
                aria-hidden={isFlipped}
                className="flashcard-face col-start-1 row-start-1 flex min-h-56 sm:min-h-60 flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 sm:p-7 hover:border-slate-300 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <p className="font-medium text-slate-500 tabular-nums">
                    <span>Question {safeIndex + 1} of {deck.length}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>{activeCard.topic}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>{activeCard.marksHint}</span>
                  </p>

                  {activeConfidence === 'confident' && (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Known</span>
                    </span>
                  )}
                  {activeConfidence === 'review' && (
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Needs review</span>
                    </span>
                  )}
                  {!activeConfidence && (
                    <span className="text-slate-400">Unrated</span>
                  )}
                </div>

                <div className="my-6">
                  <p className="font-serif text-lg sm:text-xl font-medium leading-snug text-slate-900 text-balance">
                    {activeCard.prompt}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className={`inline-flex items-center gap-1.5 font-medium ${accentTextClass}`}>
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Click card to flip and check answer</span>
                  </span>
                  <span className="hidden sm:inline text-slate-400">Space to flip</span>
                </div>
              </div>

              {/* Back Face (Model Answer) */}
              <div
                aria-hidden={!isFlipped}
                className={`flashcard-face flashcard-face-back col-start-1 row-start-1 flex min-h-56 sm:min-h-60 flex-col justify-between rounded-xl border ${accentSoftBorderClass} bg-slate-50 p-5 sm:p-7`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <p className={`font-medium ${accentTextClass} tabular-nums`}>
                    <span>Model Answer</span>
                    <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                    <span className="text-slate-600">{activeCard.topic}</span>
                  </p>

                  {activeConfidence === 'confident' && (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Known</span>
                    </span>
                  )}
                  {activeConfidence === 'review' && (
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Needs review</span>
                    </span>
                  )}
                </div>

                <div className="my-5">
                  <p className="text-[15px] sm:text-base leading-relaxed text-slate-800">
                    {activeCard.answer}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Click card to flip back to prompt</span>
                  </span>
                  <span className="hidden sm:inline text-slate-400">Rate confidence below</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Bar: Navigation + Flip + Confidence Rating */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Navigation & Explicit Flip */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => goToIndex(safeIndex - 1)}
                disabled={deck.length <= 1}
                aria-label="Previous flashcard"
                className="inline-flex min-h-11 sm:min-h-0 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Prev</span>
              </button>

              <span className="px-1.5 font-mono text-xs text-slate-500 tabular-nums">
                {safeIndex + 1} / {deck.length}
              </span>

              <button
                type="button"
                onClick={() => goToIndex(safeIndex + 1)}
                disabled={deck.length <= 1}
                aria-label="Next flashcard"
                className="inline-flex min-h-11 sm:min-h-0 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setIsFlipped((v) => !v)}
                className="inline-flex min-h-11 sm:min-h-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isFlipped ? 'Show Prompt' : 'Flip Card'}</span>
              </button>
            </div>

            {/* Confidence Tracking Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleRate('review')}
                aria-pressed={activeConfidence === 'review'}
                className={`inline-flex min-h-11 sm:min-h-0 flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeConfidence === 'review'
                    ? 'border-amber-400 bg-amber-50 text-amber-950'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50/60 hover:text-amber-950'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Need review</span>
              </button>

              <button
                type="button"
                onClick={() => handleRate('confident')}
                aria-pressed={activeConfidence === 'confident'}
                className={`inline-flex min-h-11 sm:min-h-0 flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeConfidence === 'confident'
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                    : `${accentBgClass} text-white`
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>I know this</span>
              </button>
            </div>
          </div>

          {/* Direct Card Selector Strip */}
          <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
            {deck.map((card, idx) => {
              const rating = confidenceMap[card.id];
              const isCurrent = idx === safeIndex;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => goToIndex(idx)}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    isCurrent
                      ? `${accentSoftBgClass} text-slate-900 font-semibold`
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="truncate">{card.topic}</span>
                  {rating === 'confident' ? (
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                      aria-label="Known"
                    />
                  ) : rating === 'review' ? (
                    <RotateCcw
                      className="h-3.5 w-3.5 shrink-0 text-amber-700"
                      aria-label="Needs review"
                    />
                  ) : (
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                      0{idx + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
