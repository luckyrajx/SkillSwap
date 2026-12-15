import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  Clock,
  GraduationCap,
  Plus,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  Booking,
  CreateOfferInput,
  Member,
  SkillLevel,
  SkillOffer,
} from '../types/skillswap';
import {
  ALLOWED_DURATIONS,
  ALLOWED_LEVELS,
  getOfferOpenSlots,
  SKILL_CATEGORIES,
} from '../logic/skillswapEngine';
import {
  formatCreditsLabel,
  formatRating,
  formatRelativeWindow,
  formatSessionDate,
  formatSessionTime,
} from '../logic/formatters';
import { ConfirmDialog } from './ConfirmDialog';

interface MentorDeskViewProps {
  activeMember: Member;
  offers: SkillOffer[];
  bookings: Booking[];
  now: Date;
  onCreateOffer: (input: CreateOfferInput) => { ok: boolean; error?: string };
  onCompleteBooking: (bookingId: string) => void;
}

function defaultTomorrowSlotLocal(baseDate: Date, hoursOffset = 24): string {
  const d = new Date(baseDate.getTime() + hoursOffset * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export const MentorDeskView: React.FC<MentorDeskViewProps> = ({
  activeMember,
  offers,
  bookings,
  now,
  onCreateOffer,
  onCompleteBooking,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(SKILL_CATEGORIES[0]);
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [duration, setDuration] = useState<number>(60);
  const [creditCost, setCreditCost] = useState<number>(2);
  const [description, setDescription] = useState('');
  const [slotInputs, setSlotInputs] = useState<string[]>(() => [
    defaultTomorrowSlotLocal(new Date(), 24),
  ]);
  const [formError, setFormError] = useState<string | null>(null);
  const [completeTarget, setCompleteTarget] = useState<Booking | null>(null);

  const mentorOffers = useMemo(
    () => offers.filter((o) => o.mentorId === activeMember.id),
    [offers, activeMember.id]
  );

  // Ascending session start-time order as required
  const receivedBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.mentorId === activeMember.id)
        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()),
    [bookings, activeMember.id]
  );

  const handleAddSlot = () => {
    const nextOffset = 24 * (slotInputs.length + 1);
    setSlotInputs((prev) => [...prev, defaultTomorrowSlotLocal(now, nextOffset)]);
  };

  const handleUpdateSlot = (index: number, value: string) => {
    setSlotInputs((prev) => prev.map((v, i) => (i === index ? value : v)));
  };

  const handleRemoveSlot = (index: number) => {
    setSlotInputs((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedSlots = slotInputs
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const result = onCreateOffer({
      title,
      category,
      level,
      duration: Number(duration),
      creditCost: Number(creditCost),
      description,
      slotStartTimes: parsedSlots,
    });

    if (!result.ok) {
      setFormError(result.error ?? 'Could not create skill offer.');
      return;
    }

    setTitle('');
    setDescription('');
    setCreditCost(2);
    setDuration(60);
    setLevel('Beginner');
    setSlotInputs([defaultTomorrowSlotLocal(now, 24)]);
  };

  const nowMs = now.getTime();

  const handleCompletionClick = (booking: Booking) => {
    const hasStarted = new Date(booking.startTime).getTime() <= nowMs;
    if (!hasStarted) {
      onCompleteBooking(booking.id);
      return;
    }
    setCompleteTarget(booking);
  };

  return (
    <section aria-labelledby="mentor-heading" className="space-y-6">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200/80 text-[#4F46E5] flex items-center justify-center shrink-0 shadow-2xs">
          <GraduationCap className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h1
            id="mentor-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]"
          >
            Mentor Desk
          </h1>
          <p className="text-sm text-[#475569] mt-0.5">
            Manage offers published by{' '}
            <span className="text-[#0F172A] font-semibold">{activeMember.name}</span>, publish new
            sessions, and release escrowed credits after sessions start.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Create Offer Form */}
        <div className="xl:col-span-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm p-6">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            Publish New Skill Offer
          </h2>
          <p className="text-xs text-[#475569] mt-1">
            Provide a title, description, 30 or 60 minute duration, 1–5 credit cost, and at least
            one future slot within the next 7 days.
          </p>

          <form onSubmit={handleSubmitOffer} noValidate className="mt-5 space-y-4">
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-sm text-[#991B1B]"
              >
                <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label htmlFor="offer-title" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Skill Title
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Graph Algorithms & Dijkstra Walkthrough"
                className="w-full px-3.5 py-2 text-sm bg-[#F6F7FB] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:bg-white focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-all duration-150"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                >
                  Category
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F6F7FB] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-all duration-150"
                >
                  {SKILL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-level"
                  className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                >
                  Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  className="w-full px-3 py-2 text-sm bg-[#F6F7FB] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-all duration-150"
                >
                  {ALLOWED_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-duration"
                  className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                >
                  Duration
                </label>
                <select
                  id="offer-duration"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-[#F6F7FB] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-all duration-150"
                >
                  {ALLOWED_DURATIONS.map((dur) => (
                    <option key={dur} value={dur}>
                      {dur} minutes
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-cost"
                  className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                >
                  Credit Cost (1–5)
                </label>
                <input
                  id="offer-cost"
                  type="number"
                  min={1}
                  max={5}
                  step={1}
                  value={creditCost}
                  onChange={(e) => setCreditCost(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm font-mono bg-[#F6F7FB] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-all duration-150 tabular-nums"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="offer-description"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Session Description
              </label>
              <textarea
                id="offer-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what learners will practice and achieve in this session..."
                className="w-full px-3.5 py-2 text-sm bg-[#F6F7FB] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:bg-white focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-all duration-150"
              />
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0F172A]">
                  Available Time Slots ({slotInputs.length})
                </span>
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:text-[#0D9488] transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Slot</span>
                </button>
              </div>

              {slotInputs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F6F7FB] px-4 py-3 text-xs text-[#475569] flex items-center justify-between">
                  <span>No slots added. Add at least one future time slot.</span>
                  <button
                    type="button"
                    onClick={handleAddSlot}
                    className="text-[#0F766E] hover:text-[#0D9488] font-semibold"
                  >
                    + Add
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {slotInputs.map((slotVal, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="datetime-local"
                        aria-label={`Time slot ${idx + 1}`}
                        value={slotVal}
                        onChange={(e) => handleUpdateSlot(idx, e.target.value)}
                        className="flex-1 min-w-0 px-3 py-2 text-xs font-mono bg-[#F6F7FB] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-all duration-150 tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(idx)}
                        aria-label={`Remove slot ${idx + 1}`}
                        className="p-2 text-[#64748B] hover:text-[#DC2626] bg-[#F6F7FB] hover:bg-[#FEF2F2] border border-[#E2E8F0] hover:border-[#FECACA] rounded-xl transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#0D625B] hover:to-[#0F766E] rounded-xl shadow-sm shadow-teal-700/20 hover:shadow-md hover:shadow-teal-700/25 active:scale-[0.99] transition-all duration-150"
            >
              <CalendarPlus className="w-4 h-4" aria-hidden="true" />
              <span>Publish Skill Offer</span>
            </button>
          </form>
        </div>

        {/* Right: Received Bookings & Mentor's Offers */}
        <div className="xl:col-span-7 space-y-6">
          {/* Bookings Received (Ascending start time order) */}
          <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-4 bg-[#FAFBFE]">
              <div>
                <h2 className="font-display text-base font-bold text-[#0F172A]">
                  Bookings Received from Learners
                </h2>
                <p className="text-xs text-[#475569] mt-0.5">
                  Sorted chronologically by start time. Complete Booked sessions after start time to
                  receive credits.
                </p>
              </div>
              <span className="text-xs font-mono text-[#64748B] tabular-nums shrink-0">
                {receivedBookings.length} total
              </span>
            </div>

            {receivedBookings.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-[#475569]">
                No learners have booked your skill offers yet.
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0]/70">
                {receivedBookings.map((booking) => {
                  const startMs = new Date(booking.startTime).getTime();
                  const hasStarted = startMs <= nowMs;
                  const isBooked = booking.status === 'Booked';
                  const isCompleted = booking.status === 'Completed';
                  const isCancelled = booking.status === 'Cancelled';

                  return (
                    <div
                      key={booking.id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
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
                            {isCompleted && (
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            )}
                            {isCancelled && <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                            <span>{booking.status}</span>
                          </span>
                          <span className="font-mono text-[#64748B] tabular-nums">{booking.id}</span>
                          <span aria-hidden="true" className="text-[#CBD5E1]">
                            ·
                          </span>
                          <span className="font-mono font-semibold text-[#0F766E] tabular-nums">
                            {formatCreditsLabel(booking.credits)}
                          </span>
                        </div>

                        <div className="font-display text-sm font-bold text-[#0F172A]">
                          {booking.skillTitle}
                        </div>

                        <div className="text-xs text-[#475569] flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span>Learner: {booking.learnerName}</span>
                          <span aria-hidden="true" className="text-[#CBD5E1]">
                            ·
                          </span>
                          <span className="font-mono tabular-nums text-[#0F172A]">
                            {formatSessionDate(booking.startTime)} ·{' '}
                            {formatSessionTime(booking.startTime)} ({booking.duration}m)
                          </span>
                          <span aria-hidden="true" className="text-[#CBD5E1]">
                            ·
                          </span>
                          <span className={hasStarted ? 'text-[#059669] font-medium' : 'text-[#D97706] font-medium'}>
                            {formatRelativeWindow(booking.startTime, now)}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-2">
                        {isBooked ? (
                          <button
                            type="button"
                            onClick={() => handleCompletionClick(booking)}
                            className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669] ${
                              hasStarted
                                ? 'bg-gradient-to-r from-[#059669] to-[#047857] hover:from-[#047857] hover:to-[#065F46] text-white shadow-xs shadow-emerald-700/20'
                                : 'bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1]'
                            }`}
                          >
                            {hasStarted ? 'Mark Completed' : 'Complete (Locked Before Start)'}
                          </button>
                        ) : isCompleted ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-lg whitespace-nowrap">
                            +{formatCreditsLabel(booking.credits)} Credited
                          </span>
                        ) : (
                          <span className="text-xs text-[#64748B] whitespace-nowrap">
                            Cancelled by learner
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Mentor's Published Offers */}
          <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#FAFBFE]">
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Your Published Offers
              </h2>
              <span className="text-xs font-mono text-[#64748B] tabular-nums">
                {mentorOffers.length} {mentorOffers.length === 1 ? 'offer' : 'offers'}
              </span>
            </div>

            {mentorOffers.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-[#475569]">
                You haven&apos;t published any skill offers yet. Use the form on the left to add one.
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0]/80">
                {mentorOffers.map((offer) => {
                  const openCount = getOfferOpenSlots(offer, bookings, now).length;
                  return (
                    <div
                      key={offer.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8FAFC] transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs text-[#475569]">
                          <span className="font-semibold text-[#0F766E]">{offer.category}</span> ·{' '}
                          {offer.level} · {offer.duration} min
                        </div>
                        <div className="font-display text-sm font-bold text-[#0F172A] truncate">
                          {offer.title}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs shrink-0 font-mono tabular-nums">
                        <span className="flex items-center gap-1 text-[#0F172A]">
                          <Star
                            className={`w-3.5 h-3.5 ${
                              offer.ratingCount > 0
                                ? 'text-[#D97706] fill-[#D97706]'
                                : 'text-[#9CA3AF]'
                            }`}
                            aria-hidden="true"
                          />
                          {formatRating(offer.averageRating, offer.ratingCount)} ({offer.ratingCount})
                        </span>
                        <span className="font-semibold text-[#0F766E]">
                          {formatCreditsLabel(offer.creditCost)}
                        </span>
                        <span className={openCount === 0 ? 'text-[#DC2626] font-semibold' : 'text-[#059669] font-semibold'}>
                          {openCount === 0 ? 'Fully Booked' : `${openCount} open`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(completeTarget)}
        title="Confirm Session Completion"
        description={
          completeTarget
            ? `Mark "${completeTarget.skillTitle}" with ${completeTarget.learnerName} as Completed and release held credits from escrow?`
            : ''
        }
        details={
          completeTarget
            ? [
                `Booking ID: ${completeTarget.id}`,
                `Learner: ${completeTarget.learnerName}`,
                `Credits Released to Wallet: +${formatCreditsLabel(completeTarget.credits)}`,
              ]
            : undefined
        }
        confirmLabel="Mark Completed"
        cancelLabel="Not Yet"
        tone="primary"
        onConfirm={() => {
          if (completeTarget) {
            onCompleteBooking(completeTarget.id);
            setCompleteTarget(null);
          }
        }}
        onCancel={() => setCompleteTarget(null)}
      />
    </section>
  );
};
