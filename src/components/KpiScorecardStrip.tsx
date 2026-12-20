import React from 'react';
import { AlertTriangle, CheckCircle2, Scale, ThumbsUp } from 'lucide-react';
import { CohortKPIs } from '../types';

interface KpiScorecardStripProps {
  kpis: CohortKPIs;
  onClickFlagged?: () => void;
}

export const KpiScorecardStrip: React.FC<KpiScorecardStripProps> = ({
  kpis,
  onClickFlagged,
}) => {
  const hasFlagged = kpis.flaggedCount > 0;

  return (
    <section
      aria-label="Fairness Scorecard"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
    >
      <article className="h-full bg-white border border-[#BDC9C6] rounded p-5 flex flex-col justify-between gap-2">
        <header className="flex items-center justify-between gap-2">
          <h3 className="text-[11px] leading-[16px] tracking-[0.4px] font-semibold uppercase text-[#3E4947]">
            Allocation Rate
          </h3>
          <CheckCircle2 className="w-[18px] h-[18px] text-[#005C55]" aria-hidden="true" />
        </header>
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-mono text-[24px] leading-[30px] tracking-[-0.5px] font-semibold text-[#181C1C] tabular-nums">
            {kpis.allocationRate}%
          </p>
          <p className="text-[13px] leading-[18px] text-[#3E4947] tabular-nums">
            {kpis.placedCount} / {kpis.totalStudents} placed
          </p>
        </div>
      </article>

      <article className="h-full bg-white border border-[#BDC9C6] rounded p-5 flex flex-col justify-between gap-2">
        <header className="flex items-center justify-between gap-2">
          <h3 className="text-[11px] leading-[16px] tracking-[0.4px] font-semibold uppercase text-[#3E4947]">
            Preference Satisfaction
          </h3>
          <ThumbsUp className="w-[18px] h-[18px] text-[#005C55]" aria-hidden="true" />
        </header>
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-mono text-[24px] leading-[30px] tracking-[-0.5px] font-semibold text-[#181C1C] tabular-nums">
            {kpis.preferenceSatisfaction}%
          </p>
          <p className="text-[13px] leading-[18px] text-[#3E4947] tabular-nums">
            {kpis.topTwoCount} in top 2 choices
          </p>
        </div>
      </article>

      <article className="h-full bg-white border border-[#BDC9C6] rounded p-5 flex flex-col justify-between gap-2">
        <header className="flex items-center justify-between gap-2">
          <h3 className="text-[11px] leading-[16px] tracking-[0.4px] font-semibold uppercase text-[#3E4947]">
            Workload Balance
          </h3>
          <Scale className="w-[18px] h-[18px] text-[#005C55]" aria-hidden="true" />
        </header>
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-mono text-[24px] leading-[30px] tracking-[-0.5px] font-semibold text-[#181C1C] tabular-nums">
            {kpis.workloadBalance}%
          </p>
          <p className="text-[13px] leading-[18px] text-[#3E4947] tabular-nums">
            {kpis.overLimitCount} guides over limit
          </p>
        </div>
      </article>

      <article
        onClick={hasFlagged && onClickFlagged ? onClickFlagged : undefined}
        className={`h-full bg-white rounded p-5 flex flex-col justify-between gap-2 border transition-colors duration-100 ${
          hasFlagged
            ? 'border-[#B80938]/40'
            : 'border-[#15803D]/40'
        } ${hasFlagged && onClickFlagged ? 'cursor-pointer hover:bg-[#F1F4F3]' : ''}`}
      >
        <header className="flex items-center justify-between gap-2">
          <h3
            className={`text-[11px] leading-[16px] tracking-[0.4px] font-semibold uppercase ${
              hasFlagged ? 'text-[#B80938]' : 'text-[#15803D]'
            }`}
          >
            Flagged / Weak Matches
          </h3>
          {hasFlagged ? (
            <AlertTriangle className="w-[18px] h-[18px] text-[#B80938]" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-[18px] h-[18px] text-[#15803D]" aria-hidden="true" />
          )}
        </header>
        <div className="flex items-baseline justify-between gap-2">
          <p
            className={`font-mono text-[24px] leading-[30px] tracking-[-0.5px] font-semibold tabular-nums ${
              hasFlagged ? 'text-[#B80938]' : 'text-[#15803D]'
            }`}
          >
            {kpis.flaggedCount}
          </p>
          <p className="text-[13px] leading-[18px] text-[#3E4947]">
            {hasFlagged ? 'Capacity bottlenecks' : 'All bottlenecks resolved'}
          </p>
        </div>
      </article>
    </section>
  );
};
