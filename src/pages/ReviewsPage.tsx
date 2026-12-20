import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  LogIn,
  MessageSquare,
  Send,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react';
import {
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
} from '../firebase';
import {
  PageRoute,
  ReviewAuthorRole,
  ReviewCategory,
  ReviewRecord,
  ReviewStatus,
  UserAccount,
} from '../types';

interface ReviewsPageProps {
  user: User | null;
  authReady: boolean;
  userAccount: UserAccount | null;
  isCoordinator: boolean;
  reviews: ReviewRecord[];
  onNavigate: (page: PageRoute) => void;
}

const ALL_CATEGORIES: ReviewCategory[] = [
  'Match Quality',
  'Workload Balance',
  'Preference Accuracy',
  'Coordinator Audit',
  'General Feedback',
];

const USER_CATEGORIES: ReviewCategory[] = [
  'Match Quality',
  'Workload Balance',
  'Preference Accuracy',
  'General Feedback',
];

function formatRoleLabel(role: ReviewAuthorRole): string {
  if (role === 'coordinator') return 'Main Coordinator';
  if (role === 'faculty') return 'Faculty Advisor';
  return 'Student';
}

function getStatusBadgeClasses(status: ReviewStatus): string {
  if (status === 'resolved') return 'bg-[#DCFCE7] text-[#14532D]';
  if (status === 'reviewed') return 'bg-[#E0F2F1] text-[#004E48]';
  return 'bg-[#FEF3C7] text-[#78350F]';
}

function getStatusLabel(status: ReviewStatus): string {
  if (status === 'resolved') return 'Resolved';
  if (status === 'reviewed') return 'Reviewed';
  return 'Pending';
}

