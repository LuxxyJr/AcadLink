import React, { useMemo } from 'react';
import { FacultyUtilizationChart } from '../components/AnalyticsPlots';
import { AllocationRecord, CohortKPIs, FacultyGuide } from '../types';

interface FacultyWorkloadPageProps {
  faculty: FacultyGuide[];
  allocations: AllocationRecord[];
  kpis: CohortKPIs;
  onSelectFaculty: (guideName: string) => void;
}

export const FacultyWorkloadPage: React.FC<FacultyWorkloadPageProps> = ({
  faculty,
  allocations,
  kpis,
  onSelectFaculty,
}) => {
  const rosterByGuide = useMemo(() => {
    const map = new Map<string, string[]>();
    faculty.forEach((f) => map.set(f.name, []));
    allocations.forEach((a) => {
      if (a.status !== 'weak' && a.assignedGuideName) {
        const list = map.get(a.assignedGuideName) ?? [];
        list.push(a.student);
        map.set(a.assignedGuideName, list);
      }
    });
    return map;
  }, [faculty, allocations]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#BDC9C6] pb-4">
        <div>
          <h1 className="font-[family-name:var(--font-headline)] text-[24px] leading-[30px] tracking-[-0.25px] font-bold text-[#181C1C]">
            Faculty Workload &amp; Capacity
          </h1>
          <p className="text-[14px] leading-[20px] text-[#3E4947]">
            All {faculty.length} faculty guides respect maximum student limits with {kpis.overLimitCount} overloaded advisors. Click any guide card or bar to inspect their assigned roster.
          </p>
        </div>
        <span className="font-mono text-[12px] leading-[16px] font-medium px-3 py-1.5 rounded bg-white border border-[#BDC9C6] text-[#005C55] tabular-nums shrink-0">
          {kpis.totalSlotsUsed} / {kpis.totalSlotsAvailable} total slots used
        </span>
      </div>

      {/* Interactive Advisor Capacity Utilization Plot */}
      <FacultyUtilizationChart
        faculty={faculty}
        allocations={allocations}
        onSelectFaculty={onSelectFaculty}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {faculty.map((f) => {
          const students = rosterByGuide.get(f.name) ?? [];
          const assigned = students.length;
          const pct = Math.min(
            100,
            Math.round((assigned / Math.max(1, f.maxCapacity)) * 100)
          );
          const isOver = assigned > f.maxCapacity;
          const isFull = assigned >= f.maxCapacity;

          return (
            <article
              key={f.id}
              onClick={() => onSelectFaculty(f.name)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectFaculty(f.name);
                }
              }}
              className="bg-white border border-[#BDC9C6] rounded p-5 flex flex-col justify-between gap-4 hover:bg-[#F1F4F3] transition-colors duration-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005C55]"
            >
              <div>
                <header className="flex items-center justify-between gap-2 mb-1">
                  <h2 className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                    {f.name}
                  </h2>
                  <span
                    className={`font-mono text-[12px] leading-[16px] font-medium tabular-nums ${
                      isOver
                        ? 'text-[#B80938]'
                        : isFull
                        ? 'text-[#B45309]'
                        : 'text-[#005C55]'
                    }`}
                  >
                    {assigned} / {f.maxCapacity} slots{' '}
                    {isOver ? '· Over' : isFull ? '· Full' : ''}
                  </span>
                </header>
                <p className="text-[13px] leading-[18px] text-[#3E4947] mb-3">
                  {f.expertise}
                </p>
                <div className="w-full h-1.5 bg-[#E5E9E7] rounded-sm overflow-hidden mb-4">
                  <div
                    className={`h-full transition-all duration-200 ${
                      isOver
                        ? 'bg-[#B80938]'
                        : isFull
                        ? 'bg-[#B45309]'
                        : 'bg-[#005C55]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {students.length === 0 ? (
                    <span className="text-[12px] text-[#6E7977]">
                      No students assigned
                    </span>
                  ) : (
                    students.map((studentName, idx) => (
                      <span
                        key={studentName}
                        className="text-[13px] leading-[18px] text-[#181C1C]"
                      >
                        {studentName}
                        {idx < students.length - 1 && (
                          <span
                            className="text-[#6E7977] mx-1.5"
                            aria-hidden="true"
                          >
                            ·
                          </span>
                        )}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
