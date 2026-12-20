import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Search,
  X,
  Zap,
} from 'lucide-react';
import {
  CgpaMatchScatterPlot,
  ChoiceDistributionChart,
  DomainSupplyDemandChart,
} from '../components/AnalyticsPlots';
import { KpiScorecardStrip } from '../components/KpiScorecardStrip';
import {
  AllocationFilter,
  AllocationRecord,
  CohortKPIs,
  DomainDemandSummary,
  FacultyGuide,
} from '../types';

interface AllocationsPageProps {
  allocations: AllocationRecord[];
  faculty: FacultyGuide[];
  kpis: CohortKPIs;
  domainDemand: DomainDemandSummary[];
  activeFilter: AllocationFilter;
  onChangeFilter: (filter: AllocationFilter) => void;
  activeFacultyFilter: string | null;
  onClearFacultyFilter: () => void;
  searchQuery: string;
  onChangeSearchQuery: (q: string) => void;
  onManualOverride: (studentId: number, newGuideName: string) => void;
  onOpenResolver: () => void;
  runNotice: string | null;
  onDismissRunNotice: () => void;
}

const PAGE_SIZE = 25;

export const AllocationsPage: React.FC<AllocationsPageProps> = ({
  allocations,
  faculty,
  kpis,
  domainDemand,
  activeFilter,
  onChangeFilter,
  activeFacultyFilter,
  onClearFacultyFilter,
  searchQuery,
  onChangeSearchQuery,
  onManualOverride,
  onOpenResolver,
  runNotice,
  onDismissRunNotice,
}) => {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const [showPlots, setShowPlots] = useState(true);

  const facultyCounts = useMemo(() => {
    const map = new Map<string, number>();
    faculty.forEach((f) => map.set(f.name, 0));
    allocations.forEach((a) => {
      if (a.status !== 'weak' && a.assignedGuideName) {
        map.set(a.assignedGuideName, (map.get(a.assignedGuideName) ?? 0) + 1);
      }
    });
    return map;
  }, [allocations, faculty]);

  const weakItems = useMemo(
    () => allocations.filter((a) => a.status === 'weak'),
    [allocations]
  );
  const topCount = useMemo(
    () => allocations.filter((a) => a.status === 'top').length,
    [allocations]
  );

  const filteredAllocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allocations.filter((item) => {
      if (activeFilter === 'top' && item.status !== 'top') return false;
      if (activeFilter === 'weak' && item.status !== 'weak') return false;
      if (activeFacultyFilter && !item.guide.includes(activeFacultyFilter)) {
        return false;
      }
      if (q) {
        const hay = `${item.student} ${item.interests} ${item.guide} ${item.reason}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allocations, activeFilter, activeFacultyFilter, searchQuery]);

  // Reset pagination when filters change
  useEffect(() => {
    setPage(1);
  }, [activeFilter, activeFacultyFilter, searchQuery]);

  // Auto-expand when user navigates directly to a single searched student from scatter plot
  useEffect(() => {
    if (searchQuery.trim() && filteredAllocations.length === 1) {
      setExpandedId(filteredAllocations[0].id);
    }
  }, [searchQuery, filteredAllocations]);

  const totalPages = Math.max(1, Math.ceil(filteredAllocations.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const visibleAllocations = useMemo(() => {
    if (showAll) return filteredAllocations;
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAllocations.slice(start, start + PAGE_SIZE);
  }, [filteredAllocations, safePage, showAll]);

  const getScoreBadgeClass = (status: AllocationRecord['status']) => {
    if (status === 'top') return 'bg-[#DCFCE7] text-[#14532D]';
    if (status === 'moderate') return 'bg-[#FEF3C7] text-[#78350F]';
    return 'bg-[#FFDAD6] text-[#93000A]';
  };

  const getStatusLabel = (status: AllocationRecord['status']) => {
    if (status === 'top') return 'Strong';
    if (status === 'moderate') return 'Fair';
    return 'Weak';
  };

  return (
    <div className="flex flex-col gap-5">
      {runNotice && (
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded bg-[#DCFCE7]/70 border border-[#15803D]/40 text-[13px] leading-[18px] text-[#14532D]">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{runNotice}</span>
          </div>
          <button
            type="button"
            onClick={onDismissRunNotice}
            aria-label="Dismiss run notice"
            className="text-[#14532D] hover:opacity-75 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* 4-KPI Fairness Scorecard Strip */}
      <KpiScorecardStrip
        kpis={kpis}
        onClickFlagged={() => onChangeFilter('weak')}
      />

      {/* Interactive Cohort Analytics Plots (Authenticated Dashboard) */}
      <section aria-label="Cohort Analytics Plots" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#005C55]" aria-hidden="true" />
            <h2 className="font-[family-name:var(--font-headline)] text-[16px] leading-[22px] font-semibold text-[#181C1C]">
              Cohort Analytics &amp; Plots
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowPlots((prev) => !prev)}
            aria-expanded={showPlots}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white border border-[#BDC9C6] text-[12px] leading-[16px] font-semibold text-[#181C1C] hover:bg-[#F1F4F3] cursor-pointer"
          >
            {showPlots ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hide Plots</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Show Plots</span>
              </>
            )}
          </button>
        </div>

        {showPlots && (
          <div className="flex flex-col gap-4">
            <ChoiceDistributionChart
              allocations={allocations}
              onFilterTier={(tier) => {
                onClearFacultyFilter();
                onChangeSearchQuery('');
                onChangeFilter(tier);
              }}
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
              <DomainSupplyDemandChart domainDemand={domainDemand} />
              <CgpaMatchScatterPlot
                allocations={allocations}
                onSelectStudent={(studentName) => {
                  onClearFacultyFilter();
                  onChangeFilter('all');
                  onChangeSearchQuery(studentName);
                }}
              />
            </div>
          </div>
        )}
      </section>

      {/* Unmatched / Weak-Match Callout Banner */}
      {weakItems.length > 0 ? (
        <article className="w-full bg-[#FFDADB]/40 border border-[#B80938]/40 rounded p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="w-5 h-5 text-[#B80938] mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                {weakItems.length} student{weakItems.length > 1 ? 's' : ''} flagged for weak match or capacity bottleneck
              </h2>
              <p className="text-[13px] leading-[18px] text-[#3E4947] text-pretty">
                {weakItems
                  .slice(0, 3)
                  .map((w) => `${w.student} (${w.domainGroup})`)
                  .join(', ')}
                {weakItems.length > 3 ? ` and ${weakItems.length - 3} more` : ''}{' '}
                could not be placed with their domain-aligned guides because all seats reached maximum capacity.
              </p>
            </div>
          </div>
          <footer className="shrink-0 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeFilter('weak')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white text-[#B80938] border border-[#B80938]/40 text-[13px] leading-[18px] font-semibold hover:bg-[#F1F4F3] transition-colors duration-100 whitespace-nowrap cursor-pointer"
            >
              <span>Filter Flagged ({weakItems.length})</span>
            </button>
            <button
              type="button"
              onClick={onOpenResolver}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#B80938] text-white text-[13px] leading-[18px] font-semibold hover:opacity-90 transition-opacity duration-100 whitespace-nowrap cursor-pointer"
            >
              <Zap className="w-4 h-4" aria-hidden="true" />
              <span>Resolve Bottlenecks</span>
            </button>
          </footer>
        </article>
      ) : (
        <article className="w-full bg-[#DCFCE7]/50 border border-[#15803D]/40 rounded p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="w-5 h-5 text-[#15803D] mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                All {kpis.totalStudents} students placed with zero capacity bottlenecks
              </h2>
              <p className="text-[13px] leading-[18px] text-[#3E4947]">
                Allocation rate is 100.0%. You can inspect or reset temporary capacity overrides in the bottleneck resolver.
              </p>
            </div>
          </div>
          <footer className="shrink-0">
            <button
              type="button"
              onClick={onOpenResolver}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white text-[#15803D] border border-[#15803D]/40 text-[13px] leading-[18px] font-semibold hover:bg-[#F1F4F3] transition-colors duration-100 whitespace-nowrap cursor-pointer"
            >
              <span>Capacity Simulation</span>
            </button>
          </footer>
        </article>
      )}

      {/* Full-Width Allocation Results Table */}
      <section aria-label="Allocation Results" className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter allocations"
          >
            <button
              type="button"
              aria-pressed={activeFilter === 'all'}
              onClick={() => onChangeFilter('all')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-[13px] leading-[18px] font-semibold transition-colors duration-100 whitespace-nowrap cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-[#005C55] text-white border-[#005C55]'
                  : 'bg-white text-[#3E4947] border-[#BDC9C6] hover:bg-[#F1F4F3]'
              }`}
            >
              <span>All Students ({allocations.length})</span>
            </button>

            <button
              type="button"
              aria-pressed={activeFilter === 'top'}
              onClick={() => onChangeFilter('top')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-[13px] leading-[18px] font-semibold transition-colors duration-100 whitespace-nowrap cursor-pointer ${
                activeFilter === 'top'
                  ? 'bg-[#005C55] text-white border-[#005C55]'
                  : 'bg-white text-[#3E4947] border-[#BDC9C6] hover:bg-[#F1F4F3]'
              }`}
            >
              <span>Top Choice ({topCount})</span>
            </button>

            <button
              type="button"
              aria-pressed={activeFilter === 'weak'}
              onClick={() => onChangeFilter('weak')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-[13px] leading-[18px] font-semibold transition-colors duration-100 whitespace-nowrap cursor-pointer ${
                activeFilter === 'weak'
                  ? 'bg-[#B80938] text-white border-[#B80938]'
                  : 'bg-[#FFDADB]/40 text-[#67001B] border-[#B80938]/40 hover:bg-[#FFDADB]/70'
              }`}
            >
              <AlertCircle
                className={`w-4 h-4 ${
                  activeFilter === 'weak' ? 'text-white' : 'text-[#B80938]'
                }`}
                aria-hidden="true"
              />
              <span>Weak / Unmatched ({weakItems.length})</span>
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="w-[18px] h-[18px] text-[#6E7977] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onChangeSearchQuery(e.target.value)}
              placeholder="Search student, topic, or guide..."
              className="w-full pl-9 pr-3 py-1.5 rounded bg-white border border-[#BDC9C6] text-[13px] leading-[18px] text-[#181C1C] placeholder:text-[#6E7977] focus:outline-none focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]"
            />
          </div>
        </div>

        {activeFacultyFilter && (
          <div className="flex items-center justify-between px-3 py-2 rounded bg-[#D9E5E2]/60 border border-[#BDC9C6]">
            <span className="text-[13px] leading-[18px] text-[#181C1C]">
              Filtering by guide: <strong className="font-semibold">{activeFacultyFilter}</strong>
            </span>
            <button
              type="button"
              onClick={onClearFacultyFilter}
              className="text-[13px] leading-[18px] font-semibold text-[#005C55] hover:underline cursor-pointer"
            >
              Clear filter
            </button>
          </div>
        )}

        <div className="bg-white border border-[#BDC9C6] rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#F1F4F3] border-b border-[#BDC9C6]">
                <tr>
                  <th
                    scope="col"
                    className="px-4 py-3 text-[11px] leading-[16px] tracking-[0.4px] font-semibold uppercase text-[#3E4947] min-w-[210px]"
                  >
                    Student
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-[11px] leading-[16px] tracking-[0.4px] font-semibold uppercase text-[#3E4947] min-w-[210px]"
                  >
                    Assigned Guide
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-[11px] leading-[16px] tracking-[0.4px] font-semibold uppercase text-[#3E4947]"
                  >
                    Match
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-[11px] leading-[16px] tracking-[0.4px] font-semibold uppercase text-[#3E4947]"
                  >
                    AI Reason
                  </th>
                  <th scope="col" className="px-3 py-3 w-10">
                    <span className="sr-only">Inspect</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#BDC9C6]">
                {visibleAllocations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-10 text-center text-[14px] leading-[20px] text-[#3E4947]"
                    >
                      No student allocations match the current filter.
                    </td>
                  </tr>
                ) : (
                  visibleAllocations.map((item) => {
                    const isExpanded = expandedId === item.id;
                    return (
                      <React.Fragment key={item.id}>
                        <tr
                          onClick={() =>
                            setExpandedId(isExpanded ? null : item.id)
                          }
                          className="hover:bg-[#F1F4F3] transition-colors duration-100 cursor-pointer"
                        >
                          <td className="px-4 py-3 align-top">
                            <div className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                              {item.student}
                            </div>
                            <div className="text-[13px] leading-[18px] text-[#3E4947] tabular-nums">
                              CGPA {item.cgpa} · {item.interests}
                            </div>
                          </td>
                          <td className="px-4 py-3 align-top">
                            <div
                              className={`text-[14px] leading-[20px] ${
                                item.status === 'weak'
                                  ? 'text-[#B80938] font-medium'
                                  : 'text-[#181C1C]'
                              }`}
                            >
                              {item.guide}
                            </div>
                            <div className="font-mono text-[12px] leading-[16px] font-medium text-[#3E4947] tabular-nums">
                              {item.choiceRank} · {item.guideSlots}
                            </div>
                          </td>
                          <td className="px-4 py-3 align-top whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm font-mono text-[12px] leading-[16px] font-medium tabular-nums ${getScoreBadgeClass(
                                item.status
                              )}`}
                            >
                              <span>{item.score}%</span>
                              <span className="font-sans text-[11px] font-semibold">
                                {getStatusLabel(item.status)}
                              </span>
                            </span>
                          </td>
                          <td className="px-4 py-3 align-top">
                            <span className="text-[13px] leading-[18px] text-[#3E4947] text-pretty">
                              {item.reason}
                            </span>
                          </td>
                          <td className="px-3 py-3 align-top text-right">
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              aria-label={`Inspect match details for ${item.student}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedId(isExpanded ? null : item.id);
                              }}
                              className="inline-flex items-center justify-center w-8 h-8 rounded bg-white text-[#3E4947] border border-[#BDC9C6] hover:bg-[#F1F4F3] hover:text-[#181C1C] transition-colors duration-100 cursor-pointer"
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-[18px] h-[18px]" aria-hidden="true" />
                              ) : (
                                <ChevronDown className="w-[18px] h-[18px]" aria-hidden="true" />
                              )}
                            </button>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr className="bg-[#F1F4F3]/75">
                            <td colSpan={5} className="px-4 py-4">
                              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 rounded border border-[#BDC9C6] bg-white p-4">
                                <div className="md:col-span-4">
                                  <div className="text-[11px] leading-[16px] font-semibold uppercase text-[#3E4947]">
                                    Score Breakdown
                                  </div>
                                  <div className="font-mono text-[12px] leading-[18px] text-[#181C1C] mt-1 tabular-nums">
                                    Interest {item.breakdown.interest}% · Pref{' '}
                                    {item.breakdown.preference}% · Balance{' '}
                                    {item.breakdown.balance}%
                                  </div>
                                </div>
                                <div className="md:col-span-5">
                                  <div className="text-[11px] leading-[16px] font-semibold uppercase text-[#3E4947]">
                                    Choice Audit Trail
                                  </div>
                                  <div className="text-[13px] leading-[18px] text-[#181C1C] mt-1">
                                    {item.breakdown.choices.map((c, idx) => (
                                      <span key={`${c}-${idx}`}>
                                        {idx > 0 && ' · '}
                                        {idx + 1}. {c}{' '}
                                        {item.assignedGuideName === c
                                          ? '(Assigned)'
                                          : idx === 0 && item.status !== 'top'
                                          ? '(Full)'
                                          : ''}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                                <div className="md:col-span-3">
                                  <label
                                    htmlFor={`override-${item.id}`}
                                    className="block text-[11px] leading-[16px] font-semibold uppercase text-[#3E4947] mb-1"
                                  >
                                    Manual Override
                                  </label>
                                  <select
                                    id={`override-${item.id}`}
                                    value={item.assignedGuideName ?? ''}
                                    onClick={(e) => e.stopPropagation()}
                                    onChange={(e) => {
                                      if (!e.target.value) return;
                                      onManualOverride(item.id, e.target.value);
                                    }}
                                    className="w-full rounded bg-white border border-[#BDC9C6] text-[13px] leading-[18px] text-[#181C1C] px-2.5 py-1.5 focus:outline-none focus:border-[#005C55]"
                                  >
                                    <option value="">Keep AI Match</option>
                                    {faculty.map((f) => {
                                      const used = facultyCounts.get(f.name) ?? 0;
                                      return (
                                        <option key={f.id} value={f.name}>
                                          {f.name} ({used}/{f.maxCapacity})
                                        </option>
                                      );
                                    })}
                                  </select>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {filteredAllocations.length > PAGE_SIZE && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#F1F4F3] border-t border-[#BDC9C6] text-[13px] leading-[18px]">
              <span className="font-mono text-[12px] text-[#3E4947] tabular-nums">
                {showAll
                  ? `Showing all ${filteredAllocations.length} students`
                  : `Showing ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(
                      safePage * PAGE_SIZE,
                      filteredAllocations.length
                    )} of ${filteredAllocations.length} students`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="px-2.5 py-1 rounded bg-white border border-[#BDC9C6] text-[#181C1C] font-semibold text-[12px] hover:bg-[#EBEFED] cursor-pointer"
                >
                  {showAll ? 'Paginate (25/page)' : `Show All (${filteredAllocations.length})`}
                </button>
                {!showAll && (
                  <>
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      aria-label="Previous page"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-[#BDC9C6] text-[#181C1C] font-semibold text-[12px] hover:bg-[#EBEFED] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      Prev
                    </button>
                    <span className="font-mono text-[12px] text-[#3E4947] tabular-nums px-1">
                      {safePage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      aria-label="Next page"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-[#BDC9C6] text-[#181C1C] font-semibold text-[12px] hover:bg-[#EBEFED] disabled:opacity-40 cursor-pointer"
                    >
                      Next
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