export const ReviewsPage: React.FC<ReviewsPageProps> = ({
  user,
  authReady,
  userAccount,
  isCoordinator,
  reviews,
  onNavigate,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [category, setCategory] = useState<ReviewCategory>(
    isCoordinator ? 'Coordinator Audit' : 'Match Quality'
  );
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<'all' | ReviewStatus>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | ReviewAuthorRole>('all');

  // Non-admin inline editing of pending reviews
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState<number>(5);
  const [editCategory, setEditCategory] = useState<ReviewCategory>('Match Quality');
  const [editComment, setEditComment] = useState<string>('');

  // Coordinator moderation drafts keyed by review ID
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [moderatingId, setModeratingId] = useState<string | null>(null);

  const sortedReviews = useMemo(() => {
    return [...reviews].sort(
      (a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0)
    );
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    return sortedReviews.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (isCoordinator && roleFilter !== 'all' && r.authorRole !== roleFilter) {
        return false;
      }
      return true;
    });
  }, [sortedReviews, statusFilter, roleFilter, isCoordinator]);

  const metrics = useMemo(() => {
    const total = reviews.length;
    const pending = reviews.filter((r) => r.status === 'pending').length;
    const resolved = reviews.filter((r) => r.status === 'resolved').length;
    const avg =
      total > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1)
        : '—';
    return { total, pending, resolved, avg };
  }, [reviews]);

  if (!authReady) {
    return (
      <div className="bg-white border border-[#BDC9C6] rounded p-8 text-[14px] text-[#3E4947]">
        Loading reviews portal...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-white border border-[#BDC9C6] rounded p-8 max-w-2xl mx-auto flex flex-col gap-5">
        <div className="flex items-start gap-3.5">
          <MessageSquare className="w-6 h-6 text-[#005C55] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex flex-col gap-1.5">
            <h1 className="font-[family-name:var(--font-headline)] text-[22px] leading-[28px] font-bold text-[#181C1C]">
              Sign in to access AcadLink Reviews
            </h1>
            <p className="text-[14px] leading-[21px] text-[#3E4947]">
              Submit feedback on your advisor match quality, fairness weights, or capacity balance—and track responses directly from the Main Coordinator.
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
            <span>Open Sign-In Portal</span>
          </button>
        </div>
      </div>
    );
  }

  const canSubmit = isCoordinator || Boolean(userAccount?.role);
  const effectiveAuthorRole: ReviewAuthorRole = isCoordinator
    ? 'coordinator'
    : userAccount?.role ?? 'student';
  const effectiveAuthorName = (
    userAccount?.displayName ??
    user.displayName ??
    (isCoordinator ? 'Main Coordinator' : 'AcadLink Member')
  )
    .trim()
    .slice(0, 100);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) {
      setFormError('Please select your Student or Faculty role in the Sign-In portal before posting a review.');
      return;
    }

    const cleanComment = comment.trim().slice(0, 500);
    if (cleanComment.length < 5) {
      setFormError('Please write at least 5 characters in your review comment.');
      return;
    }
    const cleanRating = Math.max(1, Math.min(5, Math.round(rating)));

    setFormError(null);
    setFormSuccess(null);
    setIsSubmitting(true);

    try {
      await addDoc(collection(db, 'reviews'), {
        authorUid: user.uid,
        authorName: effectiveAuthorName.length >= 2 ? effectiveAuthorName : 'AcadLink Member',
        authorRole: effectiveAuthorRole,
        rating: cleanRating,
        category,
        comment: cleanComment,
        status: isCoordinator ? 'reviewed' : 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setComment('');
      setRating(5);
      setFormSuccess(
        isCoordinator
          ? 'Coordinator audit note published to the review log.'
          : 'Your review was submitted privately to the Main Coordinator.'
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reviews');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveUserEdit = async (review: ReviewRecord) => {
    const cleanComment = editComment.trim().slice(0, 500);
    if (cleanComment.length < 5) {
      setFormError('Edited review comment must be at least 5 characters.');
      return;
    }
    setFormError(null);
    const path = `reviews/${review.id}`;
    try {
      await updateDoc(doc(db, 'reviews', review.id), {
        rating: Math.max(1, Math.min(5, Math.round(editRating))),
        category: editCategory,
        comment: cleanComment,
        updatedAt: serverTimestamp(),
      });
      setEditingId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleCoordinatorModerate = async (
    review: ReviewRecord,
    nextStatus: ReviewStatus
  ) => {
    if (!isCoordinator) return;
    setModeratingId(review.id);
    const path = `reviews/${review.id}`;
    const rawDraft = noteDrafts[review.id] ?? review.coordinatorNote ?? '';
    const cleanNote = rawDraft.trim().slice(0, 500);

    const payload: Record<string, unknown> = {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    };
    if (cleanNote.length >= 1) {
      payload.coordinatorNote = cleanNote;
    }

    try {
      await updateDoc(doc(db, 'reviews', review.id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } finally {
      setModeratingId(null);
    }
  };

  const handleDeleteReview = async (review: ReviewRecord) => {
    const path = `reviews/${review.id}`;
    try {
      await deleteDoc(doc(db, 'reviews', review.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const availableCategories = isCoordinator ? ALL_CATEGORIES : USER_CATEGORIES;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[12px] leading-[16px] font-semibold text-[#005C55]">
            {isCoordinator
              ? 'Main Coordinator · Review & Audit Queue'
              : `${formatRoleLabel(effectiveAuthorRole)} · Private Feedback Portal`}
          </span>
          <h1 className="font-[family-name:var(--font-display)] text-[26px] leading-[32px] font-bold text-[#181C1C]">
            {isCoordinator
              ? 'Cohort Reviews & Coordinator Audit'
              : 'Submit & Track Allocation Reviews'}
          </h1>
        </div>
        <div className="text-[12px] leading-[16px] text-[#3E4947]">
          {isCoordinator
            ? 'Review student & faculty feedback, post responses, and log audit notes.'
            : 'Feedback is strictly isolated between your account and the Main Coordinator.'}
        </div>
      </div>

      {/* Summary Metric Strip */}
      <section
        aria-label="Review Summary"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <div className="bg-white border border-[#BDC9C6] rounded p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-[0.4px] font-semibold text-[#3E4947]">
            {isCoordinator ? 'Total Cohort Reviews' : 'My Submitted Reviews'}
          </span>
          <span className="font-mono text-[22px] leading-[28px] font-bold text-[#181C1C] tabular-nums">
            {metrics.total}
          </span>
        </div>
        <div className="bg-white border border-[#BDC9C6] rounded p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-[0.4px] font-semibold text-[#3E4947]">
            Pending Action
          </span>
          <span className="font-mono text-[22px] leading-[28px] font-bold text-[#78350F] tabular-nums">
            {metrics.pending}
          </span>
        </div>
        <div className="bg-white border border-[#BDC9C6] rounded p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-[0.4px] font-semibold text-[#3E4947]">
            Resolved
          </span>
          <span className="font-mono text-[22px] leading-[28px] font-bold text-[#14532D] tabular-nums">
            {metrics.resolved}
          </span>
        </div>
        <div className="bg-white border border-[#BDC9C6] rounded p-4 flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-[0.4px] font-semibold text-[#3E4947]">
            Average Rating
          </span>
          <span className="font-mono text-[22px] leading-[28px] font-bold text-[#005C55] tabular-nums">
            {metrics.avg} / 5
          </span>
        </div>
      </section>

      {!canSubmit && (
        <div className="p-4 rounded bg-[#FEF3C7]/60 border border-[#78350F]/30 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[13px] leading-[19px] text-[#78350F]">
            Complete your Student or Faculty Advisor role setup before submitting a new review.
          </span>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="px-3.5 py-1.5 rounded bg-[#005C55] text-white text-[12px] font-semibold hover:bg-[#0F766E] cursor-pointer"
          >
            Set Up Role
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Write a Review / Coordinator Audit Note */}
        <form
          onSubmit={handleSubmitReview}
          className="lg:col-span-5 bg-white border border-[#BDC9C6] rounded p-6 flex flex-col gap-4"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-[#BDC9C6]/70">
            {isCoordinator ? (
              <ClipboardCheck className="w-4 h-4 text-[#005C55]" aria-hidden="true" />
            ) : (
              <MessageSquare className="w-4 h-4 text-[#005C55]" aria-hidden="true" />
            )}
            <h2 className="font-[family-name:var(--font-headline)] text-[17px] leading-[22px] font-semibold text-[#181C1C]">
              {isCoordinator ? 'Log Coordinator Audit Review' : 'Write a Review'}
            </h2>
          </div>

          {formError && (
            <div
              role="alert"
              className="p-3 rounded bg-[#FFDAD6] border border-[#B80938]/40 text-[13px] text-[#410002]"
            >
              {formError}
            </div>
          )}

          {formSuccess && (
            <div className="p-3 rounded bg-[#E0F2F1] border border-[#005C55]/30 text-[13px] text-[#004E48] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{formSuccess}</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] leading-[18px] font-semibold text-[#181C1C]">
              Satisfaction Rating
            </span>
            <div className="flex items-center gap-1.5" role="group" aria-label="Rating out of 5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  aria-label={`Rate ${star} out of 5`}
                  aria-pressed={rating === star}
                  onClick={() => setRating(star)}
                  className={`inline-flex items-center justify-center w-9 h-9 rounded border transition-colors cursor-pointer ${
                    star <= rating
                      ? 'bg-[#FEF3C7] border-[#D97706]/50 text-[#B45309]'
                      : 'bg-white border-[#BDC9C6] text-[#6E7977] hover:bg-[#F1F4F3]'
                  }`}
                >
                  <Star
                    className={`w-4 h-4 ${star <= rating ? 'fill-[#D97706]' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              ))}
              <span className="ml-2 font-mono text-[12px] font-semibold text-[#3E4947] tabular-nums">
                {rating} / 5
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="review-category"
              className="text-[13px] leading-[18px] font-semibold text-[#181C1C]"
            >
              Feedback Category
            </label>
            <select
              id="review-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ReviewCategory)}
              className="px-3 py-2 rounded border border-[#BDC9C6] bg-white text-[13px] text-[#181C1C] focus:outline-2 focus:outline-[#005C55]"
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="review-comment"
                className="text-[13px] leading-[18px] font-semibold text-[#181C1C]"
              >
                {isCoordinator ? 'Audit Note / Observations' : 'Your Comments'}
              </label>
              <span className="font-mono text-[11px] text-[#3E4947] tabular-nums">
                {comment.trim().length}/500
              </span>
            </div>
            <textarea
              id="review-comment"
              rows={4}
              required
              minLength={5}
              maxLength={500}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                isCoordinator
                  ? 'Record observations on domain capacity parity, fairness weights, or cycle verification...'
                  : 'Share how well your matched guide or advisee roster aligns with your academic domain and ranked preferences...'
              }
              className="px-3 py-2 rounded border border-[#BDC9C6] bg-white text-[13px] text-[#181C1C] focus:outline-2 focus:outline-[#005C55]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !canSubmit}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-[#005C55] text-white text-[13px] leading-[18px] font-semibold hover:bg-[#0F766E] transition-colors cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>
              {isSubmitting
                ? 'Submitting...'
                : isCoordinator
                ? 'Publish Coordinator Audit'
                : 'Submit Review'}
            </span>
          </button>
        </form>

        {/* Right: Review List & Coordinator Moderation */}
        <section
          aria-label="Submitted Reviews"
          className="lg:col-span-7 flex flex-col gap-4"
        >
          <div className="bg-white border border-[#BDC9C6] rounded p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by status">
              {(['all', 'pending', 'reviewed', 'resolved'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  aria-pressed={statusFilter === st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded border text-[12px] font-semibold capitalize cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#005C55] text-white border-[#005C55]'
                      : 'bg-white text-[#3E4947] border-[#BDC9C6] hover:bg-[#F1F4F3]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {isCoordinator && (
              <div className="flex items-center gap-2">
                <label
                  htmlFor="review-role-filter"
                  className="text-[12px] font-semibold text-[#3E4947]"
                >
                  Author:
                </label>
                <select
                  id="review-role-filter"
                  value={roleFilter}
                  onChange={(e) =>
                    setRoleFilter(e.target.value as 'all' | ReviewAuthorRole)
                  }
                  className="px-2.5 py-1.5 rounded border border-[#BDC9C6] bg-white text-[12px] text-[#181C1C]"
                >
                  <option value="all">All Roles</option>
                  <option value="student">Students</option>
                  <option value="faculty">Faculty</option>
                  <option value="coordinator">Coordinator</option>
                </select>
              </div>
            )}
          </div>

          {filteredReviews.length === 0 ? (
            <div className="bg-white border border-[#BDC9C6] rounded p-8 text-center flex flex-col items-center gap-2">
              <MessageSquare className="w-6 h-6 text-[#6E7977]" aria-hidden="true" />
              <p className="text-[14px] font-semibold text-[#181C1C]">
                No reviews found
              </p>
              <p className="text-[13px] text-[#3E4947] max-w-md">
                {isCoordinator
                  ? 'Reviews submitted by Students, Faculty Advisors, or Coordinator Audits will appear in this queue.'
                  : 'Submit your first review on the left. Once reviewed by the Main Coordinator, their response will appear here.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredReviews.map((review) => {
                const isEditing = editingId === review.id;
                const isOwnPending =
                  review.authorUid === user.uid && review.status === 'pending';
                const noteVal =
                  noteDrafts[review.id] ?? review.coordinatorNote ?? '';

                return (
                  <article
                    key={review.id}
                    className="bg-white border border-[#BDC9C6] rounded p-5 flex flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[14px] leading-[20px] font-semibold text-[#181C1C]">
                            {review.authorName}
                          </span>
                          <span className="text-[12px] text-[#005C55] font-semibold">
                            · {formatRoleLabel(review.authorRole)}
                          </span>
                          <span className="text-[12px] text-[#3E4947]">
                            · {review.category}
                          </span>
                        </div>
                        <div className="flex items-center gap-1" aria-label={`Rated ${review.rating} out of 5`}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= review.rating
                                  ? 'fill-[#D97706] text-[#D97706]'
                                  : 'text-[#BDC9C6]'
                              }`}
                              aria-hidden="true"
                            />
                          ))}
                          <span className="ml-1 font-mono text-[11px] font-semibold text-[#3E4947] tabular-nums">
                            {review.rating}.0
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-sm text-[11px] font-semibold ${getStatusBadgeClasses(
                            review.status
                          )}`}
                        >
                          {getStatusLabel(review.status)}
                        </span>
                        {(isOwnPending || isCoordinator) && (
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(review)}
                            aria-label={`Delete review by ${review.authorName}`}
                            className="p-1.5 rounded border border-[#BDC9C6] text-[#3E4947] hover:text-[#B80938] hover:bg-[#FFDAD6]/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="flex flex-col gap-3 pt-2 border-t border-[#BDC9C6]/60">
                        <div className="flex flex-wrap items-center gap-3">
                          <select
                            aria-label="Edit category"
                            value={editCategory}
                            onChange={(e) =>
                              setEditCategory(e.target.value as ReviewCategory)
                            }
                            className="px-2.5 py-1.5 rounded border border-[#BDC9C6] text-[12px]"
                          >
                            {availableCategories.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                          <select
                            aria-label="Edit rating"
                            value={editRating}
                            onChange={(e) => setEditRating(Number(e.target.value))}
                            className="px-2.5 py-1.5 rounded border border-[#BDC9C6] text-[12px]"
                          >
                            {[5, 4, 3, 2, 1].map((n) => (
                              <option key={n} value={n}>
                                {n} Stars
                              </option>
                            ))}
                          </select>
                        </div>
                        <textarea
                          rows={3}
                          minLength={5}
                          maxLength={500}
                          value={editComment}
                          onChange={(e) => setEditComment(e.target.value)}
                          className="px-3 py-2 rounded border border-[#BDC9C6] text-[13px]"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveUserEdit(review)}
                            className="px-3 py-1.5 rounded bg-[#005C55] text-white text-[12px] font-semibold cursor-pointer"
                          >
                            Save Changes
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1.5 rounded border border-[#BDC9C6] text-[12px] font-semibold text-[#3E4947] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[13px] leading-[20px] text-[#181C1C]">
                        {review.comment}
                      </p>
                    )}

                    {review.coordinatorNote && !isCoordinator && (
                      <div className="p-3 rounded bg-[#F1F4F3] border border-[#BDC9C6] flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#005C55]">
                          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Main Coordinator Response</span>
                        </div>
                        <p className="text-[13px] leading-[19px] text-[#181C1C]">
                          {review.coordinatorNote}
                        </p>
                      </div>
                    )}

                    {!isCoordinator && isOwnPending && !isEditing && (
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(review.id);
                            setEditRating(review.rating);
                            setEditCategory(review.category);
                            setEditComment(review.comment);
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#BDC9C6] text-[12px] font-semibold text-[#3E4947] hover:bg-[#F1F4F3] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Edit Pending Review</span>
                        </button>
                      </div>
                    )}

                    {/* Main Coordinator Moderation Controls */}
                    {isCoordinator && (
                      <div className="pt-3 border-t border-[#BDC9C6]/70 flex flex-col gap-2.5">
                        <label
                          htmlFor={`coord-note-${review.id}`}
                          className="text-[11px] font-semibold uppercase tracking-wider text-[#3E4947]"
                        >
                          Coordinator Response Note
                        </label>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            id={`coord-note-${review.id}`}
                            type="text"
                            maxLength={500}
                            value={noteVal}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({
                                ...prev,
                                [review.id]: e.target.value,
                              }))
                            }
                            placeholder="Write official coordinator response or action note..."
                            className="flex-1 px-3 py-1.5 rounded border border-[#BDC9C6] bg-[#F4F7F9] text-[12px] text-[#181C1C] focus:outline-2 focus:outline-[#005C55]"
                          />
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={moderatingId === review.id}
                              onClick={() =>
                                handleCoordinatorModerate(review, 'reviewed')
                              }
                              className="px-3 py-1.5 rounded bg-[#E0F2F1] text-[#004E48] border border-[#005C55]/30 text-[12px] font-semibold hover:bg-[#CCE8E5] cursor-pointer disabled:opacity-50"
                            >
                              Mark Reviewed
                            </button>
                            <button
                              type="button"
                              disabled={moderatingId === review.id}
                              onClick={() =>
                                handleCoordinatorModerate(review, 'resolved')
                              }
                              className="px-3 py-1.5 rounded bg-[#005C55] text-white text-[12px] font-semibold hover:bg-[#0F766E] cursor-pointer disabled:opacity-50"
                            >
                              Resolve
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
