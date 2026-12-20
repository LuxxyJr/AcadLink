import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  GraduationCap,
  LogIn,
  Save,
  Sparkles,
} from 'lucide-react';
import { INITIAL_STUDENTS } from '../data/cohortData';
import {
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
} from '../firebase';
import {
  AllocationRecord,
  FacultyGuide,
  FairnessWeights,
  PageRoute,
  StudentPersonalProfile,
} from '../types';
import {
  normalizeWeights,
  parseKeywordList,
  RESEARCH_DOMAINS,
} from '../utils/allocator';

interface StudentProfilePageProps {
  user: User | null;
  authReady: boolean;
  studentProfile: StudentPersonalProfile | null;
  facultyList: FacultyGuide[];
  myAllocation: AllocationRecord | null;
  weights: FairnessWeights;
  onNavigate: (page: PageRoute) => void;
  onSaveLocalPreview?: (profile: StudentPersonalProfile) => void;
}

export const StudentProfilePage: React.FC<StudentProfilePageProps> = ({
  user,
  authReady,
  studentProfile,
  facultyList,
  myAllocation,
  weights,
  onNavigate,
  onSaveLocalPreview,
}) => {
  const defaultGuides = facultyList.slice(0, 3).map((f) => f.name);

  const [name, setName] = useState<string>(
    studentProfile?.name ?? user?.displayName ?? ''
  );
  const [cgpa, setCgpa] = useState<string>(
    studentProfile ? studentProfile.cgpa.toFixed(1) : '8.6'
  );
  const [domainGroup, setDomainGroup] = useState<string>(
    studentProfile?.domainGroup ?? RESEARCH_DOMAINS[0]
  );
  const [interests, setInterests] = useState<string>(
    studentProfile?.interests ?? 'NLP, Transformers, RAG'
  );
  const [choice1, setChoice1] = useState<string>(
    studentProfile?.choices[0] ?? defaultGuides[0] ?? ''
  );
  const [choice2, setChoice2] = useState<string>(
    studentProfile?.choices[1] ?? defaultGuides[1] ?? ''
  );
  const [choice3, setChoice3] = useState<string>(
    studentProfile?.choices[2] ?? defaultGuides[2] ?? ''
  );
  const [linkedStudentId, setLinkedStudentId] = useState<string>(
    studentProfile?.linkedStudentId ? String(studentProfile.linkedStudentId) : ''
  );

  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (studentProfile) {
      setName(studentProfile.name);
      setCgpa(studentProfile.cgpa.toFixed(1));
      setDomainGroup(studentProfile.domainGroup);
      setInterests(studentProfile.interests);
      setChoice1(studentProfile.choices[0]);
      setChoice2(studentProfile.choices[1]);
      setChoice3(studentProfile.choices[2]);
      setLinkedStudentId(
        studentProfile.linkedStudentId ? String(studentProfile.linkedStudentId) : ''
      );
    } else if (user?.displayName) {
      setName((prev) => prev || user.displayName || '');
    }
  }, [studentProfile, user]);

  const handleLoadCohortPreset = (rawId: string) => {
    setLinkedStudentId(rawId);
    if (!rawId) return;
    const found = INITIAL_STUDENTS.find((s) => s.id === Number(rawId));
    if (found) {
      setName(found.name);
      setCgpa(found.cgpa.toFixed(1));
      setDomainGroup(found.domainGroup);
      setInterests(found.interests);
      setChoice1(found.choices[0]);
      setChoice2(found.choices[1]);
      setChoice3(found.choices[2]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const cleanName = name.trim().slice(0, 100);
    const parsedCgpa = Number(cgpa);
    const cleanInterests = interests.trim().slice(0, 200);

    if (cleanName.length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (Number.isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 10) {
      setFormError('CGPA must be between 0.0 and 10.0.');
      return;
    }
    if (cleanInterests.length < 2) {
      setFormError('Please enter at least one research interest or project keyword.');
      return;
    }
    if (!choice1 || !choice2 || !choice3) {
      setFormError('Please select all 3 ranked faculty advisor preferences.');
      return;
    }
    if (new Set([choice1, choice2, choice3]).size < 3) {
      setFormError('Please choose 3 distinct faculty advisors for your ranked preferences.');
      return;
    }

    setFormError(null);
    setSaveSuccess(null);
    setIsSaving(true);

    const keywords = parseKeywordList(cleanInterests, domainGroup);
    const path = `studentProfiles/${user.uid}`;
    const parsedLinkedId = linkedStudentId ? Number(linkedStudentId) : undefined;

    const localProfile: StudentPersonalProfile = {
      uid: user.uid,
      name: cleanName,
      cgpa: Math.round(parsedCgpa * 10) / 10,
      domainGroup,
      interests: cleanInterests,
      interestKeywords: keywords,
      choices: [choice1, choice2, choice3],
      ...(parsedLinkedId && !Number.isNaN(parsedLinkedId)
        ? { linkedStudentId: parsedLinkedId }
        : {}),
    };

    try {
      const ref = doc(db, 'studentProfiles', user.uid);
      if (studentProfile) {
        const updatePayload: Record<string, unknown> = {
          name: localProfile.name,
          cgpa: localProfile.cgpa,
          domainGroup: localProfile.domainGroup,
          interests: localProfile.interests,
          interestKeywords: localProfile.interestKeywords,
          choices: localProfile.choices,
          updatedAt: serverTimestamp(),
        };
        if (localProfile.linkedStudentId) {
          updatePayload.linkedStudentId = localProfile.linkedStudentId;
        }
        await updateDoc(ref, updatePayload);
      } else {
        const createPayload: Record<string, unknown> = {
          uid: user.uid,
          name: localProfile.name,
          cgpa: localProfile.cgpa,
          domainGroup: localProfile.domainGroup,
          interests: localProfile.interests,
          interestKeywords: localProfile.interestKeywords,
          choices: localProfile.choices,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (localProfile.linkedStudentId) {
          createPayload.linkedStudentId = localProfile.linkedStudentId;
        }
        await setDoc(ref, createPayload);
      }
      onSaveLocalPreview?.(localProfile);
      setSaveSuccess('Student profile saved. Your live AI placement has been recalculated.');
    } catch (error) {
      handleFirestoreError(
        error,
        studentProfile ? OperationType.UPDATE : OperationType.CREATE,
        path
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!authReady) {
    return (
      <div className="bg-white border border-[#BDC9C6] rounded p-8 text-[14px] text-[#3E4947]">
        Loading your student portal...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-white border border-[#BDC9C6] rounded p-8 max-w-2xl mx-auto flex flex-col gap-5">
        <div className="flex items-start gap-3.5">
          <GraduationCap className="w-6 h-6 text-[#005C55] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex flex-col gap-1.5">
            <h1 className="font-[family-name:var(--font-headline)] text-[22px] leading-[28px] font-bold text-[#181C1C]">
              Sign in to access your Student Profile
            </h1>
            <p className="text-[14px] leading-[21px] text-[#3E4947]">
              Your academic profile, CGPA, and ranked Top-3 advisor preferences are securely stored per account. Sign in with Google to edit your profile and view your live AI match result.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => signInWithGoogle()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-[#005C55] text-white text-[13px] leading-[18px] font-semibold hover:bg-[#0F766E] cursor-pointer"
          >
            <LogIn className="w-4 h-4" aria-hidden="true" />
            <span>Continue with Google</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-[#F1F4F3] border border-[#BDC9C6] text-[13px] leading-[18px] font-semibold text-[#181C1C] hover:bg-[#EBEFED] cursor-pointer"
          >
            <span>Open Login &amp; Role Portal</span>
          </button>
        </div>
      </div>
    );
  }

  const { pInt, pPref, pBal } = normalizeWeights(weights);
  const sortedFaculty = [...facultyList].sort((a, b) => {
    if (a.domainGroup === domainGroup && b.domainGroup !== domainGroup) return -1;
    if (b.domainGroup === domainGroup && a.domainGroup !== domainGroup) return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[12px] leading-[16px] font-semibold text-[#005C55]">
            Student Personal Portal
          </span>
          <h1 className="font-[family-name:var(--font-display)] text-[26px] leading-[32px] font-bold text-[#181C1C]">
            Academic Profile &amp; Advisor Match
          </h1>
        </div>
        <div className="text-[12px] leading-[16px] text-[#3E4947] tabular-nums">
          Active Cohort Weights: {pInt}% Interest · {pPref}% Preference · {pBal}% Balance
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Student Profile Editor */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#BDC9C6] rounded p-6 flex flex-col gap-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#BDC9C6]/70">
            <h2 className="font-[family-name:var(--font-headline)] text-[17px] leading-[22px] font-semibold text-[#181C1C]">
              Student Details &amp; Preferences
            </h2>
            <span className="text-[12px] text-[#3E4947]">
              Changes sync to Firestore and recalculate your match
            </span>
          </div>

          {formError && (
            <div
              role="alert"
              className="p-3 rounded bg-[#FFDAD6] border border-[#B80938]/40 text-[13px] text-[#410002]"
            >
              {formError}
            </div>
          )}

          {saveSuccess && (
            <div className="p-3 rounded bg-[#E0F2F1] border border-[#005C55]/30 text-[13px] text-[#004E48] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{saveSuccess}</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="student-cohort-preset"
              className="text-[13px] leading-[18px] font-semibold text-[#181C1C]"
            >
              Adopt Cohort Student Entry (Optional)
            </label>
            <select
              id="student-cohort-preset"
              value={linkedStudentId}
              onChange={(e) => handleLoadCohortPreset(e.target.value)}
              className="px-3 py-2 rounded border border-[#BDC9C6] bg-white text-[13px] text-[#181C1C] focus:outline-2 focus:outline-[#005C55]"
            >
              <option value="">Personal Profile (Separate Cohort Entry)</option>
              {INITIAL_STUDENTS.slice(0, 40).map((s) => (
                <option key={s.id} value={String(s.id)}>
                  #{s.id} · {s.name} ({s.domainGroup}, CGPA {s.cgpa.toFixed(1)})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor="student-full-name"
                className="text-[13px] leading-[18px] font-semibold text-[#181C1C]"
              >
                Full Name
              </label>
              <input
                id="student-full-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-3 py-2 rounded border border-[#BDC9C6] bg-white text-[13px] text-[#181C1C] focus:outline-2 focus:outline-[#005C55]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="student-cgpa"
                className="text-[13px] leading-[18px] font-semibold text-[#181C1C]"
              >
                CGPA (0–10)
              </label>
              <input
                id="student-cgpa"
                type="number"
                step="0.1"
                min="0"
                max="10"
                required
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                className="px-3 py-2 rounded border border-[#BDC9C6] bg-white text-[13px] font-mono tabular-nums text-[#181C1C] focus:outline-2 focus:outline-[#005C55]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="student-domain"
                className="text-[13px] leading-[18px] font-semibold text-[#181C1C]"
              >
                Primary Research Domain
              </label>
              <select
                id="student-domain"
                value={domainGroup}
                onChange={(e) => setDomainGroup(e.target.value)}
                className="px-3 py-2 rounded border border-[#BDC9C6] bg-white text-[13px] text-[#181C1C] focus:outline-2 focus:outline-[#005C55]"
              >
                {RESEARCH_DOMAINS.map((domain) => (
                  <option key={domain} value={domain}>
                    {domain}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="student-interests"
                className="text-[13px] leading-[18px] font-semibold text-[#181C1C]"
              >
                Project Topics &amp; Keywords
              </label>
              <input
                id="student-interests"
                type="text"
                required
                minLength={2}
                maxLength={200}
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                placeholder="e.g. NLP, RAG, LLM Alignment"
                className="px-3 py-2 rounded border border-[#BDC9C6] bg-white text-[13px] text-[#181C1C] focus:outline-2 focus:outline-[#005C55]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2 border-t border-[#BDC9C6]/70">
            <span className="text-[13px] leading-[18px] font-semibold text-[#181C1C]">
              Ranked Faculty Guide Preferences
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: '1st Choice', id: 'choice-1', val: choice1, set: setChoice1 },
                { label: '2nd Choice', id: 'choice-2', val: choice2, set: setChoice2 },
                { label: '3rd Choice', id: 'choice-3', val: choice3, set: setChoice3 },
              ].map((slot) => (
                <div key={slot.id} className="flex flex-col gap-1.5">
                  <label
                    htmlFor={slot.id}
                    className="text-[12px] leading-[16px] font-semibold text-[#3E4947]"
                  >
                    {slot.label}
                  </label>
                  <select
                    id={slot.id}
                    value={slot.val}
                    onChange={(e) => slot.set(e.target.value)}
                    className="px-3 py-2 rounded border border-[#BDC9C6] bg-white text-[13px] text-[#181C1C] focus:outline-2 focus:outline-[#005C55]"
                  >
                    {sortedFaculty.map((f) => (
                      <option key={f.id} value={f.name}>
                        {f.name} ({f.domainGroup})
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#005C55] text-white text-[13px] leading-[18px] font-semibold hover:bg-[#0F766E] transition-colors cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>
                {isSaving ? 'Saving Profile...' : 'Save Profile & Update Match'}
              </span>
            </button>
          </div>
        </form>

        {/* Right: Live AI Match Result Card */}
        <aside className="lg:col-span-5 bg-white border border-[#BDC9C6] rounded p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#BDC9C6]/70">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#005C55]" aria-hidden="true" />
              <h2 className="font-[family-name:var(--font-headline)] text-[17px] leading-[22px] font-semibold text-[#181C1C]">
                Your Live AI Allocation
              </h2>
            </div>
            {myAllocation && (
              <span
                className={`text-[12px] font-semibold tabular-nums ${
                  myAllocation.status === 'weak'
                    ? 'text-[#B80938]'
                    : 'text-[#005C55]'
                }`}
              >
                Score: {myAllocation.score}%
              </span>
            )}
          </div>

          {!myAllocation ? (
            <div className="p-4 rounded bg-[#F1F4F3] border border-[#BDC9C6] text-[13px] leading-[19px] text-[#3E4947]">
              Save your student profile on the left to enter the live allocation run and view your matched faculty advisor and score breakdown.
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="p-4 rounded bg-[#F1F4F3] border border-[#BDC9C6] flex flex-col gap-1.5">
                <span className="text-[12px] leading-[16px] font-semibold text-[#3E4947]">
                  Assigned Faculty Guide
                </span>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-[family-name:var(--font-headline)] text-[19px] leading-[24px] font-bold text-[#181C1C]">
                    {myAllocation.assignedGuideName ?? myAllocation.guide}
                  </span>
                  {myAllocation.status === 'weak' ? (
                    <AlertTriangle className="w-5 h-5 text-[#B80938] shrink-0" aria-hidden="true" />
                  ) : (
                    <Award className="w-5 h-5 text-[#005C55] shrink-0" aria-hidden="true" />
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[12px] leading-[16px] text-[#3E4947] tabular-nums">
                  <span>{myAllocation.choiceRank}</span>
                  <span aria-hidden="true">·</span>
                  <span>{myAllocation.guideSlots}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] leading-[16px] font-semibold text-[#181C1C]">
                  Plain-English AI Reasoning
                </span>
                <p className="text-[13px] leading-[19px] text-[#3E4947]">
                  {myAllocation.reason}
                </p>
              </div>

              <div className="flex flex-col gap-2.5 pt-2 border-t border-[#BDC9C6]/70">
                <span className="text-[12px] leading-[16px] font-semibold text-[#181C1C]">
                  Weighted Score Breakdown
                </span>
                {[
                  {
                    label: `Topic Interest Fit (${pInt}% weight)`,
                    value: myAllocation.breakdown.interest,
                  },
                  {
                    label: `Preference Rank (${pPref}% weight)`,
                    value: myAllocation.breakdown.preference,
                  },
                  {
                    label: `Advisor Load Balance (${pBal}% weight)`,
                    value: myAllocation.breakdown.balance,
                  },
                ].map((metric) => (
                  <div key={metric.label} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[12px] text-[#3E4947] tabular-nums">
                      <span>{metric.label}</span>
                      <span className="font-mono font-semibold text-[#181C1C]">
                        {metric.value}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#E1E5E4] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#005C55] rounded-full"
                        style={{ width: `${metric.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
