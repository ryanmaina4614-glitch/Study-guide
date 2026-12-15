import { useEffect, useState } from 'react';
import { Check, RefreshCw, RotateCcw, Sparkles, X } from 'lucide-react';
import { generateRegisterAndBusQuiz, QuizQuestion, QuizScope } from '../data/coaQuizBank';
import { TopicAccuracy } from '../utils/studyProfile';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

interface PracticeQuizProps {
  customQuestions?: QuizQuestion[];
  topicStats?: Record<string, TopicAccuracy>;
  onRecordAnswer?: (category: string, isCorrect: boolean) => void;
  unitPool?: QuizQuestion[];
  unitTitle?: string;
  sectionNumber?: string;
  accentButtonClass?: string;
  accentTextClass?: string;
  accentSoftClass?: string;
}

function pickUnitQuestions(pool: QuizQuestion[], customQuestions: QuizQuestion[]): QuizQuestion[] {
  const shuffle = <T,>(arr: T[]) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const extra = shuffle(customQuestions).slice(0, Math.min(1, customQuestions.length));
  const picked = [...shuffle(pool).slice(0, 5 - extra.length), ...extra];

  return shuffle(picked).map((q) => {
    const tagged = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
    const shuffled = shuffle(tagged);
    return {
      ...q,
      options: shuffled.map((o) => o.text),
      correctIndex: shuffled.findIndex((o) => o.isCorrect),
    };
  });
}

