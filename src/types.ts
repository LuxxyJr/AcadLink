export type UserRole = 'student' | 'faculty';

export type PortalLoginIntent = UserRole | 'coordinator';

export type PageRoute =
  | 'home'
  | 'login'
  | 'student-profile'
  | 'faculty-profile'
  | 'allocations'
  | 'faculty'
  | 'weights'
  | 'reviews';

export type ReviewAuthorRole = 'student' | 'faculty' | 'coordinator';

export type ReviewCategory =
  | 'Match Quality'
  | 'Workload Balance'
  | 'Preference Accuracy'
  | 'Coordinator Audit'
  | 'General Feedback';

export type ReviewStatus = 'pending' | 'reviewed' | 'resolved';

export interface ReviewRecord {
  id: string;
  authorUid: string;
  authorName: string;
  authorRole: ReviewAuthorRole;
  rating: number;
  category: ReviewCategory;
  comment: string;
  status: ReviewStatus;
  coordinatorNote?: string;
  createdAt?: { seconds: number; nanoseconds?: number } | null;
  updatedAt?: { seconds: number; nanoseconds?: number } | null;
}

export type MatchStatus = 'top' | 'moderate' | 'weak';

export type AllocationFilter = 'all' | 'top' | 'weak';

export interface FacultyGuide {
  id: string;
  name: string;
  expertise: string;
  keywords: string[];
  domainGroup: string;
  baseMaxCapacity: number;
  maxCapacity: number;
}

export interface StudentProfile {
  id: number;
  name: string;
  cgpa: number;
  interests: string;
  interestKeywords: string[];
  domainGroup: string;
  choices: [string, string, string];
}

export interface ScoreBreakdown {
  interest: number;
  preference: number;
  balance: number;
  choices: [string, string, string];
}

export interface AllocationRecord {
  id: number;
  student: string;
  cgpa: string;
  interests: string;
  domainGroup: string;
  guide: string;
  assignedGuideName: string | null;
  choiceRank: string;
  guideSlots: string;
  score: number;
  status: MatchStatus;
  reason: string;
  isManualOverride?: boolean;
  isSlotResolved?: boolean;
  breakdown: ScoreBreakdown;
}

export interface FairnessWeights {
  interest: number;
  preference: number;
  balance: number;
}

export interface CohortKPIs {
  totalStudents: number;
  placedCount: number;
  allocationRate: string;
  topTwoCount: number;
  preferenceSatisfaction: string;
  workloadBalance: string;
  overLimitCount: number;
  flaggedCount: number;
  totalSlotsUsed: number;
  totalSlotsAvailable: number;
}

export interface DomainDemandSummary {
  domain: string;
  requested: number;
  slots: number;
  guideCount: number;
  isOversubscribed: boolean;
  unplacedCount: number;
}

export interface UserAccount {
  uid: string;
  displayName: string;
  role: UserRole;
  linkedEntityId?: string;
}

export interface StudentPersonalProfile {
  uid: string;
  name: string;
  cgpa: number;
  domainGroup: string;
  interests: string;
  interestKeywords: string[];
  choices: [string, string, string];
  linkedStudentId?: number;
}

export interface FacultyPersonalProfile {
  uid: string;
  name: string;
  domainGroup: string;
  expertise: string;
  keywords: string[];
  maxCapacity: number;
  linkedFacultyId?: string;
}
