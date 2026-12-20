import React, { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import { WeightProjectionChart } from '../components/AnalyticsPlots';
import {
  AllocationRecord,
  FacultyGuide,
  FairnessWeights,
  StudentProfile,
} from '../types';
import {
  computeKPIs,
  normalizeWeights,
  runWeightedAllocation,
} from '../utils/allocator';

interface FairnessWeightsPageProps {
  weights: FairnessWeights;
  students: StudentProfile[];
  faculty: FacultyGuide[];
  currentAllocations: AllocationRecord[];
  onChangeWeights: (weights: FairnessWeights) => void;
  onResetWeights: () => void;
  onApplyAndView: () => void;
  lastRunLabel: string;
}

export const FairnessWeightsPage: React.FC<FairnessWeightsPageProps> = ({
  weights,
  students,
  faculty,
  currentAllocations,
  onChangeWeights,
  onResetWeights,
  onApplyAndView,
  lastRunLabel,
}) => {
  const { pInt, pPref, pBal } = normalizeWeights(weights);

  const baseline = useMemo(() => {
    const curKpis = computeKPIs(currentAllocations, faculty);
    const placed = currentAllocations.filter((a) => a.status !== 'weak');
    const avgDomainFit =
      placed.reduce((sum, a) => sum + a.breakdown.interest, 0) /
      Math.max(1, placed.length);
    return {
      domainFit: Number(avgDomainFit.toFixed(1)),
      topTwoRate: Number(curKpis.preferenceSatisfaction),
      loadBalance: Number(curKpis.workloadBalance),
    };
  }, [currentAllocations, faculty]);

  // Live simulation preview using actual optimizer on the 140-student, 22-guide cohort
  const projected = useMemo(() => {
    const sim = runWeightedAllocation(students, faculty, weights, currentAllocations);
    const simKpis = computeKPIs(sim.allocations, faculty);
    const placed = sim.allocations.filter((a) => a.status !== 'weak');
    const avgDomainFit =
      placed.reduce((sum, a) => sum + a.breakdown.interest, 0) /
      Math.max(1, placed.length);

    return {
      domainFit: Number(avgDomainFit.toFixed(1)),
      topTwoRate: Number(simKpis.preferenceSatisfaction),
      loadBalance: Number(simKpis.workloadBalance),
      changedCount: sim.changedCount,
    };
  }, [students, faculty, weights, currentAllocations]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#BDC9C6] pb-4">
        <div>
          <h1 className="font-[family-name:var(--font-headline)] text-[24px] leading-[30px] tracking-[-0.25px] font-bold text-[#181C1C]">
            Fairness &amp; Matching Weights
          </h1>
          <p className="text-[14px] leading-[20px] text-[#3E4947]">
            Adjust how the allocation engine balances domain expertise, student choice rank, and faculty load across all {students.length} students.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-[12px] leading-[16px] font-medium text-[#3E4947] tabular-nums">
            Last run: {lastRunLabel}
          </span>
          <button
            type="button"
            onClick={onResetWeights}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-white text-[#181C1C] border border-[#BDC9C6] hover:bg-[#F1F4F3] text-[13px] leading-[18px] font-semibold transition-colors duration-100 whitespace-nowrap cursor-pointer"
          >
            Reset Weights
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <section className="bg-white border border-[#BDC9C6] rounded p-6 flex flex-col gap-5">
            <label className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                  Interest Overlap
                </span>
                <span className="font-mono text-[12px] leading-[16px] font-medium text-[#005C55] tabular-nums">
                  {pInt}%
                </span>
              </div>
              <p className="text-[13px] leading-[18px] text-[#3E4947]">
                Prioritizes semantic similarity between student project topics and faculty research areas.
              </p>
              <input
                type="range"
                min={10}
                max={80}
                value={weights.interest}
                onChange={(e) =>
                  onChangeWeights({ ...weights, interest: Number(e.target.value) })
                }
                className="w-full h-2 bg-[#E5E9E7] rounded-sm cursor-pointer"
              />
            </label>

            <label className="flex flex-col gap-2 pt-4 border-t border-[#BDC9C6]">
              <div className="flex items-center justify-between">
                <span className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                  Student Preference Rank
                </span>
                <span className="font-mono text-[12px] leading-[16px] font-medium text-[#005C55] tabular-nums">
                  {pPref}%
                </span>
              </div>
              <p className="text-[13px] leading-[18px] text-[#3E4947]">
                Rewards placing students with their 1st, 2nd, or 3rd ranked faculty guide choices.
              </p>
              <input
                type="range"
                min={10}
                max={80}
                value={weights.preference}
                onChange={(e) =>
                  onChangeWeights({ ...weights, preference: Number(e.target.value) })
                }
                className="w-full h-2 bg-[#E5E9E7] rounded-sm cursor-pointer"
              />
            </label>

            <label className="flex flex-col gap-2 pt-4 border-t border-[#BDC9C6]">
              <div className="flex items-center justify-between">
                <span className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                  Faculty Workload Balance
                </span>
                <span className="font-mono text-[12px] leading-[16px] font-medium text-[#005C55] tabular-nums">
                  {pBal}%
                </span>
              </div>
              <p className="text-[13px] leading-[18px] text-[#3E4947]">
                Distributes students evenly across available faculty slots so no guide is overloaded.
              </p>
              <input
                type="range"
                min={10}
                max={80}
                value={weights.balance}
                onChange={(e) =>
                  onChangeWeights({ ...weights, balance: Number(e.target.value) })
                }
                className="w-full h-2 bg-[#E5E9E7] rounded-sm cursor-pointer"
              />
            </label>
          </section>

          <WeightProjectionChart
            baseDomainFit={baseline.domainFit}
            basePrefSat={baseline.topTwoRate}
            baseBalance={baseline.loadBalance}
            projDomainFit={projected.domainFit}
            projPrefSat={projected.topTwoRate}
            projBalance={projected.loadBalance}
          />
        </div>

        <aside className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-white border border-[#BDC9C6] rounded p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-[family-name:var(--font-headline)] text-[18px] leading-[24px] font-semibold text-[#181C1C]">
                Simulated Impact Preview
              </h2>
              <span className="px-2 py-0.5 rounded-sm bg-[#DCFCE7] text-[#14532D] font-mono text-[12px] leading-[16px] font-medium tabular-nums">
                {projected.changedCount > 0
                  ? `${projected.changedCount} shifts`
                  : 'Live Preview'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="p-3 rounded bg-[#F1F4F3] border border-[#BDC9C6]">
                <div className="text-[11px] leading-[16px] font-semibold uppercase text-[#3E4947]">
                  Domain Fit
                </div>
                <div className="font-mono text-[22px] leading-[28px] font-semibold text-[#005C55] tabular-nums mt-1">
                  {projected.domainFit.toFixed(1)}%
                </div>
              </div>
              <div className="p-3 rounded bg-[#F1F4F3] border border-[#BDC9C6]">
                <div className="text-[11px] leading-[16px] font-semibold uppercase text-[#3E4947]">
                  Top-2 Choice
                </div>
                <div className="font-mono text-[22px] leading-[28px] font-semibold text-[#005C55] tabular-nums mt-1">
                  {projected.topTwoRate.toFixed(1)}%
                </div>
              </div>
              <div className="p-3 rounded bg-[#F1F4F3] border border-[#BDC9C6]">
                <div className="text-[11px] leading-[16px] font-semibold uppercase text-[#3E4947]">
                  Load Balance
                </div>
                <div className="font-mono text-[22px] leading-[28px] font-semibold text-[#005C55] tabular-nums mt-1">
                  {projected.loadBalance.toFixed(1)}%
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onApplyAndView}
              className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-[#005C55] text-white text-[13px] leading-[18px] font-semibold hover:bg-[#0F766E] transition-colors duration-100 cursor-pointer"
            >
              <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Apply &amp; Run Allocation</span>
            </button>
          </div>

          <div className="bg-white border border-[#BDC9C6] rounded p-6 flex flex-col gap-3">
            <h2 className="font-[family-name:var(--font-headline)] text-[18px] leading-[24px] font-semibold text-[#181C1C]">
              How Fairness is Measured
            </h2>
            <p className="text-[13px] leading-[18px] text-[#3E4947] text-pretty">
              The optimizer runs a CGPA-prioritized assignment followed by a 2-opt swap pass subject to strict per-guide capacity caps. Every assignment generates a plain-English reason and flags capacity bottlenecks.
            </p>
            <ul className="flex flex-col gap-2 pt-2 border-t border-[#BDC9C6] text-[13px] leading-[18px] text-[#181C1C]">
              <li>1. Hard constraint: Guide assigned count never exceeds max capacity.</li>
              <li>2. Tie-breaker: Higher academic standing (CGPA) resolves contested 1st-choice slots.</li>
              <li>3. Explainability: Every row logs interest, preference, and balance sub-scores.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};
