/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { Lock } from 'lucide-react';
import { AppHeader } from './components/AppHeader';
import { BottleneckResolverModal } from './components/BottleneckResolverModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { INITIAL_FACULTY, INITIAL_STUDENTS } from './data/cohortData';
import {
  ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signOutUser,
} from './firebase';
import { AllocationsPage } from './pages/AllocationsPage';
import { FacultyProfilePage } from './pages/FacultyProfilePage';
import { FacultyWorkloadPage } from './pages/FacultyWorkloadPage';
import { FairnessWeightsPage } from './pages/FairnessWeightsPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import {
  AllocationFilter,
  AllocationRecord,
  FacultyGuide,
  FacultyPersonalProfile,
  FairnessWeights,
  PageRoute,
  PortalLoginIntent,
  ReviewRecord,
  StudentPersonalProfile,
  UserAccount,
} from './types';
import {
  computeDomainDemand,
  computeKPIs,
  mergePersonalProfilesIntoCohort,
  normalizeWeights,
  runWeightedAllocation,
} from './utils/allocator';

const DEFAULT_WEIGHTS: FairnessWeights = {
  interest: 45,
  preference: 35,
  balance: 20,
};

function AccessRestrictedNotice({
  title,
  message,
  actionLabel,
  onAction,
}: {
  title: string;
  message: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="bg-white border border-[#BDC9C6] rounded p-8 max-w-2xl mx-auto flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <Lock className="w-6 h-6 text-[#B80938] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="flex flex-col gap-1.5">
          <h1 className="font-[family-name:var(--font-headline)] text-[20px] leading-[26px] font-bold text-[#181C1C]">
            {title}
          </h1>
          <p className="text-[14px] leading-[21px] text-[#3E4947]">{message}</p>
        </div>
      </div>
      <div>
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#005C55] text-white text-[13px] leading-[18px] font-semibold hover:bg-[#0F766E] cursor-pointer"
        >
          <span>{actionLabel}</span>
        </button>
      </div>
    </div>
  );
}

function AcadLinkApp() {
  // Firebase Auth & Firestore personal/cohort state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userAccount, setUserAccount] = useState<UserAccount | null>(null);
  const [myStudentProfile, setMyStudentProfile] =
    useState<StudentPersonalProfile | null>(null);
  const [myFacultyProfile, setMyFacultyProfile] =
    useState<FacultyPersonalProfile | null>(null);
  const [adminStudentProfiles, setAdminStudentProfiles] = useState<
    StudentPersonalProfile[]
  >([]);
  const [adminFacultyProfiles, setAdminFacultyProfiles] = useState<
    FacultyPersonalProfile[]
  >([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [preferredIntentRole, setPreferredIntentRole] =
    useState<PortalLoginIntent | null>(null);
  const [asyncFirestoreError, setAsyncFirestoreError] = useState<Error | null>(
    null
  );

  // Navigation & Coordinator workspace state
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [baseFaculty, setBaseFaculty] = useState<FacultyGuide[]>(INITIAL_FACULTY);
  const [weights, setWeights] = useState<FairnessWeights>(DEFAULT_WEIGHTS);
  const [manualOverrideMap, setManualOverrideMap] = useState<
    Record<number, { guideName: string; isSlotResolved?: boolean }>
  >({});

  const [lastRunLabel, setLastRunLabel] = useState<string>('0.31s · Optimal');
  const [runNotice, setRunNotice] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const [activeFilter, setActiveFilter] = useState<AllocationFilter>('all');
  const [activeFacultyFilter, setActiveFacultyFilter] = useState<string | null>(null);
  const [allocationSearch, setAllocationSearch] = useState<string>('');
  const [isResolverOpen, setIsResolverOpen] = useState(false);

  const effectiveEmail = (
    user?.email ??
    user?.providerData?.[0]?.email ??
    ''
  ).toLowerCase();

  const isAdmin =
    Boolean(user?.emailVerified) &&
    effectiveEmail === ADMIN_EMAIL.toLowerCase();

  const reportListenerError = (
    err: unknown,
    operationType: OperationType,
    path: string
  ) => {
    try {
      handleFirestoreError(err, operationType, path);
    } catch (wrapped) {
      setAsyncFirestoreError(wrapped as Error);
    }
  };

  if (asyncFirestoreError) {
    throw asyncFirestoreError;
  }

  // 1. Auth Listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      setAsyncFirestoreError(null);
      if (!firebaseUser) {
        setUserAccount(null);
        setMyStudentProfile(null);
        setMyFacultyProfile(null);
        setAdminStudentProfiles([]);
        setAdminFacultyProfiles([]);
        setReviews([]);
      }
    });
    return () => unsub();
  }, []);

  // Auto-open Coordinator dashboard after signing in via Main Coordinator Portal
  useEffect(() => {
    if (
      authReady &&
      user &&
      isAdmin &&
      currentPage === 'login' &&
      preferredIntentRole === 'coordinator'
    ) {
      setPreferredIntentRole(null);
      setCurrentPage('allocations');
    }
  }, [authReady, user, isAdmin, currentPage, preferredIntentRole]);

  // 2. Authenticated user's own account + cohort settings listeners
  useEffect(() => {
    if (!authReady || !user) return;

    const userPath = `users/${user.uid}`;
    const unsubUser = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        if (snap.exists()) {
          setUserAccount(snap.data() as UserAccount);
        } else {
          setUserAccount(null);
        }
      },
      (err) => reportListenerError(err, OperationType.GET, userPath)
    );

    const settingsPath = 'cohortSettings/default';
    const unsubSettings = onSnapshot(
      doc(db, 'cohortSettings', 'default'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as {
            interestWeight?: number;
            preferenceWeight?: number;
            balanceWeight?: number;
          };
          if (
            typeof data.interestWeight === 'number' &&
            typeof data.preferenceWeight === 'number' &&
            typeof data.balanceWeight === 'number'
          ) {
            setWeights({
              interest: data.interestWeight,
              preference: data.preferenceWeight,
              balance: data.balanceWeight,
            });
          }
        }
      },
      (err) => reportListenerError(err, OperationType.GET, settingsPath)
    );

    return () => {
      unsubUser();
      unsubSettings();
    };
  }, [authReady, user]);

  // 3. Strictly role-scoped personal profile listeners (Student cannot fetch facultyProfiles; Faculty cannot fetch studentProfiles)
  useEffect(() => {
    if (!authReady || !user || isAdmin) {
      if (isAdmin) {
        setMyStudentProfile(null);
        setMyFacultyProfile(null);
      }
      return;
    }

    const allowStudentListener = !userAccount || userAccount.role === 'student';
    const allowFacultyListener = !userAccount || userAccount.role === 'faculty';

    let unsubStudent: (() => void) | undefined;
    let unsubFaculty: (() => void) | undefined;

    if (allowStudentListener) {
      const studentPath = `studentProfiles/${user.uid}`;
      unsubStudent = onSnapshot(
        doc(db, 'studentProfiles', user.uid),
        (snap) => {
          if (snap.exists()) {
            setMyStudentProfile(snap.data() as StudentPersonalProfile);
          } else {
            setMyStudentProfile(null);
          }
        },
        (err) => reportListenerError(err, OperationType.GET, studentPath)
      );
    } else {
      setMyStudentProfile(null);
    }

    if (allowFacultyListener) {
      const facultyPath = `facultyProfiles/${user.uid}`;
      unsubFaculty = onSnapshot(
        doc(db, 'facultyProfiles', user.uid),
        (snap) => {
          if (snap.exists()) {
            setMyFacultyProfile(snap.data() as FacultyPersonalProfile);
          } else {
            setMyFacultyProfile(null);
          }
        },
        (err) => reportListenerError(err, OperationType.GET, facultyPath)
      );
    } else {
      setMyFacultyProfile(null);
    }

    return () => {
      unsubStudent?.();
      unsubFaculty?.();
    };
  }, [authReady, user, isAdmin, userAccount]);

  // 4. Reviews listener (Admin lists all reviews; Student/Faculty strictly query authorUid == user.uid)
  useEffect(() => {
    if (!authReady || !user) return;

    const reviewsSource = isAdmin
      ? collection(db, 'reviews')
      : query(collection(db, 'reviews'), where('authorUid', '==', user.uid));

    const unsubReviews = onSnapshot(
      reviewsSource,
      (snap) => {
        setReviews(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ReviewRecord, 'id'>),
          }))
        );
      },
      (err) => reportListenerError(err, OperationType.LIST, 'reviews')
    );

    return () => unsubReviews();
  }, [authReady, user, isAdmin]);

  // 5. Admin-only collection listeners to merge registered users into coordinator cohort
  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;

    const unsubAllStudents = onSnapshot(
      collection(db, 'studentProfiles'),
      (snap) => {
        setAdminStudentProfiles(
          snap.docs.map((d) => d.data() as StudentPersonalProfile)
        );
      },
      (err) => reportListenerError(err, OperationType.LIST, 'studentProfiles')
    );

    const unsubAllFaculty = onSnapshot(
      collection(db, 'facultyProfiles'),
      (snap) => {
        setAdminFacultyProfiles(
          snap.docs.map((d) => d.data() as FacultyPersonalProfile)
        );
      },
      (err) => reportListenerError(err, OperationType.LIST, 'facultyProfiles')
    );

    return () => {
      unsubAllStudents();
      unsubAllFaculty();
    };
  }, [authReady, user, isAdmin]);

  // Merge cohort data with active personal profile(s)
  const mergedCohort = useMemo(() => {
    const personalStudents = isAdmin
      ? adminStudentProfiles.length > 0
        ? adminStudentProfiles
        : myStudentProfile
        ? [myStudentProfile]
        : []
      : myStudentProfile
      ? [myStudentProfile]
      : [];

    const personalFaculty = isAdmin
      ? adminFacultyProfiles.length > 0
        ? adminFacultyProfiles
        : myFacultyProfile
        ? [myFacultyProfile]
        : []
      : myFacultyProfile
      ? [myFacultyProfile]
      : [];

    return mergePersonalProfilesIntoCohort(
      INITIAL_STUDENTS,
      baseFaculty,
      personalStudents,
      personalFaculty
    );
  }, [
    isAdmin,
    adminStudentProfiles,
    adminFacultyProfiles,
    myStudentProfile,
    myFacultyProfile,
    baseFaculty,
  ]);

  // Reconstruct override seed records for allocator preservation
  const overrideSeeds: AllocationRecord[] = useMemo(() => {
    return Object.entries(manualOverrideMap).map(([idStr, ov]) => ({
      id: Number(idStr),
      student: '',
      cgpa: '0.0',
      interests: '',
      domainGroup: '',
      guide: ov.guideName,
      assignedGuideName: ov.guideName,
      choiceRank: 'Manual Override',
      guideSlots: '',
      score: 90,
      status: 'top',
      reason: '',
      isManualOverride: true,
      isSlotResolved: ov.isSlotResolved,
      breakdown: {
        interest: 90,
        preference: 90,
        balance: 90,
        choices: ['', '', ''],
      },
    }));
  }, [manualOverrideMap]);

  const allocationOutput = useMemo(
    () =>
      runWeightedAllocation(
        mergedCohort.students,
        mergedCohort.faculty,
        weights,
        overrideSeeds
      ),
    [mergedCohort.students, mergedCohort.faculty, weights, overrideSeeds]
  );

  const allocations = allocationOutput.allocations;
  const faculty = mergedCohort.faculty;

  const kpis = useMemo(
    () => computeKPIs(allocations, faculty),
    [allocations, faculty]
  );

  const domainDemand = useMemo(
    () => computeDomainDemand(mergedCohort.students, allocations, faculty),
    [mergedCohort.students, allocations, faculty]
  );

  const weakItems = useMemo(
    () => allocations.filter((a) => a.status === 'weak'),
    [allocations]
  );

  const hasTemporarySlots = useMemo(
    () => faculty.some((f) => f.maxCapacity > f.baseMaxCapacity),
    [faculty]
  );

  const myAllocation = useMemo(() => {
    if (!user || !myStudentProfile) return null;
    const mappedId = mergedCohort.studentIdByUid.get(user.uid);
    if (typeof mappedId === 'number') {
      return allocations.find((a) => a.id === mappedId) ?? null;
    }
    return allocations.find((a) => a.student === myStudentProfile.name) ?? null;
  }, [user, myStudentProfile, mergedCohort.studentIdByUid, allocations]);

  const persistCohortWeights = async (nextWeights: FairnessWeights) => {
    if (!user || !isAdmin) return;
    const { pInt, pPref, pBal } = normalizeWeights(nextWeights);
    const path = 'cohortSettings/default';
    try {
      await setDoc(doc(db, 'cohortSettings', 'default'), {
        updatedBy: user.uid,
        interestWeight: pInt,
        preferenceWeight: pPref,
        balanceWeight: pBal,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleRunAllocation = (navigateToAllocations = true) => {
    if (!isAdmin) return;
    setIsRunning(true);
    const { pInt, pPref, pBal } = normalizeWeights(weights);
    setLastRunLabel(`${allocationOutput.durationSec} · Optimal`);
    setRunNotice(
      `AI Allocation completed in ${allocationOutput.durationSec} (Weights ${pInt}%/${pPref}%/${pBal}%) · ${kpis.placedCount}/${kpis.totalStudents} placed.`
    );
    void persistCohortWeights(weights);
    setIsRunning(false);
    if (navigateToAllocations) {
      setCurrentPage('allocations');
    }
  };

  const handleManualOverride = (studentId: number, newGuideName: string) => {
    if (!isAdmin) return;
    setManualOverrideMap((prev) => ({
      ...prev,
      [studentId]: { guideName: newGuideName, isSlotResolved: false },
    }));
  };

  const handleGrantSlot = (studentId: number, targetGuideName: string) => {
    if (!isAdmin) return;
    setBaseFaculty((prev) =>
      prev.map((f) =>
        f.name === targetGuideName
          ? { ...f, maxCapacity: f.maxCapacity + 1 }
          : f
      )
    );
    setManualOverrideMap((prev) => ({
      ...prev,
      [studentId]: { guideName: targetGuideName, isSlotResolved: true },
    }));
  };

  const handleResetTemporarySlots = () => {
    if (!isAdmin) return;
    setBaseFaculty(INITIAL_FACULTY.map((f) => ({ ...f })));
    setManualOverrideMap({});
    setWeights(DEFAULT_WEIGHTS);
    setRunNotice(null);
  };

  const handleSelectFaculty = (guideName: string) => {
    if (!isAdmin) return;
    setActiveFacultyFilter((prev) => (prev === guideName ? null : guideName));
    setActiveFilter('all');
    setAllocationSearch('');
    setCurrentPage('allocations');
  };

  const handleOpenPortalLogin = (intentRole: PortalLoginIntent) => {
    setPreferredIntentRole(intentRole);
    setCurrentPage('login');
  };

  const handleSignOut = async () => {
    await signOutUser();
    setCurrentPage('home');
  };

  const canAccessStudentPortal =
    Boolean(user) && !isAdmin && userAccount?.role === 'student';
  const canAccessFacultyPortal =
    Boolean(user) && !isAdmin && userAccount?.role === 'faculty';
  const isCoordinatorRoute =
    currentPage === 'allocations' ||
    currentPage === 'faculty' ||
    currentPage === 'weights';

  return (
    <div className="min-h-screen bg-[#F4F7F9] text-[#181C1C]">
      <AppHeader
        currentPage={currentPage}
        user={user}
        userAccount={userAccount}
        isCoordinator={isAdmin}
        onNavigate={setCurrentPage}
        onRunAllocation={() => handleRunAllocation(true)}
        onSignOut={handleSignOut}
        isRunning={isRunning}
      />

      <main className="max-w-[1440px] mx-auto px-6 py-6">
        {currentPage === 'home' && (
          <HomePage
            user={user}
            userAccount={userAccount}
            isCoordinator={isAdmin}
            onNavigate={setCurrentPage}
            onOpenPortalLogin={handleOpenPortalLogin}
          />
        )}

        {(currentPage === 'login' || (!user && currentPage !== 'home')) && (
          <LoginPage
            user={user}
            authReady={authReady}
            userAccount={userAccount}
            studentProfile={myStudentProfile}
            facultyProfile={myFacultyProfile}
            preferredIntentRole={preferredIntentRole}
            onNavigate={setCurrentPage}
          />
        )}

        {user && currentPage === 'student-profile' && (
          canAccessStudentPortal ? (
            <StudentProfilePage
              user={user}
              authReady={authReady}
              studentProfile={myStudentProfile}
              facultyList={faculty}
              myAllocation={myAllocation}
              weights={weights}
              onNavigate={setCurrentPage}
              onSaveLocalPreview={setMyStudentProfile}
            />
          ) : (
            <AccessRestrictedNotice
              title="Student Portal Restricted"
              message={
                isAdmin
                  ? 'You are signed in as the Main Coordinator. Student Personal Profiles are isolated to verified student accounts.'
                  : userAccount?.role === 'faculty'
                  ? 'Faculty accounts cannot access Student Personal Profiles.'
                  : 'Complete your role setup as a Student to open your personal profile.'
              }
              actionLabel={
                isAdmin
                  ? 'Return to Allocations'
                  : userAccount?.role === 'faculty'
                  ? 'Open Faculty Profile'
                  : 'Set Up Role'
              }
              onAction={() =>
                setCurrentPage(
                  isAdmin
                    ? 'allocations'
                    : userAccount?.role === 'faculty'
                    ? 'faculty-profile'
                    : 'login'
                )
              }
            />
          )
        )}

        {user && currentPage === 'faculty-profile' && (
          canAccessFacultyPortal ? (
            <FacultyProfilePage
              user={user}
              authReady={authReady}
              facultyProfile={myFacultyProfile}
              facultyList={faculty}
              allocations={allocations}
              onNavigate={setCurrentPage}
              onSaveLocalPreview={setMyFacultyProfile}
            />
          ) : (
            <AccessRestrictedNotice
              title="Faculty Portal Restricted"
              message={
                isAdmin
                  ? 'You are signed in as the Main Coordinator. Faculty Personal Profiles are isolated to verified faculty advisor accounts.'
                  : userAccount?.role === 'student'
                  ? 'Student accounts cannot access Faculty Advisor Profiles.'
                  : 'Complete your role setup as a Faculty Advisor to open your advisor profile.'
              }
              actionLabel={
                isAdmin
                  ? 'Return to Allocations'
                  : userAccount?.role === 'student'
                  ? 'Open Student Profile'
                  : 'Set Up Role'
              }
              onAction={() =>
                setCurrentPage(
                  isAdmin
                    ? 'allocations'
                    : userAccount?.role === 'student'
                    ? 'student-profile'
                    : 'login'
                )
              }
            />
          )
        )}

        {user && currentPage === 'reviews' && (
          <ReviewsPage
            user={user}
            authReady={authReady}
            userAccount={userAccount}
            isCoordinator={isAdmin}
            reviews={reviews}
            onNavigate={setCurrentPage}
          />
        )}

        {user && isCoordinatorRoute && !isAdmin && (
          <AccessRestrictedNotice
            title="Main Coordinator Access Required"
            message="Cohort-wide allocation dashboards, advisor workload analytics, and fairness weight controls are restricted to the Main Coordinator account."
            actionLabel={
              userAccount?.role === 'faculty'
                ? 'Open Faculty Profile'
                : userAccount?.role === 'student'
                ? 'Open Student Profile'
                : 'Return Home'
            }
            onAction={() =>
              setCurrentPage(
                userAccount?.role === 'faculty'
                  ? 'faculty-profile'
                  : userAccount?.role === 'student'
                  ? 'student-profile'
                  : 'home'
              )
            }
          />
        )}

        {user && isAdmin && currentPage === 'allocations' && (
          <AllocationsPage
            allocations={allocations}
            faculty={faculty}
            kpis={kpis}
            domainDemand={domainDemand}
            activeFilter={activeFilter}
            onChangeFilter={setActiveFilter}
            activeFacultyFilter={activeFacultyFilter}
            onClearFacultyFilter={() => setActiveFacultyFilter(null)}
            searchQuery={allocationSearch}
            onChangeSearchQuery={setAllocationSearch}
            onManualOverride={handleManualOverride}
            onOpenResolver={() => setIsResolverOpen(true)}
            runNotice={runNotice}
            onDismissRunNotice={() => setRunNotice(null)}
          />
        )}

        {user && isAdmin && currentPage === 'faculty' && (
          <FacultyWorkloadPage
            faculty={faculty}
            allocations={allocations}
            kpis={kpis}
            onSelectFaculty={handleSelectFaculty}
          />
        )}

        {user && isAdmin && currentPage === 'weights' && (
          <FairnessWeightsPage
            weights={weights}
            students={mergedCohort.students}
            faculty={faculty}
            currentAllocations={allocations}
            onChangeWeights={setWeights}
            onResetWeights={() => {
              setWeights(DEFAULT_WEIGHTS);
              void persistCohortWeights(DEFAULT_WEIGHTS);
            }}
            onApplyAndView={() => handleRunAllocation(true)}
            lastRunLabel={lastRunLabel}
          />
        )}
      </main>

      {user && isAdmin && (
        <BottleneckResolverModal
          isOpen={isResolverOpen}
          onClose={() => setIsResolverOpen(false)}
          weakItems={weakItems}
          onGrantSlot={handleGrantSlot}
          hasTemporarySlots={hasTemporarySlots}
          onResetTemporarySlots={handleResetTemporarySlots}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AcadLinkApp />
    </ErrorBoundary>
  );
}
