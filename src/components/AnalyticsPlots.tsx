import React, { useMemo, useState } from 'react';
import { AllocationRecord, DomainDemandSummary, FacultyGuide } from '../types';

/* -------------------------------------------------------------------------- */
/* 1. Domain Supply vs. Demand Grouped Bar Plot                               */
/* -------------------------------------------------------------------------- */

interface DomainSupplyDemandChartProps {
  domainDemand: DomainDemandSummary[];
}

export const DomainSupplyDemandChart: React.FC<DomainSupplyDemandChartProps> = ({
  domainDemand,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxValue = Math.max(
    10,
    ...domainDemand.map((d) => Math.max(d.requested, d.slots))
  );
  const ceilMax = Math.ceil(maxValue / 5) * 5;

  const shortLabel = (domain: string) => {
    switch (domain) {
      case 'NLP & LLMs':
        return 'NLP & LLMs';
      case 'Computer Vision & Edge AI':
        return 'Vision & Edge';
      case 'Distributed & Cloud Systems':
        return 'Dist. & Cloud';
      case 'Biomedical & Graph ML':
        return 'Bio & Graph';
      case 'Data & Analytics':
        return 'Data & BI';
      case 'Quantum Computing':
        return 'Quantum';
      case 'Embedded Systems & RTOS':
        return 'Embedded';
      default:
        return domain;
    }
  };

  const chartW = 640;
  const chartH = 265;
  const padL = 38;
  const padR = 14;
  const padT = 18;
  const padB = 46;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const groupW = innerW / Math.max(1, domainDemand.length);
  const ticks = Array.from({ length: Math.floor(ceilMax / 5) + 1 }, (_, i) => i * 5);

  return (
    <div className="bg-white border border-[#BDC9C6] rounded p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#BDC9C6] pb-3">
        <div>
          <h3 className="font-[family-name:var(--font-headline)] text-[17px] leading-[22px] font-semibold text-[#181C1C]">
            Domain Demand vs. Advisor Capacity
          </h3>
          <p className="text-[13px] leading-[18px] text-[#3E4947]">
            Student project requests compared against available faculty slots
          </p>
        </div>
        <div className="flex items-center gap-4 text-[12px] leading-[16px] font-medium text-[#3E4947] shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#005C55] inline-block" aria-hidden="true" />
            Demand (Balanced)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#B80938] inline-block" aria-hidden="true" />
            Demand (Oversubscribed)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#BDC9C6] inline-block" aria-hidden="true" />
            Capacity
          </span>
        </div>
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${chartW} ${chartH}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Grouped bar chart comparing student requests and available faculty slots by domain"
        >
          {/* Horizontal gridlines */}
          {ticks.map((t) => {
            const y = padT + innerH - (t / ceilMax) * innerH;
            return (
              <g key={t}>
                <line
                  x1={padL}
                  x2={chartW - padR}
                  y1={y}
                  y2={y}
                  stroke="#EBEFED"
                  strokeWidth={1}
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#6E7977] text-[11px] font-mono tabular-nums"
                >
                  {t}
                </text>
              </g>
            );
          })}

          {/* Grouped bars */}
          {domainDemand.map((d, idx) => {
            const cx = padL + idx * groupW + groupW / 2;
            const barW = Math.min(20, groupW * 0.3);
            const gap = 4;

            const reqH = (d.requested / ceilMax) * innerH;
            const slotH = (d.slots / ceilMax) * innerH;
            const reqY = padT + innerH - reqH;
            const slotY = padT + innerH - slotH;

            const isHovered = hoveredIdx === idx;
            const reqColor = d.isOversubscribed ? '#B80938' : '#005C55';

            return (
              <g
                key={d.domain}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <rect
                    x={cx - groupW * 0.44}
                    y={padT}
                    width={groupW * 0.88}
                    height={innerH}
                    rx={4}
                    fill="#F1F4F3"
                  />
                )}
                {/* Student Demand Bar */}
                <rect
                  x={cx - barW - gap / 2}
                  y={reqY}
                  width={barW}
                  height={reqH}
                  rx={2}
                  fill={reqColor}
                />
                <text
                  x={cx - barW / 2 - gap / 2}
                  y={reqY - 5}
                  textAnchor="middle"
                  className="fill-[#181C1C] text-[10px] font-mono font-semibold tabular-nums"
                >
                  {d.requested}
                </text>

                {/* Faculty Slots Bar */}
                <rect
                  x={cx + gap / 2}
                  y={slotY}
                  width={barW}
                  height={slotH}
                  rx={2}
                  fill="#BDC9C6"
                />
                <text
                  x={cx + barW / 2 + gap / 2}
                  y={slotY - 5}
                  textAnchor="middle"
                  className="fill-[#3E4947] text-[10px] font-mono font-medium tabular-nums"
                >
                  {d.slots}
                </text>

                {/* X-axis label */}
                <text
                  x={cx}
                  y={padT + innerH + 18}
                  textAnchor="middle"
                  className="fill-[#3E4947] text-[11px] font-medium"
                >
                  {shortLabel(d.domain)}
                </text>
                <text
                  x={cx}
                  y={padT + innerH + 33}
                  textAnchor="middle"
                  className={`text-[10px] font-mono tabular-nums ${
                    d.isOversubscribed ? 'fill-[#B80938]' : 'fill-[#6E7977]'
                  }`}
                >
                  {d.isOversubscribed
                    ? `${d.unplacedCount} unplaced`
                    : `${Math.max(0, d.slots - d.requested)} spare`}
                </text>
              </g>
            );
          })}
        </svg>

        {hoveredIdx !== null && domainDemand[hoveredIdx] && (
          <div className="mt-2 px-3 py-2 rounded bg-[#F1F4F3] border border-[#BDC9C6] flex flex-wrap items-center justify-between gap-2 text-[12px] leading-[16px]">
            <span className="font-semibold text-[#181C1C]">
              {domainDemand[hoveredIdx].domain}
            </span>
            <span className="font-mono tabular-nums text-[#3E4947]">
              Requests: {domainDemand[hoveredIdx].requested} · Slots:{' '}
              {domainDemand[hoveredIdx].slots} · Guides:{' '}
              {domainDemand[hoveredIdx].guideCount}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. CGPA vs. Match Score Scatter Plot                                       */
/* -------------------------------------------------------------------------- */

interface CgpaMatchScatterPlotProps {
  allocations: AllocationRecord[];
  onSelectStudent?: (studentName: string) => void;
}

export const CgpaMatchScatterPlot: React.FC<CgpaMatchScatterPlotProps> = ({
  allocations,
  onSelectStudent,
}) => {
  const [hovered, setHovered] = useState<AllocationRecord | null>(null);

  const chartW = 600;
  const chartH = 260;
  const padL = 44;
  const padR = 18;
  const padT = 18;
  const padB = 40;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const minCgpa = 7.2;
  const maxCgpa = 9.5;
  const minScore = 20;
  const maxScore = 100;

  const xPos = (cgpa: number) =>
    padL + ((cgpa - minCgpa) / (maxCgpa - minCgpa)) * innerW;
  const yPos = (score: number) =>
    padT + innerH - ((score - minScore) / (maxScore - minScore)) * innerH;

  const yTicks = [20, 40, 60, 80, 100];
  const xTicks = [7.5, 8.0, 8.5, 9.0, 9.5];

  return (
    <div className="bg-white border border-[#BDC9C6] rounded p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#BDC9C6] pb-3">
        <div>
          <h3 className="font-[family-name:var(--font-headline)] text-[17px] leading-[22px] font-semibold text-[#181C1C]">
            CGPA vs. Match Quality Scatter
          </h3>
          <p className="text-[13px] leading-[18px] text-[#3E4947]">
            Every student plotted by academic standing and composite match score
          </p>
        </div>
        <div className="flex items-center gap-3 text-[12px] leading-[16px] font-medium text-[#3E4947] shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#005C55] inline-block" aria-hidden="true" />
            Strong
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rotate-45 bg-[#B45309] inline-block" aria-hidden="true" />
            Fair
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-[#B80938] inline-block" aria-hidden="true" />
            Weak
          </span>
        </div>
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${chartW} ${chartH}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Scatter plot of student CGPA versus allocation match score"
        >
          {/* Y gridlines */}
          {yTicks.map((t) => {
            const y = yPos(t);
            return (
              <g key={t}>
                <line
                  x1={padL}
                  x2={chartW - padR}
                  y1={y}
                  y2={y}
                  stroke="#EBEFED"
                  strokeWidth={1}
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#6E7977] text-[11px] font-mono tabular-nums"
                >
                  {t}%
                </text>
              </g>
            );
          })}

          {/* X gridlines & labels */}
          {xTicks.map((t) => {
            const x = xPos(t);
            return (
              <g key={t}>
                <line
                  x1={x}
                  x2={x}
                  y1={padT}
                  y2={padT + innerH}
                  stroke="#EBEFED"
                  strokeWidth={1}
                />
                <text
                  x={x}
                  y={padT + innerH + 18}
                  textAnchor="middle"
                  className="fill-[#6E7977] text-[11px] font-mono tabular-nums"
                >
                  {t.toFixed(1)}
                </text>
              </g>
            );
          })}

          <text
            x={padL + innerW / 2}
            y={chartH - 4}
            textAnchor="middle"
            className="fill-[#3E4947] text-[11px] font-semibold"
          >
            Student CGPA (Tie-Breaker Axis)
          </text>

          {/* Threshold reference line at 70% */}
          <line
            x1={padL}
            x2={chartW - padR}
            y1={yPos(70)}
            y2={yPos(70)}
            stroke="#B80938"
            strokeOpacity={0.35}
            strokeDasharray="4 4"
            strokeWidth={1}
          />

          {/* Data Points */}
          {allocations.map((item) => {
            const cgpa = parseFloat(item.cgpa);
            const cx = xPos(cgpa);
            const cy = yPos(item.score);
            const isHovered = hovered?.id === item.id;
            const fill =
              item.status === 'top'
                ? '#005C55'
                : item.status === 'moderate'
                ? '#B45309'
                : '#B80938';

            return (
              <g
                key={item.id}
                onMouseEnter={() => setHovered(item)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSelectStudent && onSelectStudent(item.student)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={10}
                    fill={fill}
                    fillOpacity={0.18}
                  />
                )}
                {item.status === 'weak' ? (
                  <rect
                    x={cx - 4.5}
                    y={cy - 4.5}
                    width={9}
                    height={9}
                    rx={1}
                    fill={fill}
                    stroke="#FFFFFF"
                    strokeWidth={1.5}
                  />
                ) : item.status === 'moderate' ? (
                  <polygon
                    points={`${cx},${cy - 5.5} ${cx + 5.5},${cy} ${cx},${cy + 5.5} ${cx - 5.5},${cy}`}
                    fill={fill}
                    stroke="#FFFFFF"
                    strokeWidth={1.2}
                  />
                ) : (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 6 : 4.5}
                    fill={fill}
                    fillOpacity={0.88}
                    stroke="#FFFFFF"
                    strokeWidth={1.2}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {hovered ? (
          <div className="mt-2 px-3 py-2 rounded bg-[#F1F4F3] border border-[#BDC9C6] flex flex-wrap items-center justify-between gap-2 text-[12px] leading-[16px]">
            <span className="font-semibold text-[#181C1C]">
              {hovered.student} · <span className="font-normal text-[#3E4947]">{hovered.interests}</span>
            </span>
            <span className="font-mono tabular-nums text-[#3E4947]">
              CGPA {hovered.cgpa} · Score {hovered.score}% · {hovered.choiceRank}
            </span>
          </div>
        ) : (
          <div className="mt-2 px-3 py-2 rounded bg-[#F1F4F3]/50 border border-[#BDC9C6]/60 text-[12px] leading-[16px] text-[#3E4947]">
            Hover any point to inspect student match metrics, or click to view in Allocations.
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Choice Rank Distribution Summary Plot                                   */
/* -------------------------------------------------------------------------- */

interface ChoiceDistributionChartProps {
  allocations: AllocationRecord[];
  onFilterTier?: (tier: 'all' | 'top' | 'weak') => void;
}

export const ChoiceDistributionChart: React.FC<ChoiceDistributionChartProps> = ({
  allocations,
  onFilterTier,
}) => {
  const stats = useMemo(() => {
    const total = Math.max(1, allocations.length);
    const first = allocations.filter(
      (a) => a.status !== 'weak' && a.choiceRank.startsWith('1st')
    ).length;
    const second = allocations.filter(
      (a) => a.status !== 'weak' && a.choiceRank.startsWith('2nd')
    ).length;
    const thirdOrOverride = allocations.filter(
      (a) =>
        a.status !== 'weak' &&
        !a.choiceRank.startsWith('1st') &&
        !a.choiceRank.startsWith('2nd')
    ).length;
    const weak = allocations.filter((a) => a.status === 'weak').length;

    const avgScore = Math.round(
      allocations.reduce((sum, a) => sum + a.score, 0) / total
    );

    return {
      total: allocations.length,
      avgScore,
      segments: [
        {
          label: '1st Choice',
          count: first,
          pct: Math.round((first / total) * 100),
          color: '#005C55',
          filter: 'top' as const,
        },
        {
          label: '2nd Choice',
          count: second,
          pct: Math.round((second / total) * 100),
          color: '#0F766E',
          filter: 'top' as const,
        },
        {
          label: '3rd / Override',
          count: thirdOrOverride,
          pct: Math.round((thirdOrOverride / total) * 100),
          color: '#B45309',
          filter: 'all' as const,
        },
        {
          label: 'Bottleneck',
          count: weak,
          pct: Math.round((weak / total) * 100),
          color: '#B80938',
          filter: 'weak' as const,
        },
      ],
    };
  }, [allocations]);

  return (
    <div className="bg-white border border-[#BDC9C6] rounded p-5 flex flex-col justify-between gap-4 h-full">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-headline)] text-[17px] leading-[22px] font-semibold text-[#181C1C]">
            Choice Rank Distribution
          </h2>
          <p className="text-[13px] leading-[18px] text-[#3E4947]">
            Live breakdown across all {stats.total} student placements
          </p>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[11px] leading-[16px] font-semibold uppercase text-[#3E4947]">
            Avg Match
          </div>
          <div className="font-mono text-[22px] leading-[26px] font-semibold text-[#005C55] tabular-nums">
            {stats.avgScore}%
          </div>
        </div>
      </div>

      {/* Stacked Segmented Bar */}
      <div className="flex flex-col gap-2">
        <div
          className="w-full h-5 rounded-sm overflow-hidden flex bg-[#E5E9E7]"
          role="img"
          aria-label="Stacked bar chart of student choice placement distribution"
        >
          {stats.segments.map((seg) =>
            seg.count > 0 ? (
              <div
                key={seg.label}
                style={{
                  width: `${(seg.count / Math.max(1, stats.total)) * 100}%`,
                  backgroundColor: seg.color,
                }}
                className="h-full transition-all duration-200 border-r border-white/40 last:border-r-0"
                title={`${seg.label}: ${seg.count} students (${seg.pct}%)`}
              />
            ) : null
          )}
        </div>
      </div>

      {/* Tabular Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
        {stats.segments.map((seg) => (
          <button
            key={seg.label}
            type="button"
            onClick={() => onFilterTier && onFilterTier(seg.filter)}
            className="text-left p-2.5 rounded bg-[#F1F4F3] border border-[#BDC9C6] hover:bg-[#EBEFED] transition-colors duration-100 cursor-pointer"
          >
            <div className="flex items-center gap-1.5 text-[11px] leading-[16px] font-semibold uppercase text-[#3E4947]">
              <span
                className="w-2 h-2 rounded-xs shrink-0"
                style={{ backgroundColor: seg.color }}
                aria-hidden="true"
              />
              <span className="truncate">{seg.label}</span>
            </div>
            <div className="flex items-baseline justify-between gap-1 mt-1">
              <span className="font-mono text-[18px] leading-[22px] font-semibold text-[#181C1C] tabular-nums">
                {seg.count}
              </span>
              <span className="font-mono text-[11px] text-[#3E4947] tabular-nums">
                {seg.pct}%
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Faculty Utilization Bar Plot (Faculty Workload Page)                    */
/* -------------------------------------------------------------------------- */

interface FacultyUtilizationChartProps {
  faculty: FacultyGuide[];
  allocations: AllocationRecord[];
  onSelectFaculty: (guideName: string) => void;
}

export const FacultyUtilizationChart: React.FC<FacultyUtilizationChartProps> = ({
  faculty,
  allocations,
  onSelectFaculty,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const data = useMemo(() => {
    const counts = new Map<string, number>();
    faculty.forEach((f) => counts.set(f.name, 0));
    allocations.forEach((a) => {
      if (a.status !== 'weak' && a.assignedGuideName) {
        counts.set(a.assignedGuideName, (counts.get(a.assignedGuideName) ?? 0) + 1);
      }
    });
    return faculty.map((f) => {
      const clean = f.name.replace(/^(Dr\.|Prof\.)\s+/, '');
      const parts = clean.split(' ');
      const shortName =
        parts.length >= 2
          ? `${parts[0][0]}. ${parts[parts.length - 1]}`
          : clean;
      return {
        ...f,
        assigned: counts.get(f.name) ?? 0,
        shortName,
      };
    });
  }, [faculty, allocations]);

  const maxSlots = Math.max(8, ...data.map((d) => Math.max(d.assigned, d.maxCapacity)));
  const chartW = 980;
  const chartH = 250;
  const padL = 34;
  const padR = 16;
  const padT = 18;
  const padB = 72;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const colW = innerW / Math.max(1, data.length);
  const slotTicks = Array.from(
    { length: Math.floor(maxSlots / 2) + 1 },
    (_, i) => i * 2
  );

  return (
    <div className="bg-white border border-[#BDC9C6] rounded p-5 flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#BDC9C6] pb-3">
        <div>
          <h2 className="font-[family-name:var(--font-headline)] text-[17px] leading-[22px] font-semibold text-[#181C1C]">
            Advisor Capacity Utilization Plot ({faculty.length} Guides)
          </h2>
          <p className="text-[13px] leading-[18px] text-[#3E4947]">
            Assigned advisees against each guide&apos;s maximum slot ceiling — click any bar to filter allocations
          </p>
        </div>
        <div className="flex items-center gap-4 text-[12px] leading-[16px] font-medium text-[#3E4947] shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#005C55] inline-block" aria-hidden="true" />
            Available Capacity
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#B45309] inline-block" aria-hidden="true" />
            At Limit
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#181C1C] inline-block" aria-hidden="true" />
            Max Ceiling
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${chartW} ${chartH}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Bar chart of faculty advisor assigned slots versus maximum capacity"
      >
        {slotTicks.map((t) => {
          const y = padT + innerH - (t / maxSlots) * innerH;
          return (
            <g key={t}>
              <line
                x1={padL}
                x2={chartW - padR}
                y1={y}
                y2={y}
                stroke="#EBEFED"
                strokeWidth={1}
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#6E7977] text-[11px] font-mono tabular-nums"
              >
                {t}
              </text>
            </g>
          );
        })}

        {data.map((d, idx) => {
          const cx = padL + idx * colW + colW / 2;
          const barW = Math.min(26, colW * 0.58);
          const capH = (d.maxCapacity / maxSlots) * innerH;
          const capY = padT + innerH - capH;
          const usedH = (d.assigned / maxSlots) * innerH;
          const usedY = padT + innerH - usedH;

          const isOver = d.assigned > d.maxCapacity;
          const isFull = d.assigned >= d.maxCapacity;
          const fill = isOver ? '#B80938' : isFull ? '#B45309' : '#005C55';
          const isHovered = hoveredId === d.id;

          return (
            <g
              key={d.id}
              onMouseEnter={() => setHoveredId(d.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onSelectFaculty(d.name)}
              className="cursor-pointer"
            >
              <rect
                x={cx - barW / 2}
                y={capY}
                width={barW}
                height={capH}
                rx={2}
                fill={isHovered ? '#EBEFED' : '#F1F4F3'}
                stroke="#BDC9C6"
                strokeWidth={1}
              />
              <rect
                x={cx - barW / 2}
                y={usedY}
                width={barW}
                height={usedH}
                rx={2}
                fill={fill}
              />
              <line
                x1={cx - barW / 2 - 2}
                x2={cx + barW / 2 + 2}
                y1={capY}
                y2={capY}
                stroke="#181C1C"
                strokeWidth={1.5}
              />
              <text
                x={cx}
                y={usedY - 5}
                textAnchor="middle"
                className="fill-[#181C1C] text-[9.5px] font-mono font-semibold tabular-nums"
              >
                {d.assigned}/{d.maxCapacity}
              </text>
              <g transform={`translate(${cx}, ${padT + innerH + 12}) rotate(-32)`}>
                <text
                  x={0}
                  y={0}
                  textAnchor="end"
                  className="fill-[#3E4947] text-[10px] font-medium"
                >
                  {d.shortName}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Weight Impact Comparison Plot (Fairness & Weights Page)                 */
/* -------------------------------------------------------------------------- */

interface WeightProjectionChartProps {
  baseDomainFit: number;
  basePrefSat: number;
  baseBalance: number;
  projDomainFit: number;
  projPrefSat: number;
  projBalance: number;
}

export const WeightProjectionChart: React.FC<WeightProjectionChartProps> = ({
  baseDomainFit,
  basePrefSat,
  baseBalance,
  projDomainFit,
  projPrefSat,
  projBalance,
}) => {
  const rows = [
    { label: 'Domain Fit', baseline: baseDomainFit, projected: projDomainFit },
    { label: 'Top-2 Choice', baseline: basePrefSat, projected: projPrefSat },
    { label: 'Load Balance', baseline: baseBalance, projected: projBalance },
  ];

  return (
    <div className="bg-white border border-[#BDC9C6] rounded p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-[family-name:var(--font-headline)] text-[16px] leading-[22px] font-semibold text-[#181C1C]">
            Current vs. Projected Tradeoff Plot
          </h3>
          <p className="text-[12px] leading-[16px] text-[#3E4947]">
            Visualizes how slider weights shift fairness dimensions
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-medium text-[#3E4947]">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-xs bg-[#BDC9C6]" aria-hidden="true" />
            Current
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-xs bg-[#005C55]" aria-hidden="true" />
            Projected
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {rows.map((row) => {
          const delta = (row.projected - row.baseline).toFixed(1);
          const isPositive = Number(delta) >= 0;
          return (
            <div key={row.label} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[13px] leading-[18px]">
                <span className="font-semibold text-[#181C1C]">{row.label}</span>
                <span className="font-mono text-[12px] tabular-nums text-[#3E4947]">
                  {row.projected.toFixed(1)}%{' '}
                  <span
                    className={
                      Number(delta) === 0
                        ? 'text-[#6E7977]'
                        : isPositive
                        ? 'text-[#15803D]'
                        : 'text-[#B80938]'
                    }
                  >
                    ({isPositive && Number(delta) > 0 ? `+${delta}` : delta}%)
                  </span>
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="w-full h-2 bg-[#F1F4F3] rounded-xs overflow-hidden">
                  <div
                    className="h-full bg-[#BDC9C6] transition-all duration-150"
                    style={{ width: `${Math.min(100, row.baseline)}%` }}
                  />
                </div>
                <div className="w-full h-2.5 bg-[#F1F4F3] rounded-xs overflow-hidden">
                  <div
                    className="h-full bg-[#005C55] transition-all duration-150"
                    style={{ width: `${Math.min(100, row.projected)}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
