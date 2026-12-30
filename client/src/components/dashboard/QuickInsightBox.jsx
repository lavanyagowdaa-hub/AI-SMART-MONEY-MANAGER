import { Sparkles, ArrowRight, Lightbulb } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function QuickInsightBox({ aiData }) {
  const navigate = useNavigate();

  const score = aiData?.healthScore?.score ?? 0;
  const grade = aiData?.healthScore?.grade ?? 'Analyzing';
  const topInsight = aiData?.insights?.[0];
  const savingTip = aiData?.savingTip;

  const scoreRingColor =
    score >= 85
      ? 'text-emerald-400'
      : score >= 70
        ? 'text-indigo-400'
        : score >= 50
          ? 'text-amber-400'
          : 'text-rose-400';

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-[#0F172A] via-[#151A36] to-[#1E1B4B] p-6 text-white shadow-card-dark">
      {/* Decorative gradient orbs */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-indigo-500/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-emerald-500/15 blur-3xl" />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold tracking-wide text-indigo-200 ring-1 ring-white/15">
            <Sparkles className="h-3 w-3 text-amber-300" />
            AI Budget Advisor
          </span>
          <h2 className="mt-3 text-lg font-extrabold tracking-tight">Smart Money Snapshot</h2>
        </div>

        {/* Mini score circle */}
        <div className="flex flex-col items-center rounded-2xl bg-white/[0.07] px-3.5 py-2 ring-1 ring-white/10">
          <span className={`text-2xl font-extrabold tabular-nums ${scoreRingColor}`}>{score}</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
            {grade}
          </span>
        </div>
      </div>

      {topInsight ? (
        <div className="relative mt-5 rounded-xl bg-white/[0.07] p-4 ring-1 ring-white/10">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">
            {topInsight.title}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{topInsight.message}</p>
        </div>
      ) : (
        <div className="relative mt-5 rounded-xl bg-white/[0.07] p-4 text-sm text-slate-300">
          Add expenses to unlock real-time AI budget recommendations.
        </div>
      )}

      {savingTip && (
        <div className="relative mt-3 flex items-start gap-2.5 rounded-xl bg-emerald-500/10 p-3.5 ring-1 ring-emerald-400/20">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
          <p className="text-xs leading-relaxed text-emerald-100">
            <span className="font-bold text-emerald-300">Saving Tip:</span> {savingTip.message}
          </p>
        </div>
      )}

      <button
        onClick={() => navigate('/insights')}
        className="relative mt-auto inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-indigo-50 active:scale-[0.98]"
        style={{ marginTop: '1.25rem' }}
      >
        Open Full AI Insights
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
