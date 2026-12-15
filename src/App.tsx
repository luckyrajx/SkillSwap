import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Clock,
  Coins,
  GraduationCap,
  Menu,
  RotateCcw,
  ShieldCheck,
  Store,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  ActiveModule,
  CreateOfferInput,
  SkillOffer,
  SkillSwapState,
} from './types/skillswap';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  createSkillOffer,
  getMemberStats,
  rateBooking,
  reconcileLedger,
} from './logic/skillswapEngine';
import {
  loadOrInitializeState,
  resetDemoState,
  saveState,
  STUDENT_ROLL_NUMBER,
} from './logic/storage';
import {
  formatCreditsLabel,
  formatSessionDate,
  formatSessionTime,
} from './logic/formatters';
import { BrandMark } from './components/BrandMark';
import {
  NotificationBanner,
  NotificationState,
} from './components/NotificationBanner';
import { ConfirmDialog } from './components/ConfirmDialog';
import { MarketplaceView } from './components/MarketplaceView';
import {
  BookingConfirmationData,
  BookingModal,
} from './components/BookingModal';
import { WalletView } from './components/WalletView';
import { SessionsView } from './components/SessionsView';
import { MentorDeskView } from './components/MentorDeskView';
import { MemberDirectoryView } from './components/MemberDirectoryView';
import {
  AmbientWorkspaceBackdrop,
  Hero3DScene,
} from './components/Ambient3DBackground';

const NAV_ITEMS: {
  id: ActiveModule;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'marketplace', label: 'Skill Marketplace', icon: Store },
  { id: 'wallet', label: 'Credit Wallet', icon: Wallet },
  { id: 'sessions', label: 'My Sessions', icon: CalendarCheck },
  { id: 'mentor', label: 'Mentor Desk', icon: GraduationCap },
  { id: 'members', label: 'Member Selector', icon: Users },
];

