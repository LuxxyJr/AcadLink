import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  doc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Lock,
  LogIn,
  LogOut,
  MessageSquare,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  Users,
} from 'lucide-react';
import { INITIAL_FACULTY, INITIAL_STUDENTS } from '../data/cohortData';
import {
  ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../firebase';
import {
  FacultyPersonalProfile,
  PageRoute,
  PortalLoginIntent,
  StudentPersonalProfile,
  UserAccount,
  UserRole,
} from '../types';
import { parseKeywordList } from '../utils/allocator';

interface LoginPageProps {
  user: User | null;
  authReady: boolean;
  userAccount: UserAccount | null;
  studentProfile: StudentPersonalProfile | null;
  facultyProfile: FacultyPersonalProfile | null;
  preferredIntentRole: PortalLoginIntent | null;
  onNavigate: (page: PageRoute) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  user,
  authReady,
  userAccount,
  studentProfile,
  facultyProfile,
  preferredIntentRole,
  onNavigate,
}) => {
  const initialRole: UserRole =
    userAccount?.role ??
    (preferredIntentRole === 'faculty' ? 'faculty' : 'student');

  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [displayName, setDisplayName] = useState<string>(
    userAccount?.displayName ?? user?.displayName ?? ''
  );
  const [linkedEntityId, setLinkedEntityId] = useState<string>(
    userAccount?.linkedEntityId ?? ''
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSavingRole, setIsSavingRole] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const effectiveEmail = (
    user?.email ??
    user?.providerData?.[0]?.email ??
    ''
  ).toLowerCase();

  const isCoordinator =
    Boolean(user?.emailVerified) &&
    effectiveEmail === ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    if (userAccount) {
      setSelectedRole(userAccount.role);
      setDisplayName(userAccount.displayName);
      setLinkedEntityId(userAccount.linkedEntityId ?? '');
    } else if (user) {
      setDisplayName((prev) => prev || user.displayName || 'Academic Member');
      if (preferredIntentRole === 'student' || preferredIntentRole === 'faculty') {
        setSelectedRole(preferredIntentRole);
      }
    }
  }, [userAccount, user, preferredIntentRole]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to complete Google sign-in.';
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Sign-in popup was closed before completing authentication.');
      } else {
        setAuthError(msg);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSaveRoleAndContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const cleanName = displayName.trim().slice(0, 100);
    if (cleanName.length < 2) {
      setAuthError('Please enter a display name with at least 2 characters.');
      return;
    }

    setAuthError(null);
    setSaveNotice(null);
    setIsSavingRole(true);

    const userPath = `users/${user.uid}`;
    const contactPath = `users/${user.uid}/private/contact`;
    const cleanLinked = linkedEntityId.trim().slice(0, 64);

    try {
      const batch = writeBatch(db);
      const userRef = doc(db, 'users', user.uid);
      const contactRef = doc(db, 'users', user.uid, 'private', 'contact');

      if (userAccount) {
        batch.update(userRef, {
          displayName: cleanName,
          role: selectedRole,
          linkedEntityId: cleanLinked,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(userRef, {
          uid: user.uid,
          displayName: cleanName,
          role: selectedRole,
          linkedEntityId: cleanLinked,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      if (user.email) {
        batch.set(contactRef, {
          uid: user.uid,
          email: user.email.slice(0, 160),
          updatedAt: serverTimestamp(),
        });
      }

      // Seed initial personal profile if missing so onboarding opens ready to use
      if (selectedRole === 'student' && !studentProfile) {
        const linkedIdNum = cleanLinked.startsWith('stu:')
          ? Number(cleanLinked.replace('stu:', ''))
          : undefined;
        const matchedCohortStudent = linkedIdNum
          ? INITIAL_STUDENTS.find((s) => s.id === linkedIdNum)
          : undefined;

        const seedName = matchedCohortStudent?.name ?? cleanName;
        const seedDomain = matchedCohortStudent?.domainGroup ?? 'NLP & LLMs';
        const seedInterests =
          matchedCohortStudent?.interests ?? 'NLP, Transformers, RAG';
        const seedChoices = matchedCohortStudent?.choices ?? [
          INITIAL_FACULTY[0].name,
          INITIAL_FACULTY[9].name,
          INITIAL_FACULTY[12].name,
        ];

        const studentPayload: Record<string, unknown> = {
          uid: user.uid,
          name: seedName.slice(0, 100),
          cgpa: matchedCohortStudent?.cgpa ?? 8.5,
          domainGroup: seedDomain,
          interests: seedInterests.slice(0, 200),
          interestKeywords:
            matchedCohortStudent?.interestKeywords ??
            parseKeywordList(seedInterests, seedDomain),
          choices: seedChoices,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (linkedIdNum && !Number.isNaN(linkedIdNum)) {
          studentPayload.linkedStudentId = linkedIdNum;
        }
        batch.set(doc(db, 'studentProfiles', user.uid), studentPayload);
      }

      if (selectedRole === 'faculty' && !facultyProfile) {
        const linkedFacId = cleanLinked.startsWith('fac:')
          ? cleanLinked.replace('fac:', '')
          : undefined;
        const matchedCohortFac = linkedFacId
          ? INITIAL_FACULTY.find((f) => f.id === linkedFacId)
          : undefined;

        const seedName = matchedCohortFac?.name ?? cleanName;
        const seedDomain = matchedCohortFac?.domainGroup ?? 'NLP & LLMs';
        const seedExpertise =
          matchedCohortFac?.expertise ??
          'Large Language Models, Information Retrieval, Alignment';

        const facultyPayload: Record<string, unknown> = {
          uid: user.uid,
          name: seedName.slice(0, 100),
          domainGroup: seedDomain,
          expertise: seedExpertise.slice(0, 240),
          keywords:
            matchedCohortFac?.keywords ??
            parseKeywordList(seedExpertise, seedDomain),
          maxCapacity: matchedCohortFac?.maxCapacity ?? 6,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (linkedFacId) {
          facultyPayload.linkedFacultyId = linkedFacId;
        }
        batch.set(doc(db, 'facultyProfiles', user.uid), facultyPayload);
      }

      await batch.commit();
      setSaveNotice('Account role saved. Opening your personal portal...');
      onNavigate(selectedRole === 'student' ? 'student-profile' : 'faculty-profile');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${userPath} & ${contactPath}`);
    } finally {
      setIsSavingRole(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Sign-In & Role Setup Card */}
        <div className="lg:col-span-7 bg-white border border-[#BDC9C6] rounded p-7 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-2">
            <span className="text-[12px] leading-[16px] font-semibold text-[#005C55]">
              AcadLink Account &amp; Security Access
            </span>
            <h1 className="font-[family-name:var(--font-display)] text-[28px] leading-[34px] font-bold tracking-[-0.4px] text-[#181C1C]">
              {!user
                ? 'Sign in to AcadLink'
                : isCoordinator
                ? 'Main Coordinator Workspace'
                : 'Configure your personal portal'}
            </h1>
            <p className="text-[14px] leading-[21px] text-[#3E4947]">
              {!user
                ? 'Sign in with Google to access your strictly isolated Student, Faculty Advisor, or Main Coordinator portal.'
                : isCoordinator
                ? 'Signed in with verified Main Coordinator credentials. Manage cohort-wide allocations, workloads, fairness weights, and the review audit queue.'
                : 'Choose whether you are participating as a Student or Faculty Advisor. Your selection strictly scopes which portals you can view.'}
            </p>
          </div>

          {!authReady ? (
            <div className="p-5 bg-[#F1F4F3] border border-[#BDC9C6] rounded text-[13px] text-[#3E4947]">
              Checking authentication session...
            </div>
          ) : !user ? (
            <div className="flex flex-col gap-4 pt-2">
              {authError && (
                <div
                  role="alert"
                  className="p-3.5 rounded bg-[#FFDAD6] border border-[#B80938]/40 text-[13px] leading-[18px] text-[#410002]"
                >
                  {authError}
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded bg-[#005C55] text-white text-[14px] leading-[20px] font-semibold hover:bg-[#0F766E] transition-colors duration-100 cursor-pointer disabled:opacity-60 w-full sm:w-auto self-start"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>
                  {isSigningIn ? 'Signing in...' : 'Continue with Google'}
                </span>
              </button>

              <div className="pt-4 border-t border-[#BDC9C6]/70 flex flex-col gap-2 text-[12px] leading-[18px] text-[#3E4947]">
                <span className="font-semibold text-[#181C1C]">
                  Role-isolated workspace
                </span>
                <span>
                  Students only see their own academic profile, match reasoning, and personal reviews. Faculty Advisors only see their expertise settings, advisee roster, and personal reviews.
                </span>
              </div>
            </div>
          ) : isCoordinator ? (
            <div className="flex flex-col gap-5">
              <div className="p-4 rounded bg-[#F1F4F3] border border-[#BDC9C6] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded bg-[#005C55] text-white flex items-center justify-center font-semibold text-[14px] shrink-0">
                    {(user.displayName ?? user.email ?? 'C').charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[13px] leading-[18px] font-semibold text-[#181C1C] truncate">
                      {user.displayName ?? 'Main Coordinator'}
                    </span>
                    <span className="text-[12px] leading-[16px] text-[#3E4947] truncate">
                      {user.email} · Main Coordinator Admin
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => signOutUser()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white border border-[#BDC9C6] text-[12px] leading-[16px] font-semibold text-[#181C1C] hover:bg-[#EBEFED] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('allocations')}
                  className="p-4 rounded border border-[#005C55] bg-[#005C55] text-white text-left flex items-center justify-between gap-2 hover:bg-[#0F766E] cursor-pointer"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[14px] font-semibold">Allocations &amp; Plots</span>
                    <span className="text-[12px] text-white/85">Cohort matches &amp; charts</span>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('reviews')}
                  className="p-4 rounded border border-[#BDC9C6] bg-white text-[#181C1C] text-left flex items-center justify-between gap-2 hover:bg-[#F1F4F3] cursor-pointer"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[14px] font-semibold">Reviews &amp; Audit</span>
                    <span className="text-[12px] text-[#3E4947]">Respond &amp; resolve queue</span>
                  </div>
                  <MessageSquare className="w-4 h-4 text-[#005C55] shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('faculty')}
                  className="p-4 rounded border border-[#BDC9C6] bg-white text-[#181C1C] text-left flex items-center justify-between gap-2 hover:bg-[#F1F4F3] cursor-pointer"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[14px] font-semibold">Faculty Workload</span>
                    <span className="text-[12px] text-[#3E4947]">22 advisor capacity bars</span>
                  </div>
                  <Users className="w-4 h-4 text-[#005C55] shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('weights')}
                  className="p-4 rounded border border-[#BDC9C6] bg-white text-[#181C1C] text-left flex items-center justify-between gap-2 hover:bg-[#F1F4F3] cursor-pointer"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[14px] font-semibold">Fairness &amp; Weights</span>
                    <span className="text-[12px] text-[#3E4947]">Simulate &amp; save weights</span>
                  </div>
                  <SlidersHorizontal className="w-4 h-4 text-[#005C55] shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveRoleAndContinue} className="flex flex-col gap-5">
              {preferredIntentRole === 'coordinator' && (
                <div className="p-4 rounded bg-[#FEF3C7]/70 border border-[#B45309]/40 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-col gap-0.5 text-[12px] leading-[17px] text-[#78350F]">
                    <span className="font-semibold text-[13px]">
                      Coordinator access requires the Main Coordinator account
                    </span>
                    <span>
                      Signed in as <strong>{effectiveEmail || user.email}</strong>. Sign in with <strong>{ADMIN_EMAIL}</strong> to open the Main Coordinator workspace.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={isSigningIn}
                    className="px-3 py-1.5 rounded bg-[#005C55] text-white text-[12px] font-semibold hover:bg-[#0F766E] cursor-pointer shrink-0"
                  >
                    Switch Google Account
                  </button>
                </div>
              )}

              {/* Authenticated banner */}
              <div className="p-4 rounded bg-[#F1F4F3] border border-[#BDC9C6] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded bg-[#005C55] text-white flex items-center justify-center font-semibold text-[14px] shrink-0">
                    {(user.displayName ?? user.email ?? 'A').charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[13px] leading-[18px] font-semibold text-[#181C1C] truncate">
                      {user.displayName ?? 'Signed-in User'}
                    </span>
                    <span className="text-[12px] leading-[16px] text-[#3E4947] truncate">
                      {user.email}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => signOutUser()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white border border-[#BDC9C6] text-[12px] leading-[16px] font-semibold text-[#181C1C] hover:bg-[#EBEFED] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="p-3 rounded bg-[#FFDAD6] border border-[#B80938]/40 text-[13px] text-[#410002]"
                >
                  {authError}
                </div>
              )}

              {saveNotice && (
                <div className="p-3 rounded bg-[#E0F2F1] border border-[#005C55]/30 text-[13px] text-[#004E48] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{saveNotice}</span>
                </div>
              )}

              {/* Role selector */}
              <fieldset className="flex flex-col gap-2">
                <legend className="text-[13px] leading-[18px] font-semibold text-[#181C1C] mb-1">
                  Select Personal Portal Role
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label
                    className={`border rounded p-4 flex items-start gap-3 cursor-pointer transition-colors ${
                      selectedRole === 'student'
                        ? 'border-[#005C55] bg-[#E0F2F1]/40'
                        : 'border-[#BDC9C6] bg-white hover:bg-[#F1F4F3]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="student"
                      checked={selectedRole === 'student'}
                      onChange={() => {
                        setSelectedRole('student');
                        setLinkedEntityId('');
                      }}
                      className="mt-1 accent-[#005C55]"
                    />
                    <div className="flex flex-col gap-1">
                      <span className="text-[14px] leading-[18px] font-semibold text-[#181C1C]">
                        Student
                      </span>
                      <span className="text-[12px] leading-[17px] text-[#3E4947]">
                        Submit CGPA, project topics, and ranked Top-3 advisor choices.
                      </span>
                    </div>
                  </label>

                  <label
                    className={`border rounded p-4 flex items-start gap-3 cursor-pointer transition-colors ${
                      selectedRole === 'faculty'
                        ? 'border-[#005C55] bg-[#E0F2F1]/40'
                        : 'border-[#BDC9C6] bg-white hover:bg-[#F1F4F3]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="faculty"
                      checked={selectedRole === 'faculty'}
                      onChange={() => {
                        setSelectedRole('faculty');
                        setLinkedEntityId('');
                      }}
                      className="mt-1 accent-[#005C55]"
                    />
                    <div className="flex flex-col gap-1">
                      <span className="text-[14px] leading-[18px] font-semibold text-[#181C1C]">
                        Faculty Advisor
                      </span>
                      <span className="text-[12px] leading-[17px] text-[#3E4947]">
                        Set expertise keywords, capacity cap, and review matched advisees.
                      </span>
                    </div>
                  </label>
                </div>
              </fieldset>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="login-display-name"
                    className="text-[13px] leading-[18px] font-semibold text-[#181C1C]"
                  >
                    Full Name
                  </label>
                  <input
                    id="login-display-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="px-3 py-2 rounded border border-[#BDC9C6] bg-white text-[13px] text-[#181C1C] focus:outline-2 focus:outline-[#005C55]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="login-linked-record"
                    className="text-[13px] leading-[18px] font-semibold text-[#181C1C]"
                  >
                    Cohort Record Link (Optional)
                  </label>
                  <select
                    id="login-linked-record"
                    value={linkedEntityId}
                    onChange={(e) => setLinkedEntityId(e.target.value)}
                    className="px-3 py-2 rounded border border-[#BDC9C6] bg-white text-[13px] text-[#181C1C] focus:outline-2 focus:outline-[#005C55]"
                  >
                    <option value="">
                      {selectedRole === 'student'
                        ? 'Create new personal student entry'
                        : 'Create new personal faculty advisor'}
                    </option>
                    {selectedRole === 'student'
                      ? INITIAL_STUDENTS.slice(0, 30).map((s) => (
                          <option key={s.id} value={`stu:${s.id}`}>
                            #{s.id} · {s.name} ({s.domainGroup})
                          </option>
                        ))
                      : INITIAL_FACULTY.map((f) => (
                          <option key={f.id} value={`fac:${f.id}`}>
                            {f.name} ({f.domainGroup})
                          </option>
                        ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#BDC9C6]/70">
                <button
                  type="submit"
                  disabled={isSavingRole}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#005C55] text-white text-[13px] leading-[18px] font-semibold hover:bg-[#0F766E] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <span>
                    {isSavingRole
                      ? 'Saving...'
                      : selectedRole === 'student'
                      ? 'Save & Open Student Profile'
                      : 'Save & Open Faculty Profile'}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                {userAccount?.role && (
                  <button
                    type="button"
                    onClick={() => onNavigate('reviews')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-[#F1F4F3] border border-[#BDC9C6] text-[13px] leading-[18px] font-semibold text-[#181C1C] hover:bg-[#EBEFED] cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-[#005C55]" aria-hidden="true" />
                    <span>Open Reviews</span>
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Right: Security & Role Isolation Guide */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-white border border-[#BDC9C6] rounded p-5 flex items-start gap-3.5">
            <GraduationCap
              className="w-5 h-5 text-[#005C55] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1">
              <h2 className="text-[15px] leading-[20px] font-semibold text-[#181C1C]">
                Student Portal Isolation
              </h2>
              <p className="text-[13px] leading-[19px] text-[#3E4947]">
                Students manage only their own CGPA, keywords, Top-3 advisor choices, personal match result, and private reviews—without access to Faculty or Coordinator pages.
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#BDC9C6] rounded p-5 flex items-start gap-3.5">
            <UserCheck
              className="w-5 h-5 text-[#005C55] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1">
              <h2 className="text-[15px] leading-[20px] font-semibold text-[#181C1C]">
                Faculty Advisor Isolation
              </h2>
              <p className="text-[13px] leading-[19px] text-[#3E4947]">
                Faculty manage only their research keywords, slot cap, assigned advisee roster, and personal reviews—never Student personal profiles or Coordinator-wide weights.
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#BDC9C6] rounded p-5 flex items-start gap-3.5">
            <Lock
              className="w-5 h-5 text-[#005C55] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1">
              <h2 className="text-[15px] leading-[20px] font-semibold text-[#181C1C]">
                Main Coordinator Governance
              </h2>
              <p className="text-[13px] leading-[19px] text-[#3E4947]">
                Verified Main Coordinator credentials unlock full-cohort analytics, fairness weight persistence, manual slot overrides, and the cohort-wide Review Moderation queue.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
