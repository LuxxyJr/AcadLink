import React from 'react';
import { PlusCircle, RotateCcw, X } from 'lucide-react';
import { AllocationRecord } from '../types';

interface BottleneckResolverModalProps {
  isOpen: boolean;
  onClose: () => void;
  weakItems: AllocationRecord[];
  onGrantSlot: (studentId: number, targetGuideName: string) => void;
  hasTemporarySlots: boolean;
  onResetTemporarySlots: () => void;
}

export const BottleneckResolverModal: React.FC<BottleneckResolverModalProps> = ({
  isOpen,
  onClose,
  weakItems,
  onGrantSlot,
  hasTemporarySlots,
  onResetTemporarySlots,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#181C1C]/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resolverTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#BDC9C6] rounded max-w-2xl w-full p-6 flex flex-col gap-4 shadow-lg">
        <div className="flex items-start justify-between gap-4 border-b border-[#BDC9C6] pb-3">
          <div>
            <h2
              id="resolverTitle"
              className="font-[family-name:var(--font-headline)] text-[18px] leading-[24px] font-semibold text-[#181C1C]"
            >
              What-If Capacity &amp; Bottleneck Resolver
            </h2>
            <p className="text-[13px] leading-[18px] text-[#3E4947] mt-0.5">
              Simulate granting +1 temporary slot to overloaded research domains and watch cohort fairness update live.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close resolver"
            className="inline-flex items-center justify-center w-8 h-8 rounded bg-[#F1F4F3] text-[#3E4947] border border-[#BDC9C6] hover:text-[#181C1C] cursor-pointer shrink-0"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto">
          {weakItems.length === 0 ? (
            <div className="p-4 rounded bg-[#DCFCE7] text-[#14532D] text-[14px] leading-[20px]">
              All flagged capacity bottlenecks are resolved. Cohort allocation rate is now 100.0%.
            </div>
          ) : (
            weakItems.map((item) => {
              const targetGuide = item.breakdown.choices[0];
              return (
                <div
                  key={item.id}
                  className="p-4 rounded border border-[#BDC9C6] bg-[#F1F4F3] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                      {item.student}{' '}
                      <span className="text-[13px] font-normal text-[#3E4947]">
                        ({item.interests})
                      </span>
                    </div>
                    <div className="text-[13px] leading-[18px] text-[#3E4947] mt-0.5">
                      1st Choice: <strong className="font-semibold text-[#181C1C]">{targetGuide}</strong> · Currently at max capacity
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onGrantSlot(item.id, targetGuide)}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#005C55] text-white text-[13px] leading-[18px] font-semibold hover:bg-[#0F766E] transition-colors duration-100 whitespace-nowrap cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Grant +1 Slot &amp; Place</span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#BDC9C6]">
          <span className="text-[13px] leading-[18px] text-[#3E4947]">
            Changes apply immediately to the live allocation table.
          </span>
          <div className="flex items-center gap-2">
            {hasTemporarySlots && (
              <button
                type="button"
                onClick={onResetTemporarySlots}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#F1F4F3] text-[#181C1C] border border-[#BDC9C6] text-[13px] leading-[18px] font-semibold hover:bg-[#EBEFED] transition-colors duration-100 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Reset Temporary Slots</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-[#005C55] text-white text-[13px] leading-[18px] font-semibold hover:bg-[#0F766E] transition-colors duration-100 cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
