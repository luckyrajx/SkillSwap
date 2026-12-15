import {
  ActionResult,
  Booking,
  CreateOfferInput,
  LedgerReconciliation,
  MemberWalletStats,
  SessionDuration,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
  WalletTransaction,
} from '../types/skillswap';

export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const BOOKING_WINDOW_DAYS = 7;
export const MAX_BOOKING_WINDOW_MS =
  BOOKING_WINDOW_DAYS * 24 * 60 * 60 * 1000 + 60 * 60 * 1000; // 7 days (+1h buffer)
export const FULL_REFUND_THRESHOLD_MS = 2 * 60 * 60 * 1000; // 2 hours
export const ALLOWED_LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
export const ALLOWED_DURATIONS: SessionDuration[] = [30, 60];

export const SKILL_CATEGORIES: string[] = [
  'Programming',
  'Web Development',
  'AI & Machine Learning',
  'Design',
  'Communication',
  'Languages',
  'Mathematics',
  'Music',
  'Productivity',
];

function generateUniqueId(prefix: string, seq: number): string {
  const padded = String(seq).padStart(4, '0');
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${padded}-${suffix}`;
}

/**
 * Core Formula:
 * Current wallet balance = 10 starting credits + sum of all wallet ledger entries.
 */
export function getMemberBalance(state: SkillSwapState, memberId: string): number {
  const member = state.members.find((m) => m.id === memberId);
  const base = member ? member.startingCredits : STARTING_CREDITS;
  const ledgerSum = state.ledger
    .filter((tx) => tx.memberId === memberId)
    .reduce((sum, tx) => sum + tx.amount, 0);
  return base + ledgerSum;
}

export function getMemberStats(state: SkillSwapState, memberId: string): MemberWalletStats {
  const member = state.members.find((m) => m.id === memberId);
  const startingCredits = member ? member.startingCredits : STARTING_CREDITS;
  const memberTxs = state.ledger.filter((tx) => tx.memberId === memberId);

  let totalEarned = 0;
  let totalSpent = 0;
  let totalRefunded = 0;

  for (const tx of memberTxs) {
    if (tx.type === 'Earning') {
      totalEarned += tx.amount;
    } else if (tx.type === 'Booking') {
      totalSpent += Math.abs(tx.amount);
    } else if (tx.type === 'Refund') {
      totalRefunded += tx.amount;
    }
  }

  const balance = getMemberBalance(state, memberId);
  const activeBookedCount = state.bookings.filter(
    (b) => b.learnerId === memberId && b.status === 'Booked'
  ).length;

  return {
    balance,
    startingCredits,
    totalEarned,
    totalSpent,
    totalRefunded,
    activeBookedCount,
  };
}

export function isSlotOccupied(slotId: string, bookings: Booking[]): boolean {
  return bookings.some((b) => b.slotId === slotId && b.status === 'Booked');
}

export function getOfferOpenSlots(
  offer: SkillOffer,
  bookings: Booking[],
  now: Date = new Date()
): TimeSlot[] {
  const nowMs = now.getTime();
  const maxMs = nowMs + MAX_BOOKING_WINDOW_MS;
  return offer.slots
    .filter((slot) => {
      const slotMs = new Date(slot.startTime).getTime();
      return (
        !Number.isNaN(slotMs) &&
        slotMs > nowMs &&
        slotMs <= maxMs &&
        !isSlotOccupied(slot.id, bookings)
      );
    })
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

export function getOfferFutureSlots(
  offer: SkillOffer,
  now: Date = new Date()
): TimeSlot[] {
  const nowMs = now.getTime();
  const maxMs = nowMs + MAX_BOOKING_WINDOW_MS;
  return offer.slots
    .filter((slot) => {
      const slotMs = new Date(slot.startTime).getTime();
      return !Number.isNaN(slotMs) && slotMs > nowMs && slotMs <= maxMs;
    })
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

export function intervalsOverlap(
  startAMs: number,
  durationAMin: number,
  startBMs: number,
  durationBMin: number
): boolean {
  const endAMs = startAMs + durationAMin * 60_000;
  const endBMs = startBMs + durationBMin * 60_000;
  return startAMs < endBMs && startBMs < endAMs;
}

export function previewCancellationRefund(
  booking: Booking,
  now: Date = new Date()
): { refundAmount: number; retainedAmount: number; isFullRefund: boolean; msUntilStart: number } {
  const msUntilStart = new Date(booking.startTime).getTime() - now.getTime();
  const isFullRefund = msUntilStart >= FULL_REFUND_THRESHOLD_MS;
  const refundAmount = isFullRefund
    ? booking.credits
    : Math.floor(booking.credits * 0.5);
  const retainedAmount = booking.credits - refundAmount;

  return {
    refundAmount,
    retainedAmount,
    isFullRefund,
    msUntilStart,
  };
}

export function reconcileLedger(state: SkillSwapState): LedgerReconciliation {
  const expectedTotalCredits = state.members.reduce(
    (sum, m) => sum + m.startingCredits,
    0
  );

  let totalMemberBalances = 0;
  let hasNegativeBalance = false;

  for (const member of state.members) {
    const bal = getMemberBalance(state, member.id);
    if (bal < 0) hasNegativeBalance = true;
    totalMemberBalances += bal;
  }

  const computedEscrowFromBookings = state.bookings
    .filter((b) => b.status === 'Booked')
    .reduce((sum, b) => sum + b.credits, 0);

  const actualTotalCredits =
    totalMemberBalances + state.escrowBalance + state.platformReserveBalance;

  const isReconciled =
    !hasNegativeBalance &&
    actualTotalCredits === expectedTotalCredits &&
    state.escrowBalance === computedEscrowFromBookings;

  return {
    isReconciled,
    expectedTotalCredits,
    actualTotalCredits,
    totalMemberBalances,
    escrowBalance: state.escrowBalance,
    computedEscrowFromBookings,
    platformReserveBalance: state.platformReserveBalance,
    hasNegativeBalance,
  };
}

export function bookSession(
  state: SkillSwapState,
  learnerId: string,
  offerId: string,
  slotId: string,
  now: Date = new Date()
): ActionResult<{ booking: Booking; updatedBalance: number }> {
  const learner = state.members.find((m) => m.id === learnerId);
  if (!learner) {
    return { ok: false, error: 'Selected member was not found.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Selected skill offer was not found.' };
  }

  // Restriction 1 (own offer): Learner cannot book their own offer
  if (offer.mentorId === learnerId) {
    return {
      ok: false,
      error: 'You cannot book your own skill offer. Switch to another member to book this session.',
    };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, error: 'Selected time slot was not found for this offer.' };
  }

  // Restriction 2a (slot occupied): Slot already occupied by an active Booked session
  if (isSlotOccupied(slot.id, state.bookings)) {
    return {
      ok: false,
      error: 'This time slot is already occupied by another learner.',
    };
  }

  // Restriction 2b (slot in past or beyond 7-day window): Slot must be within next 7 days
  const slotStartMs = new Date(slot.startTime).getTime();
  if (Number.isNaN(slotStartMs) || slotStartMs <= now.getTime()) {
    return {
      ok: false,
      error: 'Cannot book a time slot in the past. Please select an upcoming slot.',
    };
  }
  if (slotStartMs > now.getTime() + MAX_BOOKING_WINDOW_MS) {
    return {
      ok: false,
      error: 'Sessions can only be booked within the next 7 days.',
    };
  }

  // Restriction 3 (active booking limit): Learner cannot exceed 3 active Booked sessions
  const activeLearnerBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  );
  if (activeLearnerBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      error: `Booking limit reached: ${learner.name} already has ${MAX_ACTIVE_BOOKINGS} active Booked sessions.`,
    };
  }

  // Restriction 4 (overlap detection): Check actual start/end intervals across active sessions
  const overlappingBooking = state.bookings.find(
    (b) =>
      b.status === 'Booked' &&
      (b.learnerId === learnerId || b.mentorId === learnerId) &&
      intervalsOverlap(
        slotStartMs,
        offer.duration,
        new Date(b.startTime).getTime(),
        b.duration
      )
  );
  if (overlappingBooking) {
    const roleLabel =
      overlappingBooking.learnerId === learnerId ? 'booked as a learner' : 'scheduled to teach';
    return {
      ok: false,
      error: `Time overlap detected: you are already ${roleLabel} in "${overlappingBooking.skillTitle}" during this time window.`,
    };
  }

  // Restriction 5 (insufficient credits): Balance must cover creditCost
  const currentBalance = getMemberBalance(state, learnerId);
  if (currentBalance < offer.creditCost) {
    return {
      ok: false,
      error: `Insufficient credits: you have ${currentBalance} credit${
        currentBalance === 1 ? '' : 's'
      }, but this session costs ${offer.creditCost} credits.`,
    };
  }

  const bookingSeq = state.nextSequence;
  const txSeq = state.nextSequence + 1;
  const bookingId = generateUniqueId('BK', bookingSeq);
  const txId = generateUniqueId('TX', txSeq);
  const nowIso = now.toISOString();

  // Duplicate transaction guard
  if (state.ledger.some((tx) => tx.bookingId === bookingId && tx.type === 'Booking')) {
    return { ok: false, error: 'Duplicate booking transaction prevented.' };
  }

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    skillTitle: offer.title,
    category: offer.category,
    mentorId: offer.mentorId,
    mentorName: offer.mentorName,
    learnerId: learner.id,
    learnerName: learner.name,
    startTime: slot.startTime,
    duration: offer.duration,
    credits: offer.creditCost,
    status: 'Booked',
    createdAt: nowIso,
    completedAt: null,
    cancelledAt: null,
    refundAmount: null,
    rating: null,
    ratedAt: null,
  };

  const bookingTx: WalletTransaction = {
    id: txId,
    memberId: learner.id,
    type: 'Booking',
    timestamp: nowIso,
    amount: -offer.creditCost,
    skillTitle: offer.title,
    bookingId,
    description: `Booked ${offer.duration}-min session with ${offer.mentorName} (held in escrow)`,
  };

  const nextState: SkillSwapState = {
    ...state,
    bookings: [...state.bookings, newBooking],
    ledger: [bookingTx, ...state.ledger],
    escrowBalance: state.escrowBalance + offer.creditCost,
    nextSequence: state.nextSequence + 2,
  };

  const updatedBalance = getMemberBalance(nextState, learnerId);

  return {
    ok: true,
    state: nextState,
    booking: newBooking,
    updatedBalance,
  };
}

export function cancelBooking(
  state: SkillSwapState,
  memberId: string,
  bookingId: string,
  now: Date = new Date()
): ActionResult<{ refundAmount: number; retainedAmount: number; updatedBalance: number }> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }

  if (booking.learnerId !== memberId) {
    return { ok: false, error: 'Only the learner who made this booking can cancel it.' };
  }

  if (booking.status === 'Completed') {
    return { ok: false, error: 'Completed sessions cannot be cancelled.' };
  }

  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'This session has already been cancelled.' };
  }

  // Prevent duplicate refunds
  if (state.ledger.some((tx) => tx.bookingId === bookingId && tx.type === 'Refund')) {
    return { ok: false, error: 'A refund has already been processed for this booking.' };
  }

  const { refundAmount, retainedAmount, isFullRefund } = previewCancellationRefund(booking, now);
  const nowIso = now.toISOString();
  const txId = generateUniqueId('TX', state.nextSequence);

  const refundTx: WalletTransaction = {
    id: txId,
    memberId,
    type: 'Refund',
    timestamp: nowIso,
    amount: refundAmount,
    skillTitle: booking.skillTitle,
    bookingId: booking.id,
    description: isFullRefund
      ? `Full refund (cancelled >= 2h before start): +${refundAmount} credit${refundAmount === 1 ? '' : 's'}`
      : `Partial 50% refund (cancelled < 2h before start): +${refundAmount} credit${
          refundAmount === 1 ? '' : 's'
        }${retainedAmount > 0 ? `, ${retainedAmount} retained in reserve` : ''}`,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === bookingId
      ? {
          ...b,
          status: 'Cancelled' as const,
          cancelledAt: nowIso,
          refundAmount,
        }
      : b
  );

  const nextState: SkillSwapState = {
    ...state,
    bookings: nextBookings,
    ledger: [refundTx, ...state.ledger],
    escrowBalance: state.escrowBalance - booking.credits,
    platformReserveBalance: state.platformReserveBalance + retainedAmount,
    nextSequence: state.nextSequence + 1,
  };

  return {
    ok: true,
    state: nextState,
    refundAmount,
    retainedAmount,
    updatedBalance: getMemberBalance(nextState, memberId),
  };
}

export function completeBooking(
  state: SkillSwapState,
  mentorId: string,
  bookingId: string,
  now: Date = new Date()
): ActionResult<{ earnedCredits: number; updatedBalance: number }> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }

  if (booking.mentorId !== mentorId) {
    return { ok: false, error: 'You can only complete sessions belonging to your own offers.' };
  }

  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'Cancelled sessions cannot be marked as completed.' };
  }

  if (booking.status === 'Completed') {
    return { ok: false, error: 'This session has already been marked as completed.' };
  }

  const startMs = new Date(booking.startTime).getTime();
  if (startMs > now.getTime()) {
    return {
      ok: false,
      error: 'Sessions cannot be completed before their scheduled start time.',
    };
  }

  // Prevent duplicate earning transactions
  if (state.ledger.some((tx) => tx.bookingId === bookingId && tx.type === 'Earning')) {
    return { ok: false, error: 'Earnings for this booking have already been credited.' };
  }

  const nowIso = now.toISOString();
  const txId = generateUniqueId('TX', state.nextSequence);

  const earningTx: WalletTransaction = {
    id: txId,
    memberId: mentorId,
    type: 'Earning',
    timestamp: nowIso,
    amount: booking.credits,
    skillTitle: booking.skillTitle,
    bookingId: booking.id,
    description: `Completed session with ${booking.learnerName} (released from escrow)`,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === bookingId
      ? {
          ...b,
          status: 'Completed' as const,
          completedAt: nowIso,
        }
      : b
  );

  const nextState: SkillSwapState = {
    ...state,
    bookings: nextBookings,
    ledger: [earningTx, ...state.ledger],
    escrowBalance: state.escrowBalance - booking.credits,
    nextSequence: state.nextSequence + 1,
  };

  return {
    ok: true,
    state: nextState,
    earnedCredits: booking.credits,
    updatedBalance: getMemberBalance(nextState, mentorId),
  };
}

export function rateBooking(
  state: SkillSwapState,
  learnerId: string,
  bookingId: string,
  rating: number,
  now: Date = new Date()
): ActionResult<{ offerAverageRating: number; offerRatingCount: number }> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }

  if (booking.learnerId !== learnerId) {
    return { ok: false, error: 'Only the learner who attended the session can rate it.' };
  }

  if (booking.status !== 'Completed') {
    return { ok: false, error: 'Only completed sessions can be rated.' };
  }

  if (booking.rating !== null) {
    return { ok: false, error: 'You have already submitted a rating for this session.' };
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: 'Rating must be a whole number between 1 and 5.' };
  }

  const offer = state.offers.find((o) => o.id === booking.offerId);
  if (!offer) {
    return { ok: false, error: 'Associated skill offer not found.' };
  }

  const nextRatingCount = offer.ratingCount + 1;
  const nextRatingSum = offer.ratingSum + rating;
  const nextAverageRating = Number((nextRatingSum / nextRatingCount).toFixed(2));
  const nowIso = now.toISOString();

  const nextBookings = state.bookings.map((b) =>
    b.id === bookingId ? { ...b, rating, ratedAt: nowIso } : b
  );

  const nextOffers = state.offers.map((o) =>
    o.id === offer.id
      ? {
          ...o,
          ratingCount: nextRatingCount,
          ratingSum: nextRatingSum,
          averageRating: nextAverageRating,
        }
      : o
  );

  return {
    ok: true,
    state: {
      ...state,
      bookings: nextBookings,
      offers: nextOffers,
    },
    offerAverageRating: nextAverageRating,
    offerRatingCount: nextRatingCount,
  };
}

export function createSkillOffer(
  state: SkillSwapState,
  mentorId: string,
  input: CreateOfferInput,
  now: Date = new Date()
): ActionResult<{ offer: SkillOffer }> {
  const mentor = state.members.find((m) => m.id === mentorId);
  if (!mentor) {
    return { ok: false, error: 'Mentor member account not found.' };
  }

  const title = input.title.trim();
  if (!title) {
    return { ok: false, error: 'Skill title is required.' };
  }

  const description = (input.description ?? '').trim();
  if (!description) {
    return { ok: false, error: 'Session description is required.' };
  }

  const category = input.category.trim();
  if (!category) {
    return { ok: false, error: 'Skill category is required.' };
  }

  if (!ALLOWED_LEVELS.includes(input.level)) {
    return { ok: false, error: 'Level must be Beginner, Intermediate, or Advanced.' };
  }

  if (input.duration !== 30 && input.duration !== 60) {
    return { ok: false, error: 'Session duration must be 30 or 60 minutes.' };
  }

  if (!Number.isInteger(input.creditCost) || input.creditCost < 1 || input.creditCost > 5) {
    return { ok: false, error: 'Credit cost must be a whole number between 1 and 5.' };
  }

  if (!Array.isArray(input.slotStartTimes) || input.slotStartTimes.length === 0) {
    return { ok: false, error: 'At least one future time slot is required.' };
  }

  const nowMs = now.getTime();
  const maxWindowMs = nowMs + MAX_BOOKING_WINDOW_MS;
  const parsedSlotsMs: number[] = [];

  for (const rawTime of input.slotStartTimes) {
    if (!rawTime || typeof rawTime !== 'string') {
      return { ok: false, error: 'Invalid date/time value provided for a time slot.' };
    }
    const ms = new Date(rawTime).getTime();
    if (Number.isNaN(ms)) {
      return { ok: false, error: `Invalid date/time value: "${rawTime}".` };
    }
    if (ms <= nowMs) {
      return { ok: false, error: 'All time slots must be strictly in the future.' };
    }
    if (ms > maxWindowMs) {
      return { ok: false, error: 'All time slots must be scheduled within the next 7 days.' };
    }
    for (const existingMs of parsedSlotsMs) {
      if (intervalsOverlap(ms, input.duration, existingMs, input.duration)) {
        return {
          ok: false,
          error: 'Two time slots on the same offer cannot overlap each other.',
        };
      }
    }
    parsedSlotsMs.push(ms);
  }

  let seq = state.nextSequence;
  const offerId = generateUniqueId('OFF', seq++);
  const slots: TimeSlot[] = parsedSlotsMs
    .sort((a, b) => a - b)
    .map((ms) => ({
      id: generateUniqueId('SL', seq++),
      startTime: new Date(ms).toISOString(),
    }));

  const newOffer: SkillOffer = {
    id: offerId,
    title,
    mentorId: mentor.id,
    mentorName: mentor.name,
    category,
    level: input.level,
    duration: input.duration as SessionDuration,
    creditCost: input.creditCost,
    description,
    averageRating: 0,
    ratingCount: 0,
    ratingSum: 0,
    slots,
    createdAt: now.toISOString(),
  };

  const nextState: SkillSwapState = {
    ...state,
    offers: [newOffer, ...state.offers],
    nextSequence: seq,
  };

  return {
    ok: true,
    state: nextState,
    offer: newOffer,
  };
}
