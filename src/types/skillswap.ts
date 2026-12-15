export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type TransactionType = 'Booking' | 'Refund' | 'Earning';

export type ActiveModule =
  | 'marketplace'
  | 'wallet'
  | 'sessions'
  | 'mentor'
  | 'members';

export interface Member {
  id: string;
  name: string;
  department: string;
  bio: string;
  startingCredits: number;
}

export interface TimeSlot {
  id: string;
  startTime: string; // ISO-8601 timestamp
}

export interface SkillOffer {
  id: string;
  title: string;
  mentorId: string;
  mentorName: string;
  category: string;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number; // integer 1..5
  description: string;
  averageRating: number;
  ratingCount: number;
  ratingSum: number;
  slots: TimeSlot[];
  createdAt: string;
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  skillTitle: string;
  category: string;
  mentorId: string;
  mentorName: string;
  learnerId: string;
  learnerName: string;
  startTime: string; // ISO-8601 timestamp
  duration: SessionDuration;
  credits: number;
  status: BookingStatus;
  createdAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  refundAmount: number | null;
  rating: number | null;
  ratedAt: string | null;
}

export interface WalletTransaction {
  id: string;
  memberId: string;
  type: TransactionType;
  timestamp: string; // ISO-8601 timestamp
  amount: number; // signed integer (-cost for Booking, +refund for Refund, +cost for Earning)
  skillTitle: string;
  bookingId: string;
  description: string;
}

export interface SkillSwapState {
  version: number;
  activeMemberId: string;
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: WalletTransaction[];
  escrowBalance: number;
  platformReserveBalance: number;
  nextSequence: number;
}

export interface CreateOfferInput {
  title: string;
  category: string;
  level: SkillLevel;
  duration: number;
  creditCost: number;
  description?: string;
  slotStartTimes: string[]; // ISO strings or datetime strings
}

export interface MemberWalletStats {
  balance: number;
  startingCredits: number;
  totalEarned: number;
  totalSpent: number;
  totalRefunded: number;
  activeBookedCount: number;
}

export interface LedgerReconciliation {
  isReconciled: boolean;
  expectedTotalCredits: number;
  actualTotalCredits: number;
  totalMemberBalances: number;
  escrowBalance: number;
  computedEscrowFromBookings: number;
  platformReserveBalance: number;
  hasNegativeBalance: boolean;
}

export type ActionResult<T = Record<string, unknown>> =
  | ({ ok: true; state: SkillSwapState } & T)
  | { ok: false; error: string };
