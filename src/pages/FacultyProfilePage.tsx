import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  CheckCircle2,
  LogIn,
  Save,
  UserCheck,
  Users,
} from 'lucide-react';
import { INITIAL_FACULTY } from '../data/cohortData';
import {
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
} from '../firebase';
import {
  AllocationRecord,
  FacultyGuide,
  FacultyPersonalProfile,
  PageRoute,
} from '../types';
import { parseKeywordList, RESEARCH_DOMAINS } from '../utils/allocator';

interface FacultyProfilePageProps {
  user: User | null;
  authReady: boolean;
  facultyProfile: FacultyPersonalProfile | null;
  facultyList: FacultyGuide[];
  allocations: AllocationRecord[];
  onNavigate: (page: PageRoute) => void;
  onSaveLocalPreview?: (profile: FacultyPersonalProfile) => void;
}

export const FacultyProfilePage: React.FC<FacultyProfilePageProps> = ({
  user,
  authReady,
  facultyProfile,
  facultyList,
  allocations,
  onNavigate,
  onSaveLocalPreview,
}) => {
  const [name, setName] = useState<string>(
    facultyProfile?.name ?? user?.displayName ?? ''
  );
  const [domainGroup, setDomainGroup] = useState<string>(
    facultyProfile?.domainGroup ?? RESEARCH_DOMAINS[0]
  );
  const [expertise, setExpertise] = useState<string>(
    facultyProfile?.expertise ?? 'NLP, Large Language Models, Information Retrieval'
  );
  const [maxCapacity, setMaxCapacity] = useState<number>(
    facultyProfile?.maxCapacity ?? 6
  );
  const [linkedFacultyId, setLinkedFacultyId] = useState<string>(
    facultyProfile?.linkedFacultyId ?? ''
  );

  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (facultyProfile) {
      setName(facultyProfile.name);
      setDomainGroup(facultyProfile.domainGroup);
      setExpertise(facultyProfile.expertise);
      setMaxCapacity(facultyProfile.maxCapacity);
      setLinkedFacultyId(facultyProfile.linkedFacultyId ?? '');
    } else if (user?.displayName) {
      setName((prev) => prev || user.displayName || '');
    }
  }, [facultyProfile, user]);

  const handleLoadCohortFaculty = (facId: string) => {
    setLinkedFacultyId(facId);
    if (!facId) return;
    const found = INITIAL_FACULTY.find((f) => f.id === facId);
    if (found) {
      setName(found.name);
      setDomainGroup(found.domainGroup);
      setExpertise(found.expertise);
      setMaxCapacity(found.baseMaxCapacity);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const cleanName = name.trim().slice(0, 100);
    const cleanExpertise = expertise.trim().slice(0, 240);
    const cap = Math.max(1, Math.min(30, Math.round(maxCapacity)));

    if (cleanName.length < 2) {
      setFormError('Please enter your advisor name (at least 2 characters).');
      return;
    }
    if (cleanExpertise.length < 2) {
      setFormError('Please enter your research expertise and keywords.');
      return;
    }

    setFormError(null);
    setSaveSuccess(null);
    setIsSaving(true);

    const keywords = parseKeywordList(cleanExpertise, domainGroup);
    const path = `facultyProfiles/${user.uid}`;

    const localProfile: FacultyPersonalProfile = {
      uid: user.uid,
      name: cleanName,
      domainGroup,
      expertise: cleanExpertise,
      keywords,
      maxCapacity: cap,
      ...(linkedFacultyId ? { linkedFacultyId } : {}),
    };

    try {
      const ref = doc(db, 'facultyProfiles', user.uid);
      if (facultyProfile) {
        const updatePayload: Record<string, unknown> = {
          name: localProfile.name,
          domainGroup: localProfile.domainGroup,
          expertise: localProfile.expertise,
          keywords: localProfile.keywords,
          maxCapacity: localProfile.maxCapacity,
          updatedAt: serverTimestamp(),
        };
        if (localProfile.linkedFacultyId) {
          updatePayload.linkedFacultyId = localProfile.linkedFacultyId;
        }
        await updateDoc(ref, updatePayload);
      } else {
        const createPayload: Record<string, unknown> = {
          uid: user.uid,
          name: localProfile.name,
          domainGroup: localProfile.domainGroup,
          expertise: localProfile.expertise,
          keywords: localProfile.keywords,
          maxCapacity: localProfile.maxCapacity,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (localProfile.linkedFacultyId) {
          createPayload.linkedFacultyId = localProfile.linkedFacultyId;
        }
        await setDoc(ref, createPayload);
      }
      onSaveLocalPreview?.(localProfile);
      setSaveSuccess('Faculty profile saved. Advisee roster and capacity bar updated.');
    } catch (error) {
      handleFirestoreError(
        error,
        facultyProfile ? OperationType.UPDATE : OperationType.CREATE,
        path
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!authReady) {
    return (
      <div className="bg-white border border-[#BDC9C6] rounded p-8 text-[14px] text-[#3E4947]">
        Loading your faculty portal...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-white border border-[#BDC9C6] rounded p-8 max-w-2xl mx-auto flex flex-col gap-5">
        <div className="flex items-start gap-3.5">
          <UserCheck className="w-6 h-6 text-[#005C55] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex flex-col gap-1.5">
            <h1 className="font-[family-name:var(--font-headline)] text-[22px] leading-[28px] font-bold text-[#181C1C]">
              Sign in to access your Faculty Profile
            </h1>
            <p className="text-[14px] leading-[21px] text-[#3E4947]">
              Sign in with Google to customize your research keywords, adjust your maximum advisee slot capacity, and view your live matched student roster.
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

  const activeFacultyName = facultyProfile?.name ?? name.trim();
  const matchedGuide = facultyList.find(
    (f) => f.id === linkedFacultyId || f.name === activeFacultyName
  );
  const advisees = matchedGuide
    ? allocations.filter((a) => a.assignedGuideName === matchedGuide.name)
    : [];
  const cap = matchedGuide?.maxCapacity ?? maxCapacity;
  const utilPct = Math.min(100, Math.round((advisees.length / Math.max(1, cap)) * 100));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[12px] leading-[16px] font-semibold text-[#005C55]">
            Faculty Advisor Personal Portal
          </span>
          <h1 className="font-[family-name:var(--font-display)] text-[26px] leading-[32px] font-bold text-[#181C1C]">
            Advisor Profile &amp; Advisee Roster
          </h1>
        </div>
        <div className="text-[12px] leading-[16px] text-[#3E4947] tabular-nums">
          Capacity: {advisees.length}/{cap} slots ({utilPct}% utilized)
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Advisor Settings Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#BDC9C6] rounded p-6 flex flex-col gap-4"
        >
          <h2 className="font-[family-name:var(--font-headline)] text-[17px] leading-[22px] font-semibold text-[#181C1C] pb-3 border-b border-[#BDC9C6]/70">
            Research Focus &amp; Capacity Cap
          </h2>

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
              htmlFor="faculty-cohort-link"
              className="text-[13px] leading-[18px] font-semibold text-[#181C1C]"
            >
              Link to Cohort Faculty Guide (Optional)
            </label>
            <select
              id="faculty-cohort-link"
              value={linkedFacultyId}
              onChange={(e) => handleLoadCohortFaculty(e.target.value)}
              className="px-3 py-2 rounded border border-[#BDC9C6] bg-white text-[13px] text-[#181C1C] focus:outline-2 focus:outline-[#005C55]"
            >
              <option value="">Personal Faculty Entry (Add to Cohort)</option>
              {INITIAL_FACULTY.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} · {f.domainGroup} ({f.baseMaxCapacity} slots)
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="faculty-name"
              className="text-[13px] leading-[18px] font-semibold text-[#181C1C]"
            >
              Faculty Advisor Name
            </label>
            <input
              id="faculty-name"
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
              htmlFor="faculty-domain"
              className="text-[13px] leading-[18px] font-semibold text-[#181C1C]"
            >
              Primary Research Domain
            </label>
            <select
              id="faculty-domain"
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
              htmlFor="faculty-expertise"
              className="text-[13px] leading-[18px] font-semibold text-[#181C1C]"
            >
              Expertise &amp; Topic Keywords
            </label>
            <textarea
              id="faculty-expertise"
              rows={3}
              required
              minLength={2}
              maxLength={240}
              value={expertise}
              onChange={(e) => setExpertise(e.target.value)}
              placeholder="e.g. NLP, Large Language Models, Information Retrieval"
              className="px-3 py-2 rounded border border-[#BDC9C6] bg-white text-[13px] text-[#181C1C] focus:outline-2 focus:outline-[#005C55]"
            />
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <div className="flex items-center justify-between">
              <label
                htmlFor="faculty-capacity"
                className="text-[13px] leading-[18px] font-semibold text-[#181C1C]"
              >
                Max Advisee Capacity
              </label>
              <span className="font-mono text-[13px] font-semibold text-[#005C55] tabular-nums">
                {maxCapacity} students
              </span>
            </div>
            <input
              id="faculty-capacity"
              type="range"
              min={1}
              max={15}
              value={maxCapacity}
              onChange={(e) => setMaxCapacity(Number(e.target.value))}
              className="w-full accent-[#005C55]"
            />
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-[#005C55] text-white text-[13px] leading-[18px] font-semibold hover:bg-[#0F766E] transition-colors cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>
              {isSaving ? 'Saving Profile...' : 'Save Advisor Profile'}
            </span>
          </button>
        </form>

        {/* Right: Capacity & Live Roster */}
        <div className="lg:col-span-7 bg-white border border-[#BDC9C6] rounded p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#BDC9C6]/70">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#005C55]" aria-hidden="true" />
              <h2 className="font-[family-name:var(--font-headline)] text-[17px] leading-[22px] font-semibold text-[#181C1C]">
                Assigned Student Roster
              </h2>
            </div>
            <span className="font-mono text-[12px] font-semibold text-[#181C1C] tabular-nums">
              {advisees.length} / {cap} slots filled
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="h-2.5 bg-[#E1E5E4] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-150 ${
                  utilPct >= 100 ? 'bg-[#B80938]' : 'bg-[#005C55]'
                }`}
                style={{ width: `${utilPct}%` }}
              />
            </div>
            <span className="text-[12px] text-[#3E4947] tabular-nums">
              {cap - advisees.length > 0
                ? `${cap - advisees.length} open slot${cap - advisees.length > 1 ? 's' : ''} remaining under strict zero-overflow cap.`
                : 'At full advisor capacity.'}
            </span>
          </div>

          {!facultyProfile ? (
            <div className="p-4 rounded bg-[#F1F4F3] border border-[#BDC9C6] text-[13px] leading-[19px] text-[#3E4947]">
              Save your advisor profile on the left (or link an existing cohort guide) to view live student assignments matched to your research expertise.
            </div>
          ) : advisees.length === 0 ? (
            <div className="p-4 rounded bg-[#F1F4F3] border border-[#BDC9C6] text-[13px] leading-[19px] text-[#3E4947]">
              No students are currently matched to {matchedGuide?.name ?? activeFacultyName}. Students selecting {domainGroup} or matching your expertise keywords will appear here automatically.
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#BDC9C6] rounded">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F1F4F3] border-b border-[#BDC9C6] text-[11px] uppercase tracking-wider text-[#3E4947]">
                    <th className="py-2.5 px-3 font-semibold">Student</th>
                    <th className="py-2.5 px-3 font-semibold">CGPA</th>
                    <th className="py-2.5 px-3 font-semibold">Interests</th>
                    <th className="py-2.5 px-3 font-semibold">Choice</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#BDC9C6]/60 text-[13px]">
                  {advisees.map((student) => (
                    <tr key={student.id} className="hover:bg-[#F4F7F9]">
                      <td className="py-2.5 px-3 font-semibold text-[#181C1C]">
                        {student.student}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-[#3E4947]">
                        {student.cgpa}
                      </td>
                      <td className="py-2.5 px-3 text-[#3E4947]">
                        {student.interests}
                      </td>
                      <td className="py-2.5 px-3 text-[#3E4947] whitespace-nowrap">
                        {student.choiceRank}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#005C55] tabular-nums">
                        {student.score}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
