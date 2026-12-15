import { ArrowRight, CheckCircle2, Flame, Wifi, WifiOff } from 'lucide-react';
import { RECALL_CARDS, SECTION_INDEX } from '../data/coaGuideData';
import { StudyProfile } from '../utils/studyProfile';

interface StudyMomentumBarProps {
  profile: StudyProfile;
  isOnline: boolean;
  swReady: boolean;
}

export function StudyMomentumBar({ profile, isOnline, swReady }: StudyMomentumBarProps) {
  const totalSections = SECTION_INDEX.length;
  const coaSectionIds = new Set<string>(SECTION_INDEX.map((s) => s.id));
  const reviewedCount = profile.reviewedSectionIds.filter((id) => coaSectionIds.has(id)).length;
  const pctComplete = Math.round((reviewedCount / totalSections) * 100);

  const regStats = profile.topicStats['CPU Registers'];
  const busStats = profile.topicStats['System Buses'];
  const totalAnswered = Object.values(profile.topicStats).reduce((s, t) => s + t.answered, 0);
  const totalCorrect = Object.values(profile.topicStats).reduce((s, t) => s + t.correct, 0);

  const confidentCards = RECALL_CARDS.filter(
    (c) => profile.recallConfidence[c.id] === 'confident'
  ).length;
  const reviewCards = RECALL_CARDS.filter(
    (c) => profile.recallConfidence[c.id] === 'review'
  ).length;
  const ratedCards = confidentCards + reviewCards;

  const nextUnreviewed = SECTION_INDEX.find(
    (sec) => !profile.reviewedSectionIds.includes(sec.id)
  );

  // Determine encouraging next-step guidance grounded in actual user activity
  let encouragementTitle = 'Ready to build momentum';
  let encouragementBody =
    'Check off sections as you review them, or jump straight to the 5-question practice quiz to check your recall.';
  let actionHref = nextUnreviewed ? `#${nextUnreviewed.id}` : '#sec-quiz';
  let actionLabel = nextUnreviewed
    ? `Review ${nextUnreviewed.number}. ${nextUnreviewed.title}`
    : 'Practice 5 Questions';

  if (reviewCards > 0) {
    encouragementTitle = `${reviewCards} recall ${reviewCards === 1 ? 'card' : 'cards'} flagged for review`;
    encouragementBody = `You have mastered ${confidentCards} of ${RECALL_CARDS.length} flashcards. Flip through the ${reviewCards} ${reviewCards === 1 ? 'card' : 'cards'} marked "Need review" to lock them in before exam day.`;
    actionHref = '#sec-recall';
    actionLabel = 'Review Flagged Flashcards';
  } else if (reviewedCount === totalSections && totalAnswered >= 5) {
    encouragementTitle = 'All core sections reviewed';
    encouragementBody =
      'Great consistency. Upload your own lecture notes or run another adaptive 5-question quiz to stay sharp.';
    actionHref = '#sec-uploads';
    actionLabel = 'Upload More Notes';
  } else if (
    regStats &&
    busStats &&
    regStats.answered >= 2 &&
    busStats.answered >= 2
  ) {
    const regAcc = regStats.correct / regStats.answered;
    const busAcc = busStats.correct / busStats.answered;
    if (busAcc + 0.15 < regAcc) {
      encouragementTitle = 'Focused next step: System Buses';
      encouragementBody = `You are doing well on CPU Registers (${Math.round(
        regAcc * 100
      )}%). A quick pass through Section 06 will boost your System Buses score.`;
      actionHref = '#sec-6';
      actionLabel = 'Jump to System Buses';
    } else if (regAcc + 0.15 < busAcc) {
      encouragementTitle = 'Focused next step: CPU Registers';
      encouragementBody = `Strong work on System Buses (${Math.round(
        busAcc * 100
      )}%). Review the register table in Section 03 to lock in PC, MAR, and IBR.`;
      actionHref = '#sec-3';
      actionLabel = 'Jump to CPU Registers';
    } else {
      encouragementTitle = 'Steady balanced progress';
      encouragementBody = `You have completed ${reviewedCount} of ${totalSections} sections and answered ${totalAnswered} quiz questions. Keep going one section at a time.`;
    }
  } else if (reviewedCount > 0) {
    encouragementTitle = `Keep it going — ${reviewedCount} of ${totalSections} reviewed`;
    encouragementBody = nextUnreviewed
      ? `Nice momentum. Up next is Section ${nextUnreviewed.number}: ${nextUnreviewed.title}.`
      : 'Nice momentum. Try a 5-question quiz below to verify what you reviewed.';
  }

  return (
    <div className="no-print mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-600 tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-slate-900 font-semibold">
                <Flame className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                <span>
                  {profile.streakDays} {profile.streakDays === 1 ? 'day' : 'days'} streak
                </span>
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>
                  {reviewedCount} / {totalSections} sections reviewed ({pctComplete}%)
                </span>
              </span>
              {totalAnswered > 0 && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>
                    Quiz accuracy: {totalCorrect}/{totalAnswered} (
                    {Math.round((totalCorrect / totalAnswered) * 100)}%)
                  </span>
                </>
              )}
              {ratedCards > 0 && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>
                    Flashcards: {confidentCards}/{RECALL_CARDS.length} known
                  </span>
                </>
              )}
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5">
                {isOnline ? (
                  <Wifi className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                )}
                <span>
                  {!isOnline
                    ? 'Offline Mode Active'
                    : swReady
                    ? 'Cached for Offline Study'
                    : 'Caching Study Guide...'}
                </span>
              </span>
            </div>

            <p className="text-sm font-semibold text-slate-900">{encouragementTitle}</p>
            <p className="text-sm text-slate-600 max-w-2xl">{encouragementBody}</p>
          </div>

          <div className="flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:items-end shrink-0">
            <a
              href={actionHref}
              className="inline-flex min-h-11 sm:min-h-0 max-w-full items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-900 hover:bg-blue-100 transition-colors sm:whitespace-nowrap"
            >
              <span className="truncate">{actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>

            <div className="w-full sm:w-48 h-1.5 rounded-full bg-slate-100 overflow-hidden" aria-hidden="true">
              <div
                className="h-full bg-blue-900 transition-all duration-300"
                style={{ width: `${Math.max(4, pctComplete)}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
