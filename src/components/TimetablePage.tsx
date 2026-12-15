import { useState } from 'react';
import { ArrowRight, Calendar, Clock, Eye, EyeOff, MapPin, User } from 'lucide-react';
import { TIMETABLE_UNITS, UNIT_THEMES, UnitId } from '../data/unitsData';

interface TimetablePageProps {
  onSelectUnit: (unitId: UnitId) => void;
  reviewedSectionIds: string[];
}

export function TimetablePage({ onSelectUnit, reviewedSectionIds }: TimetablePageProps) {
  const [showOriginalImage, setShowOriginalImage] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Masthead */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-slate-500">
              <span>Weekly Class Schedule</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>7 Units</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>Monday – Friday</span>
            </p>
            <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl text-balance">
              My Semester Timetable &amp; Study Hub
            </h1>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-600">
              Every scheduled unit has its own dedicated page, color theme, high-yield exam notes,
              3D recall flashcards, 5-question practice quiz, and downloadable PDF sheet.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowOriginalImage((v) => !v)}
            className="inline-flex min-h-11 sm:min-h-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            {showOriginalImage ? (
              <>
                <EyeOff className="h-4 w-4" aria-hidden="true" />
                <span>Hide Timetable Image</span>
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>View Uploaded Timetable</span>
              </>
            )}
          </button>
        </div>

        {showOriginalImage && (
          <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
            <img
              src="/assets/aistudio/Timetable_e9c4542b.jpeg"
              alt="Uploaded weekly class timetable"
              className="mx-auto max-h-[520px] w-auto rounded-lg object-contain"
            />
          </div>
        )}
      </section>

      {/* Weekly Schedule Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 sm:px-6 flex items-center justify-between gap-3">
          <h2 className="font-serif text-lg font-semibold text-slate-900">
            Weekly Timetable Breakdown
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {reviewedSectionIds.length} sections completed across units
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-700">
              <tr>
                <th className="border-b border-slate-200 px-5 py-3">Day</th>
                <th className="border-b border-slate-200 px-5 py-3">Venue</th>
                <th className="border-b border-slate-200 px-5 py-3">Time</th>
                <th className="border-b border-slate-200 px-5 py-3">Unit</th>
                <th className="border-b border-slate-200 px-5 py-3">Lecturer</th>
                <th className="border-b border-slate-200 px-5 py-3 text-right">Study Page</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {TIMETABLE_UNITS.map((unit) => {
                const theme = UNIT_THEMES[unit.id];
                return (
                  <tr key={unit.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                      {unit.day}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-700 whitespace-nowrap">
                      {unit.venue}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-700 whitespace-nowrap tabular-nums">
                      {unit.time}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900">{unit.title}</div>
                      <div className="text-xs text-slate-500">{theme.themeName}</div>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-slate-700">
                      {unit.lecturer}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectUnit(unit.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer ${theme.accentBg} ${theme.accentBgHover}`}
                      >
                        <span>Open Unit</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Distinct Unit Theme Cards Grid */}
      <section>
        <div className="mb-4 flex items-baseline justify-between gap-2">
          <h2 className="font-serif text-xl font-semibold text-slate-900">
            Open Any Unit Page
          </h2>
          <span className="text-xs text-slate-500">Each unit features a distinct palette &amp; study deck</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TIMETABLE_UNITS.map((unit) => {
            const theme = UNIT_THEMES[unit.id];
            return (
              <div
                key={unit.id}
                className={`flex flex-col justify-between rounded-xl border border-slate-200 ${theme.headerBg} p-5 transition-colors hover:border-slate-300`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className={`font-semibold ${theme.accentText}`}>{unit.day}</span>
                    <span>{theme.themeName}</span>
                  </div>

                  <h3 className={`mt-2 ${theme.headingFontClass} text-lg font-semibold text-slate-900`}>
                    {unit.title}
                  </h3>

                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{unit.tagline}</p>

                  <dl className="mt-4 space-y-1.5 border-t border-slate-200/80 pt-3 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span className="font-mono tabular-nums">{unit.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span>{unit.venue}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span>{unit.lecturer}</span>
                    </div>
                  </dl>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectUnit(unit.id)}
                  className={`mt-5 inline-flex min-h-11 sm:min-h-0 w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer ${theme.accentBg} ${theme.accentBgHover}`}
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Study {unit.shortTitle}</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
