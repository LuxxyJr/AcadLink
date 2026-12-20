import React from 'react';
import { User } from 'firebase/auth';
import {
  GraduationCap,
  Home,
  LogIn,
  LogOut,
  MessageSquare,
  Network,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Table2,
  UserCheck,
  Users,
} from 'lucide-react';
import { PageRoute, UserAccount } from '../types';

interface AppHeaderProps {
  currentPage: PageRoute;
  user: User | null;
  userAccount: UserAccount | null;
  isCoordinator: boolean;
  onNavigate: (page: PageRoute) => void;
  onRunAllocation: () => void;
  onSignOut: () => void;
  isRunning?: boolean;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  currentPage,
  user,
  userAccount,
  isCoordinator,
  onNavigate,
  onRunAllocation,
  onSignOut,
  isRunning = false,
}) => {
  const navItems: {
    id: PageRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = !user
    ? [
        { id: 'home', label: 'Home', icon: Home },
        { id: 'login', label: 'Sign In', icon: LogIn },
      ]
    : isCoordinator
    ? [
        { id: 'home', label: 'Home', icon: Home },
        { id: 'allocations', label: 'Allocations', icon: Table2 },
        { id: 'faculty', label: 'Faculty Workload', icon: Users },
        { id: 'weights', label: 'Fairness & Weights', icon: SlidersHorizontal },
        { id: 'reviews', label: 'Reviews', icon: MessageSquare },
      ]
    : userAccount?.role === 'student'
    ? [
        { id: 'home', label: 'Home', icon: Home },
        { id: 'student-profile', label: 'Student Profile', icon: GraduationCap },
        { id: 'reviews', label: 'Reviews', icon: MessageSquare },
      ]
    : userAccount?.role === 'faculty'
    ? [
        { id: 'home', label: 'Home', icon: Home },
        { id: 'faculty-profile', label: 'Faculty Profile', icon: UserCheck },
        { id: 'reviews', label: 'Reviews', icon: MessageSquare },
      ]
    : [
        { id: 'home', label: 'Home', icon: Home },
        { id: 'login', label: 'Set Up Role', icon: ShieldCheck },
      ];

  const roleBadgeText = isCoordinator
    ? 'Coordinator'
    : userAccount?.role
    ? userAccount.role
    : 'Setup';

  return (
    <header className="bg-white border-b border-[#BDC9C6] sticky top-0 z-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005C55] rounded cursor-pointer"
        >
          <div className="w-8 h-8 rounded bg-[#005C55] text-white flex items-center justify-center shrink-0">
            <Network className="w-[18px] h-[18px]" aria-hidden="true" />
          </div>
          <span className="font-[family-name:var(--font-headline)] text-[18px] sm:text-[19px] leading-[24px] font-bold tracking-tight text-[#181C1C]">
            AcadLink
          </span>
        </button>

        {/* Zone 2: Strictly Role-Scoped Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex items-center gap-5 h-full"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 h-full border-b-2 text-[13px] leading-[18px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-100 cursor-pointer ${
                  isActive
                    ? 'border-[#005C55] text-[#005C55]'
                    : 'border-transparent text-[#3E4947] hover:text-[#181C1C]'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Auth & Coordinator-Only Action */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded bg-[#F1F4F3] border border-[#BDC9C6] text-[12px] leading-[16px] font-semibold text-[#181C1C] hover:bg-[#EBEFED] whitespace-nowrap cursor-pointer"
                title="Manage account and role"
              >
                <span className="max-w-[120px] truncate">
                  {userAccount?.displayName ?? user.displayName ?? 'Account'}
                </span>
                <span className="text-[#005C55] capitalize">
                  · {roleBadgeText}
                </span>
              </button>

              {isCoordinator && (
                <button
                  type="button"
                  onClick={onRunAllocation}
                  disabled={isRunning}
                  aria-label="Run AI Allocation"
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded bg-[#005C55] text-white border border-[#005C55] hover:bg-[#0F766E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005C55] transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70"
                >
                  <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                  <span className="hidden sm:inline text-[13px] leading-[18px] font-semibold">
                    {isRunning ? 'Running...' : 'Run AI Allocation'}
                  </span>
                  <span className="sm:hidden text-[12px] leading-[18px] font-semibold">
                    {isRunning ? 'Running...' : 'Run AI'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign out"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded bg-white border border-[#BDC9C6] text-[#3E4947] hover:text-[#181C1C] hover:bg-[#F1F4F3] text-[12px] leading-[16px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden md:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('login')}
              aria-current={currentPage === 'login' ? 'page' : undefined}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#005C55] text-white border border-[#005C55] hover:bg-[#0F766E] text-[13px] leading-[18px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-100 cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>

      {/* Tablet & Mobile Nav Strip */}
      <nav
        aria-label="Secondary navigation"
        className="flex xl:hidden items-center gap-5 px-4 sm:px-6 border-t border-[#BDC9C6]/60 overflow-x-auto"
      >
        {navItems.map((item) => {
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`py-2.5 border-b-2 text-[13px] leading-[18px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'border-[#005C55] text-[#005C55]'
                  : 'border-transparent text-[#3E4947]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
