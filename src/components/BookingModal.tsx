import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  X,
} from 'lucide-react';
import { Booking, Member, SkillOffer, TimeSlot } from '../types/skillswap';
import {
  getOfferFutureSlots,
  isSlotOccupied,
  MAX_ACTIVE_BOOKINGS,
} from '../logic/skillswapEngine';
import {
  formatCreditsLabel,
  formatRelativeWindow,
  formatSessionDate,
  formatSessionTime,
} from '../logic/formatters';

export interface BookingConfirmationData {
  booking: Booking;
  updatedBalance: number;
}

interface BookingModalProps {
  offer: SkillOffer | null;
  activeMember: Member;
  activeBalance: number;
  activeBookedCount: number;
  bookings: Booking[];
  now: Date;
  confirmation: BookingConfirmationData | null;
  errorMessage: string | null;
  onConfirmBooking: (offerId: string, slotId: string) => void;
  onGoToSessions?: () => void;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  offer,
  activeMember,
  activeBalance,
  activeBookedCount,
  bookings,
  now,
  confirmation,
  errorMessage,
  onConfirmBooking,
  onGoToSessions,
  onClose,
}) => {
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');

  const futureSlots: TimeSlot[] = useMemo(() => {
    if (!offer) return [];
    return getOfferFutureSlots(offer, now);
  }, [offer, now]);

  const effectiveSlotId = useMemo(() => {
    if (
      selectedSlotId &&
      futureSlots.some((s) => s.id === selectedSlotId && !isSlotOccupied(s.id, bookings))
    ) {
      return selectedSlotId;
    }
    const firstOpen = futureSlots.find((s) => !isSlotOccupied(s.id, bookings));
    return firstOpen ? firstOpen.id : '';
  }, [selectedSlotId, futureSlots, bookings]);

  if (!offer && !confirmation) return null;

  const hasInsufficientCredits = offer ? activeBalance < offer.creditCost : false;
  const reachedBookingLimit = activeBookedCount >= MAX_ACTIVE_BOOKINGS;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E2E8F0] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#FAFBFE] shrink-0">
          <div>
            <h2
              id="booking-modal-title"
              className="font-display text-lg font-bold text-[#0F172A]"
            >
              {confirmation ? 'Booking Confirmed' : 'Book Skill Session'}
            </h2>
            {!confirmation && offer && (
              <p className="text-xs text-[#475569] mt-0.5">
                {offer.category} · {offer.level} · {offer.duration} min
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="text-[#64748B] hover:text-[#0F172A] p-1 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto">
          {confirmation ? (
            <div className="p-6 space-y-5">
              <div className="flex items-start gap-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3">
                <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#065F46]">
                    Session reserved and credits placed in escrow
                  </p>
                  <p className="text-xs text-[#047857] mt-0.5">
                    Mentor receives credits once the session starts and is marked completed.
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm border-t border-b border-[#E2E8F0] py-4">
                <div>
                  <dt className="text-xs text-[#64748B]">Booking ID</dt>
                  <dd className="font-mono font-semibold text-[#0F172A] mt-0.5 tabular-nums">
                    {confirmation.booking.id}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B]">Updated Wallet Balance</dt>
                  <dd className="font-mono font-semibold text-[#059669] mt-0.5 tabular-nums">
                    {formatCreditsLabel(confirmation.updatedBalance)}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-[#64748B]">Skill Session</dt>
                  <dd className="font-semibold text-[#0F172A] mt-0.5">
                    {confirmation.booking.skillTitle}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B]">Mentor</dt>
                  <dd className="text-[#0F172A] mt-0.5">{confirmation.booking.mentorName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B]">Credit Cost</dt>
                  <dd className="font-mono font-semibold text-[#0F766E] mt-0.5 tabular-nums">
                    -{formatCreditsLabel(confirmation.booking.credits)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B]">Session Date</dt>
                  <dd className="text-[#0F172A] mt-0.5">
                    {formatSessionDate(confirmation.booking.startTime)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B]">Start Time &amp; Duration</dt>
                  <dd className="font-mono text-[#0F172A] mt-0.5 tabular-nums">
                    {formatSessionTime(confirmation.booking.startTime)} ·{' '}
                    {confirmation.booking.duration}m
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                {onGoToSessions && (
                  <button
                    type="button"
                    onClick={onGoToSessions}
                    className="px-4 py-2 text-sm font-medium text-[#0F172A] bg-[#F6F7FB] hover:bg-[#EEF2F7] border border-[#E2E8F0] rounded-xl transition-all duration-150 whitespace-nowrap shrink-0"
                  >
                    View My Sessions
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#0D625B] hover:to-[#0F766E] rounded-xl shadow-sm shadow-teal-700/20 transition-all duration-150 whitespace-nowrap shrink-0"
                >
                  Done
                </button>
              </div>
            </div>
          ) : offer ? (
            <div className="p-6 space-y-5">
              <div className="space-y-1.5">
                <h3 className="font-display text-base font-bold text-[#0F172A]">
                  {offer.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">{offer.description}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 text-xs text-[#475569]">
                  <span>
                    Mentor: <strong className="text-[#0F172A]">{offer.mentorName}</strong>
                  </span>
                  <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                  <span className="font-mono tabular-nums font-semibold text-[#0F766E]">
                    Cost: {formatCreditsLabel(offer.creditCost)}
                  </span>
                  <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      hasInsufficientCredits ? 'text-[#DC2626]' : 'text-[#059669]'
                    }`}
                  >
                    Your Balance: {formatCreditsLabel(activeBalance)}
                  </span>
                </div>
              </div>

              {(errorMessage || hasInsufficientCredits || reachedBookingLimit) && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-sm text-[#991B1B]"
                >
                  <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {errorMessage ??
                      (hasInsufficientCredits
                        ? `Insufficient credits: you need ${formatCreditsLabel(
                            offer.creditCost
                          )}, but only have ${formatCreditsLabel(activeBalance)}.`
                        : `Active booking limit reached (${activeBookedCount}/${MAX_ACTIVE_BOOKINGS} Booked sessions).`)}
                  </span>
                </div>
              )}

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-[#0F172A]">
                    Select an available time slot (next 7 days)
                  </label>
                  <span className="text-xs text-[#475569] tabular-nums">
                    {futureSlots.filter((s) => !isSlotOccupied(s.id, bookings)).length} open of{' '}
                    {futureSlots.length}
                  </span>
                </div>

                {futureSlots.length === 0 ? (
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-6 text-center text-sm text-[#475569]">
                    No upcoming slots are available for this offer.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {futureSlots.map((slot) => {
                      const occupied = isSlotOccupied(slot.id, bookings);
                      const selected = effectiveSlotId === slot.id && !occupied;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          disabled={occupied}
                          onClick={() => setSelectedSlotId(slot.id)}
                          className={`w-full flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150 ${
                            occupied
                              ? 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] cursor-not-allowed'
                              : selected
                                ? 'bg-[#F0FDFA] border-[#0F766E] ring-1 ring-[#0F766E]/20 text-[#0F172A]'
                                : 'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#0D9488] hover:bg-[#FAFBFE]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Calendar
                              className={`w-4 h-4 shrink-0 ${
                                occupied
                                  ? 'text-[#64748B]'
                                  : selected
                                    ? 'text-[#0F766E]'
                                    : 'text-[#475569]'
                              }`}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-medium truncate">
                                {formatSessionDate(slot.startTime)}
                              </div>
                              <div className="text-xs font-mono text-[#475569] tabular-nums flex items-center gap-1.5">
                                <Clock className="w-3 h-3" aria-hidden="true" />
                                <span>{formatSessionTime(slot.startTime)}</span>
                                <span aria-hidden="true">·</span>
                                <span>{formatRelativeWindow(slot.startTime, now)}</span>
                              </div>
                            </div>
                          </div>

                          <span
                            className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                              occupied
                                ? 'text-[#D97706]'
                                : selected
                                  ? 'text-[#0F766E]'
                                  : 'text-[#475569]'
                            }`}
                          >
                            {occupied ? 'Occupied' : selected ? 'Selected' : 'Available'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E2E8F0]">
                <div className="flex items-center gap-1.5 text-xs text-[#475569]">
                  <Coins className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                  <span>Booking as {activeMember.name}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-sm font-medium text-[#475569] hover:text-[#0F172A] bg-white hover:bg-[#F6F7FB] border border-[#CBD5E1] rounded-xl transition-all duration-150 whitespace-nowrap shrink-0"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!effectiveSlotId}
                    onClick={() => onConfirmBooking(offer.id, effectiveSlotId)}
                    className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#0D625B] hover:to-[#0F766E] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-sm shadow-teal-700/20 transition-all duration-150 whitespace-nowrap shrink-0"
                  >
                    Confirm Booking ({formatCreditsLabel(offer.creditCost)})
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