export function PracticeQuiz({
  customQuestions = [],
  topicStats = {},
  onRecordAnswer,
  unitPool,
  unitTitle,
  sectionNumber = '17',
  accentButtonClass = 'bg-blue-900 hover:bg-blue-800',
  accentTextClass = 'text-blue-900',
  accentSoftClass = 'border-blue-200 bg-blue-50 text-blue-900 hover:bg-blue-100',
}: PracticeQuizProps) {
  const [adaptiveMode, setAdaptiveMode] = useState(true);
  const [quizScope, setQuizScope] = useState<QuizScope>('all');
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    unitPool
      ? pickUnitQuestions(unitPool, customQuestions)
      : generateRegisterAndBusQuiz(customQuestions, topicStats, true, 'all')
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    setSelectedAnswers({});
    setQuestions(
      unitPool
        ? pickUnitQuestions(unitPool, customQuestions)
        : generateRegisterAndBusQuiz(customQuestions, topicStats, adaptiveMode, quizScope)
    );
    // Refresh when switching units or uploaded notes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unitPool, customQuestions.length]);

  const answeredCount = Object.keys(selectedAnswers).length;
  const score = questions.reduce((acc, q) => {
    const picked = selectedAnswers[q.id];
    return picked === q.correctIndex ? acc + 1 : acc;
  }, 0);

  const handleSelectOption = (q: QuizQuestion, optionIndex: number) => {
    if (selectedAnswers[q.id] !== undefined) return;
    setSelectedAnswers((prev) => ({ ...prev, [q.id]: optionIndex }));
    onRecordAnswer?.(unitTitle ?? q.category, optionIndex === q.correctIndex);
  };

  const handleNewQuiz = (useAdaptive = adaptiveMode, nextScope = quizScope) => {
    setQuestions(
      unitPool
        ? pickUnitQuestions(unitPool, customQuestions)
        : generateRegisterAndBusQuiz(customQuestions, topicStats, useAdaptive, nextScope)
    );
    setSelectedAnswers({});
  };

  const handleRetryCurrent = () => {
    setSelectedAnswers({});
  };

  const handleToggleAdaptive = () => {
    const next = !adaptiveMode;
    setAdaptiveMode(next);
    handleNewQuiz(next, quizScope);
  };

  const handleChangeScope = (nextScope: QuizScope) => {
    if (nextScope === quizScope) return;
    setQuizScope(nextScope);
    handleNewQuiz(adaptiveMode, nextScope);
  };

  const regStats = topicStats['CPU Registers'];
  const busStats = topicStats['System Buses'];
  const regPct = regStats && regStats.answered > 0 ? regStats.correct / regStats.answered : null;
  const busPct = busStats && busStats.answered > 0 ? busStats.correct / busStats.answered : null;

  let adaptiveSummary = unitTitle
    ? `Focused 5-question exam drill for ${unitTitle}`
    : quizScope === 'all'
    ? 'Balanced mix across CPU Registers, System Buses, and Units 11–16'
    : 'Balanced mix of CPU Registers and System Buses';
  if (!unitPool && adaptiveMode) {
    if (customQuestions.length > 0 && regPct !== null && busPct !== null && Math.abs(regPct - busPct) >= 0.15) {
      const weaker = regPct < busPct ? 'CPU Registers' : 'System Buses';
      adaptiveSummary = `Focused on ${weaker} plus your uploaded notes`;
    } else if (regPct !== null && busPct !== null && Math.abs(regPct - busPct) >= 0.15) {
      const weaker = regPct < busPct ? 'CPU Registers' : 'System Buses';
      adaptiveSummary = `Prioritizing ${weaker} based on your recent answers`;
    } else if (customQuestions.length > 0) {
      adaptiveSummary = `Includes ${customQuestions.length} custom question${customQuestions.length > 1 ? 's' : ''} from your uploaded notes`;
    }
  }

  return (
    <section id="sec-quiz" className="no-print scroll-mt-24 border-t border-slate-200 pt-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-slate-500">
            <span>5 Questions</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{unitTitle ?? (quizScope === 'all' ? 'All 16 Units' : 'CPU Registers & System Buses')}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>Immediate Feedback</span>
          </p>
          <h2 className="mt-1 font-serif text-xl font-semibold text-slate-900">
            {sectionNumber}. Interactive Practice Quiz
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!unitPool && (
            <>
              <div
                role="group"
                aria-label="Quiz topic scope"
                className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
              >
                <button
                  type="button"
                  onClick={() => handleChangeScope('all')}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    quizScope === 'all'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All 16 Units
                </button>
                <button
                  type="button"
                  onClick={() => handleChangeScope('core')}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    quizScope === 'core'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Registers &amp; Buses
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleAdaptive}
                aria-pressed={adaptiveMode}
                className={`inline-flex min-h-11 sm:min-h-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  adaptiveMode
                    ? accentSoftClass
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Adaptive Focus: {adaptiveMode ? 'On' : 'Off'}</span>
              </button>
            </>
          )}

          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleRetryCurrent}
              className="inline-flex min-h-11 sm:min-h-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry Set</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleNewQuiz()}
            className={`inline-flex min-h-11 sm:min-h-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${accentButtonClass}`}
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Generate New 5 Questions</span>
          </button>
        </div>
      </div>

      {/* Score & Adaptive Status Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm">
        <span className="text-xs text-slate-600">{adaptiveSummary}</span>
        <div className="flex items-center gap-4 tabular-nums">
          <span className="text-slate-700">
            Progress: <strong className="text-slate-900">{answeredCount} / 5</strong>
          </span>
          <span className="text-slate-700">
            Score: <strong className={accentTextClass}>{score} / 5</strong>
          </span>
        </div>
      </div>

      {/* Questions List */}
      <div className="mt-5 space-y-6">
        {questions.map((q, qIdx) => {
          const pickedIndex = selectedAnswers[q.id];
          const isAnswered = pickedIndex !== undefined;
          const isCorrect = pickedIndex === q.correctIndex;

          return (
            <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-xs font-medium text-slate-500 tabular-nums">
                  <span>Question {qIdx + 1} of 5</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>{q.category}</span>
                </p>

                {isAnswered && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      isCorrect ? 'text-emerald-800' : 'text-rose-800'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Incorrect</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <p className="mt-2 text-[15px] font-medium leading-snug text-slate-900">
                {q.question}
              </p>

              <div className="mt-3.5 space-y-2" role="radiogroup" aria-label={`Question ${qIdx + 1}`}>
                {q.options.map((opt, optIdx) => {
                  const isPicked = pickedIndex === optIdx;
                  const isRightOption = optIdx === q.correctIndex;

                  let buttonClasses =
                    'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50';
                  if (isAnswered) {
                    if (isRightOption) {
                      buttonClasses = 'border-emerald-300 bg-emerald-50/70 text-emerald-950';
                    } else if (isPicked && !isRightOption) {
                      buttonClasses = 'border-rose-300 bg-rose-50/70 text-rose-950';
                    } else {
                      buttonClasses = 'border-slate-200 bg-slate-50/40 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={`${q.id}-${optIdx}`}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(q, optIdx)}
                      className={`flex min-h-11 sm:min-h-0 w-full items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${buttonClasses} ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span className="flex min-w-0 flex-1 items-start gap-2.5">
                        <span className="font-mono text-xs font-semibold text-slate-500 mt-0.5 tabular-nums shrink-0">
                          {OPTION_LETTERS[optIdx]}.
                        </span>
                        <span className="min-w-0 break-words leading-relaxed">{opt}</span>
                      </span>

                      {isAnswered && isRightOption && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 shrink-0 mt-0.5">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Answer</span>
                        </span>
                      )}
                      {isAnswered && isPicked && !isRightOption && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-800 shrink-0 mt-0.5">
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Your pick</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div className="mt-3.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-700">
                  <strong className="text-slate-900">Explanation: </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Completion Summary */}
      {answeredCount === 5 && (
        <div className="mt-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900 tabular-nums">
              Quiz Complete · Final Score: {score} / 5 ({Math.round((score / 5) * 100)}%)
            </p>
            <p className="mt-0.5 text-sm text-slate-600">
              {score === 5
                ? `Strong command of ${unitTitle ?? 'CPU registers and system buses'}—keep that momentum going.`
                : score >= 3
                ? 'Solid progress. Review the explanations above and generate another 5 questions to lock it in.'
                : unitTitle
                ? `Great effort—review the ${unitTitle} notes above, then try another 5-question round.`
                : 'Great effort—check Sections 03 and 06 above, then try another adaptive 5-question round.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleNewQuiz()}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto ${accentButtonClass}`}
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Generate New 5 Questions</span>
          </button>
        </div>
      )}
    </section>
  );
}