export default function App() {
  const [state, setState] = useState<SkillSwapState>(() => loadOrInitializeState());
  const [activeModule, setActiveModule] = useState<ActiveModule>('marketplace');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  const [notification, setNotification] = useState<NotificationState | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [bookingOffer, setBookingOffer] = useState<SkillOffer | null>(null);
  const [bookingConfirmation, setBookingConfirmation] =
    useState<BookingConfirmationData | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowTick(Date.now());
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const currentNow = useMemo(() => new Date(nowTick), [nowTick]);

  const notify = (type: 'success' | 'error', title: string, message: string) => {
    setNotification({ id: Date.now(), type, title, message });
  };

  const commitState = (nextState: SkillSwapState) => {
    setState(nextState);
    saveState(nextState);
  };

  const activeMember = useMemo(() => {
    return (
      state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0]
    );
  }, [state.members, state.activeMemberId]);

  const activeStats = useMemo(
    () => getMemberStats(state, activeMember.id),
    [state, activeMember.id]
  );

  const activeTransactions = useMemo(
    () => state.ledger.filter((tx) => tx.memberId === activeMember.id),
    [state.ledger, activeMember.id]
  );

  const reconciliation = useMemo(() => reconcileLedger(state), [state]);

  const activeBookedCount = activeStats.activeBookedCount;
  const mentorPendingCount = useMemo(
    () =>
      state.bookings.filter(
        (b) => b.mentorId === activeMember.id && b.status === 'Booked'
      ).length,
    [state.bookings, activeMember.id]
  );

  const nextUpcomingLearnerBooking = useMemo(() => {
    return (
      state.bookings
        .filter(
          (b) =>
            b.learnerId === activeMember.id &&
            b.status === 'Booked' &&
            new Date(b.startTime).getTime() >= nowTick
        )
        .sort(
          (a, b) =>
            new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        )[0] ?? null
    );
  }, [state.bookings, activeMember.id, nowTick]);

  const handleSelectMember = (memberId: string) => {
    if (memberId === state.activeMemberId) return;
    const target = state.members.find((m) => m.id === memberId);
    if (!target) return;
    const nextState: SkillSwapState = {
      ...state,
      activeMemberId: memberId,
    };
    commitState(nextState);
    setBookingOffer(null);
    setBookingConfirmation(null);
    setBookingError(null);
    notify(
      'success',
      'Active Member Switched',
      `Now viewing SkillSwap as ${target.name} (${target.department}).`
    );
  };

  const handleOpenBookingModal = (offer: SkillOffer) => {
    setBookingOffer(offer);
    setBookingConfirmation(null);
    setBookingError(null);
  };

  const handleConfirmBooking = (offerId: string, slotId: string) => {
    setBookingError(null);
    const now = new Date();
    setNowTick(now.getTime());
    const result = bookSession(state, activeMember.id, offerId, slotId, now);
    if (!result.ok) {
      setBookingError(result.error);
      notify('error', 'Booking Rejected', result.error);
      return;
    }

    commitState(result.state);
    setBookingConfirmation({
      booking: result.booking,
      updatedBalance: result.updatedBalance,
    });
    notify(
      'success',
      'Session Booked',
      `Confirmed ${result.booking.id} for "${result.booking.skillTitle}". New balance: ${formatCreditsLabel(
        result.updatedBalance
      )}.`
    );
  };

  const handleCancelBooking = (bookingId: string) => {
    const now = new Date();
    setNowTick(now.getTime());
    const result = cancelBooking(state, activeMember.id, bookingId, now);
    if (!result.ok) {
      notify('error', 'Cancellation Rejected', result.error);
      return;
    }

    commitState(result.state);
    notify(
      'success',
      'Booking Cancelled',
      `Refunded ${formatCreditsLabel(result.refundAmount)}. Updated wallet balance: ${formatCreditsLabel(
        result.updatedBalance
      )}.`
    );
  };

  const handleRateBooking = (bookingId: string, rating: number) => {
    const now = new Date();
    setNowTick(now.getTime());
    const result = rateBooking(state, activeMember.id, bookingId, rating, now);
    if (!result.ok) {
      notify('error', 'Rating Rejected', result.error);
      return;
    }

    commitState(result.state);
    notify(
      'success',
      'Rating Submitted',
      `Submitted ${rating}/5 stars. Offer average updated to ${result.offerAverageRating.toFixed(
        1
      )} (${result.offerRatingCount} ratings).`
    );
  };

  const handleCompleteBooking = (bookingId: string) => {
    const now = new Date();
    setNowTick(now.getTime());
    const result = completeBooking(state, activeMember.id, bookingId, now);
    if (!result.ok) {
      notify('error', 'Completion Rejected', result.error);
      return;
    }

    commitState(result.state);
    notify(
      'success',
      'Session Completed',
      `Released ${formatCreditsLabel(result.earnedCredits)} from escrow to your wallet. New balance: ${formatCreditsLabel(
        result.updatedBalance
      )}.`
    );
  };

  const handleCreateOffer = (
    input: CreateOfferInput
  ): { ok: boolean; error?: string } => {
    const now = new Date();
    setNowTick(now.getTime());
    const result = createSkillOffer(state, activeMember.id, input, now);
    if (!result.ok) {
      notify('error', 'Offer Validation Failed', result.error);
      return { ok: false, error: result.error };
    }

    commitState(result.state);
    notify(
      'success',
      'Skill Offer Published',
      `"${result.offer.title}" is now live in the Skill Marketplace with ${result.offer.slots.length} open slot(s).`
    );
    return { ok: true };
  };

  const handleConfirmReset = () => {
    const fresh = resetDemoState();
    setNowTick(Date.now());
    setState(fresh);
    setResetDialogOpen(false);
    setBookingOffer(null);
    setBookingConfirmation(null);
    setBookingError(null);
    notify(
      'success',
      'Demo Data Reset',
      'Restored all 5 demo members, 12 skill offers, consistent bookings, and 10-credit ledger accounting.'
    );
  };

  const handleNavigate = (mod: ActiveModule) => {
    setActiveModule(mod);
    setMobileMenuOpen(false);
  };

  const currentModuleLabel =
    NAV_ITEMS.find((n) => n.id === activeModule)?.label ?? 'Skill Marketplace';

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#0F172A] flex overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 z-20 bg-white/95 backdrop-blur-xs border-r border-[#E2E8F0] shadow-[1px_0_16px_rgba(15,23,42,0.04)]">
        <div className="h-16 px-5 flex items-center border-b border-[#E2E8F0]">
          <BrandMark />
        </div>

        <nav
          aria-label="Primary modules"
          className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            const countBadge =
              item.id === 'sessions' && activeBookedCount > 0
                ? activeBookedCount
                : item.id === 'mentor' && mentorPendingCount > 0
                  ? mentorPendingCount
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
                  active
                    ? 'bg-gradient-to-r from-[#0F766E] to-[#0D9488] text-white shadow-sm shadow-teal-700/20'
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      active ? 'text-white' : 'text-[#64748B]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {countBadge !== null && (
                  <span
                    className={`font-mono text-xs tabular-nums shrink-0 px-1.5 py-0.5 rounded-md ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-[#F0FDFA] text-[#0F766E]'
                    }`}
                  >
                    {countBadge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Member Card & Reset */}
        <div className="p-4 border-t border-[#E2E8F0] space-y-3 bg-[#FAFBFE]">
          <div className="rounded-xl bg-white border border-[#E2E8F0] shadow-2xs p-3.5 space-y-1">
            <div className="text-[11px] font-medium text-[#64748B]">Active Member</div>
            <div className="text-sm font-semibold text-[#0F172A] truncate">
              {activeMember.name}
            </div>
            <div className="flex items-center justify-between text-xs pt-0.5">
              <span className="text-[#475569]">Balance</span>
              <span className="font-mono font-semibold text-[#0F766E] tabular-nums">
                {formatCreditsLabel(activeStats.balance)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setResetDialogOpen(true)}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#475569] hover:text-[#0F172A] bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl shadow-2xs transition-all duration-150 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-50 w-72 max-w-[85vw] bg-white border-r border-[#E2E8F0] shadow-2xl flex flex-col">
            <div className="h-16 px-5 flex items-center justify-between border-b border-[#E2E8F0]">
              <BrandMark />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 text-[#475569] hover:text-[#0F172A] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                      active
                        ? 'bg-gradient-to-r from-[#0F766E] to-[#0D9488] text-white shadow-sm shadow-teal-700/20'
                        : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#E2E8F0] space-y-3 bg-[#FAFBFE]">
              <div className="text-xs text-[#475569]">
                Active: <strong className="text-[#0F172A]">{activeMember.name}</strong>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setResetDialogOpen(true);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#475569] hover:text-[#0F172A] bg-white border border-[#E2E8F0] rounded-xl shadow-2xs"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace Column */}
      <div className="relative flex-1 lg:pl-60 flex flex-col min-w-0">
        <AmbientWorkspaceBackdrop />
        {/* Sticky Top Bar: Roll Number Identity Strip + Compact Header */}
        <div className="sticky top-0 z-30 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
          <div
            role="region"
            aria-label="Roll Number"
            className="bg-gradient-to-r from-[#ECFDF5] via-[#F0FDFA] to-[#EEF2FF] border-b border-[#99F6E4] px-3 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="inline-flex items-center gap-2 bg-white/95 border border-[#99F6E4] rounded-lg px-3 py-1 shadow-2xs">
              <BadgeCheck className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
              <span className="font-mono text-xs sm:text-sm font-bold tracking-wide text-[#0F172A] tabular-nums">
                Roll Number: <span className="text-[#0F766E]">{STUDENT_ROLL_NUMBER}</span>
              </span>
            </div>
            <span className="hidden sm:inline text-xs font-medium text-[#115E59]">
              SkillSwap · Peer Skill Exchange &amp; Time-Credit Platform
            </span>
          </div>

          <header className="h-16 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 -ml-1.5 text-[#475569] hover:text-[#0F172A] rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="lg:hidden shrink-0">
                <BrandMark compact />
              </div>
              <div className="hidden sm:flex items-center gap-2 text-sm text-[#64748B] truncate">
                <span>SkillSwap</span>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-[#0F172A] truncate">
                  {currentModuleLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 min-w-0">
              <div className="flex items-center min-w-0">
                <label htmlFor="header-member-select" className="sr-only">
                  Member Selector
                </label>
                <select
                  id="header-member-select"
                  value={activeMember.id}
                  onChange={(e) => handleSelectMember(e.target.value)}
                  className="px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-medium bg-[#F6F7FB] hover:bg-[#EEF2F7] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 max-w-[125px] sm:max-w-[215px] truncate transition-all duration-150"
                >
                  {state.members.map((m) => {
                    const mStats = getMemberStats(state, m.id);
                    return (
                      <option key={m.id} value={m.id}>
                        {m.name} ({mStats.balance} cr)
                      </option>
                    );
                  })}
                </select>
              </div>

              <button
                type="button"
                onClick={() => handleNavigate('wallet')}
                aria-label="Open Credit Wallet"
                className="inline-flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-mono font-semibold text-[#0F766E] bg-[#F0FDFA] hover:bg-[#CCFBF1] border border-[#99F6E4] rounded-xl shadow-2xs transition-all duration-150 whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
              >
                <Coins className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                <span>{formatCreditsLabel(activeStats.balance)}</span>
              </button>

              <button
                type="button"
                onClick={() => setResetDialogOpen(true)}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] bg-white hover:bg-[#F6F7FB] border border-[#E2E8F0] rounded-xl shadow-2xs transition-all duration-150 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </header>
        </div>

        {/* Main Viewport */}
        <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto space-y-6">
          {/* Elevated Welcome & Active Member Summary on Initial Marketplace Landing */}
          {activeModule === 'marketplace' && (
            <section
              aria-label="How SkillSwap Works and Active Summary"
              className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
            >
              {/* Left Welcome Hero Card with 3D Animated Background */}
              <div className="lg:col-span-8 relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-[#F0FDFA]/90 to-[#EEF2FF]/95 border border-[#99F6E4]/85 shadow-sm p-6 sm:p-7 flex flex-col justify-between gap-5">
                <Hero3DScene />

                <div className="relative z-10 space-y-2.5 max-w-2xl">
                  <p className="text-xs font-semibold tracking-wide text-[#0F766E]">
                    Peer Skill Exchange · 1 Hour Taught = 1 Hour Learned
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl xl:text-[1.75rem] font-bold tracking-tight text-[#0F172A] leading-tight">
                    <span className="block sm:whitespace-nowrap">
                      Teach one hour. Learn one hour.
                    </span>
                    <span className="block bg-gradient-to-r from-[#0F766E] via-[#0D9488] to-[#4F46E5] bg-clip-text text-transparent">
                      Keep every credit honest.
                    </span>
                  </h2>
                  <p className="text-sm text-[#334155] leading-relaxed">
                    Every member starts with 10 time credits. Book 30- or 60-minute peer sessions
                    within the next 7 days—credits are held safely in escrow and released to your
                    mentor only after the session starts and is completed.
                  </p>
                </div>

                <div className="relative z-10 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleNavigate('mentor')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#0D625B] hover:to-[#0F766E] rounded-xl shadow-sm shadow-teal-700/25 hover:shadow-md hover:shadow-teal-700/30 active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
                  >
                    <span>Offer a Skill</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('sessions')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0F172A] bg-white/95 hover:bg-white border border-[#CBD5E1] hover:border-[#94A3B8] rounded-xl shadow-2xs transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
                  >
                    <span>View My Sessions</span>
                  </button>
                </div>

                {/* Compact Recent Activity */}
                <div className="relative z-10 pt-3.5 border-t border-[#99F6E4]/65 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 min-w-0">
                    <span className="font-semibold text-[#334155] shrink-0">Recent Activity:</span>
                    {activeTransactions.length === 0 ? (
                      <span className="text-[#64748B]">No credit activity recorded yet.</span>
                    ) : (
                      activeTransactions.slice(0, 2).map((tx) => (
                        <span
                          key={tx.id}
                          className="inline-flex items-center gap-1.5 text-[#0F172A] truncate max-w-[260px]"
                        >
                          <span
                            className={`font-mono font-semibold tabular-nums shrink-0 ${
                              tx.amount > 0 ? 'text-[#059669]' : 'text-[#475569]'
                            }`}
                          >
                            {tx.amount > 0 ? `+${tx.amount}` : tx.amount} cr
                          </span>
                          <span className="text-[#475569] truncate">
                            {tx.type} · {tx.skillTitle}
                          </span>
                        </span>
                      ))
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNavigate('wallet')}
                    className="text-[#0F766E] hover:text-[#0D9488] font-semibold whitespace-nowrap shrink-0 self-start sm:self-auto transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] rounded"
                  >
                    View Wallet Ledger →
                  </button>
                </div>
              </div>

              {/* Right Compact Active Member & Upcoming Session Summary */}
              <div className="lg:col-span-4 rounded-2xl bg-white/95 backdrop-blur-xs border border-[#E2E8F0] shadow-sm p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#64748B]">Active Member</div>
                    <div className="font-display text-lg font-bold text-[#0F172A] mt-0.5 truncate">
                      {activeMember.name}
                    </div>
                    <div className="text-xs text-[#475569] truncate">{activeMember.department}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNavigate('members')}
                    className="text-xs font-semibold text-[#0F766E] hover:text-white bg-[#F0FDFA] hover:bg-[#0F766E] border border-[#99F6E4] px-3 py-1.5 rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
                  >
                    Switch
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] px-3.5 py-3">
                    <div className="text-xs font-medium text-[#115E59]">Wallet Balance</div>
                    <div className="font-mono text-xl font-bold text-[#0F766E] tabular-nums mt-0.5">
                      {activeStats.balance} cr
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-3">
                    <div className="text-xs font-medium text-[#475569]">Active Bookings</div>
                    <div className="font-mono text-xl font-bold text-[#0F172A] tabular-nums mt-0.5">
                      {activeStats.activeBookedCount} / 3
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#E2E8F0]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#475569] flex items-center gap-1.5 font-medium">
                      <Clock className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                      <span>Next Upcoming Session</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#059669] font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{reconciliation.isReconciled ? 'Reconciled' : 'Check'}</span>
                    </span>
                  </div>
                  {nextUpcomingLearnerBooking ? (
                    <div className="text-xs text-[#0F172A] font-medium truncate">
                      {nextUpcomingLearnerBooking.skillTitle} ·{' '}
                      <span className="text-[#475569] font-mono tabular-nums">
                        {formatSessionDate(nextUpcomingLearnerBooking.startTime)}{' '}
                        {formatSessionTime(nextUpcomingLearnerBooking.startTime)}
                      </span>
                    </div>
                  ) : (
                    <div className="text-xs text-[#64748B]">
                      No upcoming learner bookings scheduled.
                    </div>
                  )}
                </div>
              </div>

              {/* Compact How SkillSwap Works & Platform Rules Panel */}
              <div className="lg:col-span-12 rounded-2xl bg-white/95 backdrop-blur-xs border border-[#E2E8F0] shadow-xs px-5 py-4 space-y-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-2.5 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
                    <h3 className="font-display text-sm font-bold text-[#0F172A]">
                      How SkillSwap Works &amp; Platform Rules
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
                    <span>Browse Skills</span>
                    <span aria-hidden="true" className="text-[#94A3B8]">→</span>
                    <span>Book a Session</span>
                    <span aria-hidden="true" className="text-[#94A3B8]">→</span>
                    <span>Learn and Teach</span>
                    <span aria-hidden="true" className="text-[#94A3B8]">→</span>
                    <span>Earn Credits</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5">
                    <div className="font-semibold text-[#0F172A]">Credits &amp; Pricing</div>
                    <p className="text-[#475569] mt-0.5 tabular-nums">
                      10 starting credits per member · 1–5 credits per 30 or 60 min session.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5">
                    <div className="font-semibold text-[#0F172A]">Booking Limits</div>
                    <p className="text-[#475569] mt-0.5 tabular-nums">
                      Max 3 active bookings per learner · No overlaps, past slots, or self-booking.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5">
                    <div className="font-semibold text-[#0F172A]">2-Hour Refund Rule</div>
                    <p className="text-[#475569] mt-0.5 tabular-nums">
                      &ge; 2h before start: 100% refund · &lt; 2h: 50% rounded down.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5">
                    <div className="font-semibold text-[#0F172A]">Completion &amp; Escrow</div>
                    <p className="text-[#475569] mt-0.5">
                      Completed sessions cannot be cancelled · Mentors earn credits after completion.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Notification Feedback */}
          <NotificationBanner
            notification={notification}
            onDismiss={() => setNotification(null)}
          />

          {/* Active Module Content */}
          <div key={activeModule} className="ss-section-enter">
            {activeModule === 'marketplace' && (
              <MarketplaceView
                offers={state.offers}
                bookings={state.bookings}
                activeMember={activeMember}
                now={currentNow}
                onSelectOfferToBook={handleOpenBookingModal}
              />
            )}

            {activeModule === 'wallet' && (
              <WalletView
                activeMember={activeMember}
                stats={activeStats}
                transactions={activeTransactions}
                reconciliation={reconciliation}
              />
            )}

            {activeModule === 'sessions' && (
              <SessionsView
                activeMember={activeMember}
                bookings={state.bookings}
                now={currentNow}
                onCancelBooking={handleCancelBooking}
                onRateBooking={handleRateBooking}
                onNavigateMarketplace={() => handleNavigate('marketplace')}
              />
            )}

            {activeModule === 'mentor' && (
              <MentorDeskView
                activeMember={activeMember}
                offers={state.offers}
                bookings={state.bookings}
                now={currentNow}
                onCreateOffer={handleCreateOffer}
                onCompleteBooking={handleCompleteBooking}
              />
            )}

            {activeModule === 'members' && (
              <MemberDirectoryView
                state={state}
                activeMember={activeMember}
                onSelectMember={handleSelectMember}
              />
            )}
          </div>
        </main>
      </div>

      {/* Booking Modal (Module C) */}
      <BookingModal
        key={bookingOffer?.id ?? bookingConfirmation?.booking.id ?? 'closed'}
        offer={bookingOffer}
        activeMember={activeMember}
        activeBalance={activeStats.balance}
        activeBookedCount={activeStats.activeBookedCount}
        bookings={state.bookings}
        now={currentNow}
        confirmation={bookingConfirmation}
        errorMessage={bookingError}
        onConfirmBooking={handleConfirmBooking}
        onGoToSessions={() => {
          setBookingOffer(null);
          setBookingConfirmation(null);
          setBookingError(null);
          handleNavigate('sessions');
        }}
        onClose={() => {
          setBookingOffer(null);
          setBookingConfirmation(null);
          setBookingError(null);
        }}
      />

      {/* Reset Demo Data Confirmation Dialog */}
      <ConfirmDialog
        open={resetDialogOpen}
        title="Reset Demo Data"
        description="This will restore the original 5 demo members, 10-credit starting balances, 12 sample skill offers, initial bookings, and consistent escrow accounting."
        confirmLabel="Reset Demo Data"
        cancelLabel="Cancel"
        tone="danger"
        onConfirm={handleConfirmReset}
        onCancel={() => setResetDialogOpen(false)}
      />
    </div>
  );
}
