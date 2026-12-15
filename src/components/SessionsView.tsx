import React, { useMemo, useState } from 'react';
import {
  Ban,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Star,
  XCircle,
} from 'lucide-react';
import { Booking, Member } from '../types/skillswap';
import { previewCancellationRefund } from '../logic/skillswapEngine';
import {
  formatCreditsLabel,
  formatRelativeWindow,
  formatSessionDate,
  formatSessionTime,
} from '../logic/formatters';
import { ConfirmDialog } from './ConfirmDialog';

interface SessionsViewProps {
  activeMember: Member;
  bookings: Booking[];
  now: Date;
  onCancelBooking: (bookingId: string) => void;
  onRateBooking: (bookingId: string, rating: number) => void;
  onNavigateMarketplace: () => void;
}

export const SessionsView: React.FC<SessionsViewProps> = ({
  activeMember,
  bookings,
  now,
  onCancelBooking,
  onRateBooking,
  onNavigateMarketplace,
}) => {
  const [roleView, setRoleView] = useState<'learner' | 'mentor'>('learner');
  const [statusFilter, setStatusFilter] = useState<
    'All' | 'Booked' | 'Completed' | 'Cancelled'
  >('All');
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [draftRatings, setDraftRatings] = useState<Record<string, number>>({});

  const visibleBookings = useMemo(() => {
    return bookings
      .filter((b) =>
        roleView === 'learner'
          ? b.learnerId === activeMember.id
          : b.mentorId === activeMember.id
      )
      .filter((b) => statusFilter === 'All' || b.status === statusFilter)
      .sort((a, b) =>
        roleView === 'learner'
          ? new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
          : new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      );
  }, [bookings, activeMember.id, roleView, statusFilter]);

  const cancelPreview = useMemo(() => {
    if (!cancelTarget) return null;
    return previewCancellationRefund(cancelTarget, now);
  }, [cancelTarget, now]);

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    onCancelBooking(cancelTarget.id);
    setCancelTarget(null);
  };

  const activeLearnerCount = bookings.filter(
    (b) => b.learnerId === activeMember.id && b.status === 'Booked'
  ).length;

  return (
    <section aria-labelledby="sessions-heading" className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200/80 text-[#4F46E5] flex items-center justify-center shrink-0 shadow-2xs">
            <CalendarCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1
              id="sessions-heading"
              className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]"
            >
              My Sessions
            </h1>
            <p className="text-sm text-[#475569] mt-0.5">
              Bookings and statuses for{' '}
              <span className="text-[#0F172A] font-semibold">{activeMember.name}</span>. Cancel at
              least 2 hours before start for a 100% refund, or rate completed sessions.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Role Toggle: Learner vs Mentor sessions */}
          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E2E8F0] shadow-2xs"
            role="tablist"
            aria-label="Filter sessions by role"
          >
            <button
              type="button"
              role="tab"
              aria-selected={roleView === 'learner'}
              onClick={() => setRoleView('learner')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 ${
                roleView === 'learner'
                  ? 'bg-gradient-to-r from-[#0F766E] to-[#0D9488] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              As Learner
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={roleView === 'mentor'}
              onClick={() => setRoleView('mentor')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 ${
                roleView === 'mentor'
                  ? 'bg-gradient-to-r from-[#0F766E] to-[#0D9488] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              As Mentor
            </button>
          </div>

          {/* Status Tabs */}
          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E2E8F0] shadow-2xs"
            role="tablist"
            aria-label="Filter sessions by status"
          >
            {(['All', 'Booked', 'Completed', 'Cancelled'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 ${
                  statusFilter === tab
                    ? 'bg-[#0F172A] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Refund policy reference */}
      <div className="rounded-xl bg-white border border-[#E2E8F0] shadow-2xs px-5 py-3 text-xs text-[#475569] flex flex-wrap items-center justify-between gap-2">
        <span>
          Refund Policy: <strong className="text-[#0F172A] font-semibold">&ge; 2 hours</strong>{' '}
          before start = 100% credit refund ·{' '}
          <strong className="text-[#0F172A] font-semibold">&lt; 2 hours</strong> before start = 50%
          refund (rounded down).
        </span>
        <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
          Active Learner Bookings: {activeLearnerCount} / 3
        </span>
      </div>

      {visibleBookings.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs px-6 py-14 text-center space-y-3">
          <p className="font-display text-base font-semibold text-[#0F172A]">
            No {statusFilter === 'All' ? '' : statusFilter.toLowerCase() + ' '}
            {roleView === 'learner' ? 'learner' : 'mentor'} sessions found
          </p>
          <p className="text-sm text-[#475569] max-w-md mx-auto">
            {roleView === 'learner'
              ? 'Browse the Skill Marketplace to book an upcoming session with a peer mentor.'
              : 'Sessions booked by other students on your skill offers will appear here.'}
          </p>
          {roleView === 'learner' && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onNavigateMarketplace}
                className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#0D625B] hover:to-[#0F766E] rounded-xl shadow-sm shadow-teal-700/20 transition-all duration-150 whitespace-nowrap shrink-0"
              >
                Explore Marketplace
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleBookings.map((booking) => {
            const isBooked = booking.status === 'Booked';
            const isCompleted = booking.status === 'Completed';
            const isCancelled = booking.status === 'Cancelled';
            const refundInfo =
              roleView === 'learner' && isBooked
                ? previewCancellationRefund(booking, now)
                : null;
            const selectedStar = draftRatings[booking.id] ?? 5;

            return (
              <article
                key={booking.id}
                className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs hover:shadow-md hover:border-[#CBD5E1] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-all duration-150"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs">
                    <span
                      className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-lg border ${
                        isBooked
                          ? 'bg-[#F0FDFA] border-[#99F6E4]/80 text-[#0F766E]'
                          : isCompleted
                            ? 'bg-emerald-50 border-emerald-200/80 text-[#059669]'
                            : 'bg-[#F1F5F9] border-[#CBD5E1]/80 text-[#475569]'
                      }`}
                    >
                      {isBooked && <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                      {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                      {isCancelled && <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                      <span>{booking.status}</span>
                    </span>
                    <span className="font-mono text-[#64748B] tabular-nums">{booking.id}</span>
                    <span aria-hidden="true" className="text-[#CBD5E1]">
                      ·
                    </span>
                    <span className="font-medium text-[#475569]">{booking.category}</span>
                  </div>

                  <h2 className="font-display text-base font-bold text-[#0F172A]">
                    {booking.skillTitle}
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#475569]">
                    <span>
                      {roleView === 'learner'
                        ? `Mentor: ${booking.mentorName}`
                        : `Learner: ${booking.learnerName}`}
                    </span>
                    <span aria-hidden="true" className="text-[#CBD5E1]">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#0F172A] font-medium">
                      <Calendar className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                      <span>{formatSessionDate(booking.startTime)}</span>
                    </span>
                    <span className="font-mono tabular-nums text-[#0F172A]">
                      {formatSessionTime(booking.startTime)} ({booking.duration} min)
                    </span>
                    <span className="text-[#64748B]">
                      ({formatRelativeWindow(booking.startTime, now)})
                    </span>
                    <span aria-hidden="true" className="text-[#CBD5E1]">
                      ·
                    </span>
                    <span className="font-mono font-semibold text-[#0F766E] tabular-nums">
                      {formatCreditsLabel(booking.credits)}
                    </span>
                  </div>

                  {isCancelled && booking.refundAmount !== null && (
                    <p className="text-xs text-[#475569]">
                      Cancelled · Refunded{' '}
                      <span className="font-mono font-semibold text-[#0F766E] tabular-nums">
                        {formatCreditsLabel(booking.refundAmount)}
                      </span>
                    </p>
                  )}
                </div>

                {/* Right-hand Actions */}
                <div className="flex flex-wrap items-center gap-3 shrink-0 border-t lg:border-t-0 border-[#E2E8F0] pt-3 lg:pt-0">
                  {roleView === 'learner' && isBooked && refundInfo && (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs text-[#475569] tabular-nums">
                        {refundInfo.isFullRefund
                          ? `Eligible for full refund (${refundInfo.refundAmount})`
                          : `< 2h window: ${refundInfo.refundAmount} credit refund`}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCancelTarget(booking)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#DC2626] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
                      >
                        <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Cancel Booking</span>
                      </button>
                    </div>
                  )}

                  {roleView === 'learner' && isCompleted && booking.rating === null && (
                    <div className="flex flex-wrap items-center gap-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3.5 py-2">
                      <span className="text-xs text-[#0F172A] font-semibold">Rate session:</span>
                      <div className="flex items-center gap-1" role="group" aria-label="Select rating">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() =>
                              setDraftRatings((prev) => ({ ...prev, [booking.id]: star }))
                            }
                            aria-label={`${star} star${star === 1 ? '' : 's'}`}
                            className="p-0.5 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D97706] rounded"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                star <= selectedStar
                                  ? 'text-[#D97706] fill-[#D97706]'
                                  : 'text-[#CBD5E1]'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRateBooking(booking.id, selectedStar)}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#0D625B] hover:to-[#0F766E] rounded-lg shadow-2xs transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
                      >
                        Submit ({selectedStar}/5)
                      </button>
                    </div>
                  )}

                  {isCompleted && booking.rating !== null && (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] rounded-xl px-3 py-2">
                      <Star className="w-3.5 h-3.5 text-[#D97706] fill-[#D97706]" aria-hidden="true" />
                      <span className="font-mono tabular-nums">
                        Rated {booking.rating} / 5
                      </span>
                    </div>
                  )}

                  {roleView === 'mentor' && isBooked && (
                    <span className="text-xs text-[#64748B] font-medium">
                      Manage completion in Mentor Desk
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Booked Session"
        description={
          cancelTarget
            ? `Are you sure you want to cancel "${cancelTarget.skillTitle}" with ${cancelTarget.mentorName}?`
            : ''
        }
        details={
          cancelTarget && cancelPreview
            ? [
                `Booking ID: ${cancelTarget.id}`,
                `Original Cost: ${formatCreditsLabel(cancelTarget.credits)}`,
                `Refund Policy: ${
                  cancelPreview.isFullRefund
                    ? 'At least 2 hours before start (100%)'
                    : 'Under 2 hours before start (50% rounded down)'
                }`,
                `Credits Returned to Wallet: +${formatCreditsLabel(cancelPreview.refundAmount)}`,
              ]
            : undefined
        }
        confirmLabel={
          cancelPreview
            ? `Confirm Cancel (+${cancelPreview.refundAmount} Refund)`
            : 'Confirm Cancel'
        }
        cancelLabel="Keep Session"
        tone="danger"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </section>
  );
};
