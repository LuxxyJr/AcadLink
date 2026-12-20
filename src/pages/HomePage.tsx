import React from 'react';
import { User } from 'firebase/auth';
import {
  ArrowRight,
  ChevronRight,
  GraduationCap,
  Lock,
  LogIn,
  MessageSquare,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { PageRoute, PortalLoginIntent, UserAccount } from '../types';

interface HomePageProps {
  user: User | null;
  userAccount: UserAccount | null;
  isCoordinator: boolean;
  onNavigate: (page: PageRoute) => void;
  onOpenPortalLogin: (intentRole: PortalLoginIntent) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  user,
  userAccount,
  isCoordinator,
  onNavigate,
  onOpenPortalLogin,
}) => {
  const isStudent = Boolean(user && !isCoordinator && userAccount?.role === 'student');
  const isFaculty = Boolean(user && !isCoordinator && userAccount?.role === 'faculty');

  const primaryCta = !user
    ? { label: 'Sign In to Portal', page: 'login' as PageRoute }
    : isCoordinator
    ? { label: 'Open Allocations & Plots', page: 'allocations' as PageRoute }
    : isStudent
    ? { label: 'Open Student Profile', page: 'student-profile' as PageRoute }
    : isFaculty
    ? { label: 'Open Faculty Profile', page: 'faculty-profile' as PageRoute }
    : { label: 'Complete Role Setup', page: 'login' as PageRoute };

  return (
    <div className="flex flex-col gap-6">
      {/* Clean Editorial Hero (Zero graphs or cohort counts on Home) */}
      <section
        aria-label="AcadLink Overview"
        className="bg-white border border-[#BDC9C6] rounded p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8"
      >
        <div className="flex flex-col gap-4 max-w-2xl">
          <span className="text-[12px] leading-[16px] font-semibold text-[#005C55]">
            AcadLink · Academic Project &amp; Advisor Matching
          </span>
          <h1 className="font-[family-name:var(--font-display)] text-[32px] sm:text-[42px] leading-[38px] sm:leading-[48px] tracking-[-0.6px] font-bold text-[#181C1C] text-balance">
            Fair, explainable faculty guide matching
          </h1>
          <p className="text-[15px] leading-[24px] text-[#3E4947] text-pretty">
            AcadLink connects final-year students with research advisors by balancing topic similarity, ranked preferences, and strict advisor capacity limits—inside strictly isolated Student, Faculty, and Coordinator portals.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate(primaryCta.page)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#005C55] text-white text-[13px] leading-[18px] font-semibold hover:bg-[#0F766E] transition-colors duration-100 whitespace-nowrap cursor-pointer"
            >
              {!user && <LogIn className="w-4 h-4" aria-hidden="true" />}
              <span>{primaryCta.label}</span>
              {user && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
            </button>

            {user && (isCoordinator || userAccount?.role) && (
              <button
                type="button"
                onClick={() => onNavigate('reviews')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-[#F1F4F3] text-[#181C1C] border border-[#BDC9C6] text-[13px] leading-[18px] font-semibold hover:bg-[#EBEFED] transition-colors duration-100 whitespace-nowrap cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-[#005C55]" aria-hidden="true" />
                <span>Reviews &amp; Audit</span>
              </button>
            )}
          </div>
        </div>

        {/* Concise 3-step Matching Summary */}
        <div className="lg:w-[380px] shrink-0 bg-[#F4F7F9] border border-[#BDC9C6] rounded p-5 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#181C1C]">
            <Sparkles className="w-4 h-4 text-[#005C55]" aria-hidden="true" />
            <span>How Matching Works</span>
          </div>
          <ol className="flex flex-col gap-3 text-[13px] leading-[19px] text-[#3E4947]">
            <li className="flex items-start gap-2.5">
              <span className="font-mono text-[12px] font-semibold text-[#005C55] mt-0.5">
                01
              </span>
              <span>
                <strong className="text-[#181C1C] font-semibold">Submit Profiles:</strong> Students enter CGPA, project keywords, and ranked Top-3 advisor choices; faculty set expertise and slot caps.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono text-[12px] font-semibold text-[#005C55] mt-0.5">
                02
              </span>
              <span>
                <strong className="text-[#181C1C] font-semibold">Weighted Optimization:</strong> AcadLink scores topic overlap, preference rank, and workload balance, then runs iterative swaps for 100% placement.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono text-[12px] font-semibold text-[#005C55] mt-0.5">
                03
              </span>
              <span>
                <strong className="text-[#181C1C] font-semibold">Strict Role Privacy:</strong> Students, faculty advisors, and coordinators only see data permitted for their verified role, plus a dedicated review workflow.
              </span>
            </li>
          </ol>
        </div>
      </section>

      {/* Role-Specific Portals */}
      <section aria-label="AcadLink Portals" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-[family-name:var(--font-headline)] text-[18px] leading-[24px] font-semibold text-[#181C1C]">
            {user ? 'Your Authorized Workspace' : 'Portals by Role'}
          </h2>
          <span className="text-[13px] leading-[18px] text-[#3E4947]">
            {user
              ? `Signed in as ${user.displayName ?? user.email}`
              : 'Sign in with Google to enter your Student, Faculty, or Coordinator portal'}
          </span>
        </div>

        {!user ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            <button
              type="button"
              onClick={() => onOpenPortalLogin('student')}
              className="h-full text-left bg-white border border-[#BDC9C6] rounded p-6 hover:bg-[#F1F4F3] transition-colors duration-100 flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="flex flex-col gap-2">
                <GraduationCap className="w-6 h-6 text-[#005C55]" aria-hidden="true" />
                <h3 className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                  Student Portal
                </h3>
                <p className="text-[13px] leading-[19px] text-[#3E4947]">
                  Submit your CGPA, project keywords, and ranked Top-3 advisors, view your private match result, and send reviews.
                </p>
              </div>
              <span className="text-[13px] leading-[18px] font-semibold text-[#005C55] inline-flex items-center gap-1">
                Sign in as Student <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenPortalLogin('faculty')}
              className="h-full text-left bg-white border border-[#BDC9C6] rounded p-6 hover:bg-[#F1F4F3] transition-colors duration-100 flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="flex flex-col gap-2">
                <UserCheck className="w-6 h-6 text-[#005C55]" aria-hidden="true" />
                <h3 className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                  Faculty Advisor Portal
                </h3>
                <p className="text-[13px] leading-[19px] text-[#3E4947]">
                  Set your expertise keywords and advisee slot limits, view your assigned student roster, and share feedback.
                </p>
              </div>
              <span className="text-[13px] leading-[18px] font-semibold text-[#005C55] inline-flex items-center gap-1">
                Sign in as Faculty <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenPortalLogin('coordinator')}
              className="h-full text-left bg-white border border-[#BDC9C6] rounded p-6 hover:bg-[#F1F4F3] transition-colors duration-100 flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="flex flex-col gap-2">
                <ShieldCheck className="w-6 h-6 text-[#005C55]" aria-hidden="true" />
                <h3 className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                  Main Coordinator Portal
                </h3>
                <p className="text-[13px] leading-[19px] text-[#3E4947]">
                  Run full-cohort AI matching, inspect analytics plots, tune fairness weights, and moderate the review queue.
                </p>
              </div>
              <span className="text-[13px] leading-[18px] font-semibold text-[#005C55] inline-flex items-center gap-1">
                Sign in as Coordinator <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          </div>
        ) : isCoordinator ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            <button
              type="button"
              onClick={() => onNavigate('allocations')}
              className="h-full text-left bg-white border border-[#BDC9C6] rounded p-6 hover:bg-[#F1F4F3] transition-colors duration-100 flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="flex flex-col gap-2">
                <ShieldCheck className="w-6 h-6 text-[#005C55]" aria-hidden="true" />
                <h3 className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                  Allocations &amp; Analytics Plots
                </h3>
                <p className="text-[13px] leading-[19px] text-[#3E4947]">
                  Inspect all cohort placements, domain supply-demand charts, CGPA score distribution, and manual overrides.
                </p>
              </div>
              <span className="text-[13px] leading-[18px] font-semibold text-[#005C55] inline-flex items-center gap-1">
                Open allocations <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('weights')}
              className="h-full text-left bg-white border border-[#BDC9C6] rounded p-6 hover:bg-[#F1F4F3] transition-colors duration-100 flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="flex flex-col gap-2">
                <SlidersHorizontal className="w-6 h-6 text-[#005C55]" aria-hidden="true" />
                <h3 className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                  Fairness &amp; Weights Optimizer
                </h3>
                <p className="text-[13px] leading-[19px] text-[#3E4947]">
                  Simulate and persist cohort-wide weights for Topic Interest, Ranked Choice, and Advisor Load Balance.
                </p>
              </div>
              <span className="text-[13px] leading-[18px] font-semibold text-[#005C55] inline-flex items-center gap-1">
                Tune weights <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('reviews')}
              className="h-full text-left bg-white border border-[#BDC9C6] rounded p-6 hover:bg-[#F1F4F3] transition-colors duration-100 flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="flex flex-col gap-2">
                <MessageSquare className="w-6 h-6 text-[#005C55]" aria-hidden="true" />
                <h3 className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                  Reviews &amp; Coordinator Audit
                </h3>
                <p className="text-[13px] leading-[19px] text-[#3E4947]">
                  Respond to student and faculty feedback, resolve flagged issues, and publish coordinator audit notes.
                </p>
              </div>
              <span className="text-[13px] leading-[18px] font-semibold text-[#005C55] inline-flex items-center gap-1">
                Open review queue <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            <button
              type="button"
              onClick={() =>
                onNavigate(isFaculty ? 'faculty-profile' : 'student-profile')
              }
              className="h-full text-left bg-white border border-[#BDC9C6] rounded p-6 hover:bg-[#F1F4F3] transition-colors duration-100 flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="flex flex-col gap-2">
                {isFaculty ? (
                  <UserCheck className="w-6 h-6 text-[#005C55]" aria-hidden="true" />
                ) : (
                  <GraduationCap className="w-6 h-6 text-[#005C55]" aria-hidden="true" />
                )}
                <h3 className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                  {isFaculty ? 'My Faculty Advisor Profile' : 'My Student Profile'}
                </h3>
                <p className="text-[13px] leading-[19px] text-[#3E4947]">
                  {isFaculty
                    ? 'Update your expertise keywords, advisee capacity cap, and review your assigned students.'
                    : 'Update your CGPA, project topics, and ranked Top-3 guides, and inspect your personal match score.'}
                </p>
              </div>
              <span className="text-[13px] leading-[18px] font-semibold text-[#005C55] inline-flex items-center gap-1">
                Open profile <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('reviews')}
              className="h-full text-left bg-white border border-[#BDC9C6] rounded p-6 hover:bg-[#F1F4F3] transition-colors duration-100 flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="flex flex-col gap-2">
                <MessageSquare className="w-6 h-6 text-[#005C55]" aria-hidden="true" />
                <h3 className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                  Reviews &amp; Coordinator Feedback
                </h3>
                <p className="text-[13px] leading-[19px] text-[#3E4947]">
                  Submit your rating and comments on the allocation cycle and read official replies from the Main Coordinator.
                </p>
              </div>
              <span className="text-[13px] leading-[18px] font-semibold text-[#005C55] inline-flex items-center gap-1">
                Open reviews <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>

            <div className="h-full bg-[#F4F7F9] border border-[#BDC9C6] rounded p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <Lock className="w-6 h-6 text-[#3E4947]" aria-hidden="true" />
                <h3 className="text-[15px] leading-[22px] font-semibold text-[#181C1C]">
                  Role Isolation Active
                </h3>
                <p className="text-[13px] leading-[19px] text-[#3E4947]">
                  {isFaculty
                    ? 'Faculty accounts cannot access Student Personal Profiles or Coordinator-wide analytics.'
                    : 'Student accounts cannot access Faculty Profiles, peer student data, or Coordinator-wide analytics.'}
                </p>
              </div>
              <span className="text-[12px] leading-[16px] font-semibold text-[#3E4947]">
                Enforced via Firestore security rules
              </span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
