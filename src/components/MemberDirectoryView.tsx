import React from 'react';
import { CheckCircle2, Coins, GraduationCap, Users } from 'lucide-react';
import { Member, SkillSwapState } from '../types/skillswap';
import { getMemberStats } from '../logic/skillswapEngine';
import { formatCreditsLabel } from '../logic/formatters';

interface MemberDirectoryViewProps {
  state: SkillSwapState;
  activeMember: Member;
  onSelectMember: (memberId: string) => void;
}

export const MemberDirectoryView: React.FC<MemberDirectoryViewProps> = ({
  state,
  activeMember,
  onSelectMember,
}) => {
  return (
    <section aria-labelledby="members-heading" className="space-y-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E] flex items-center justify-center shrink-0 shadow-2xs">
          <Users className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h1
            id="members-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]"
          >
            Member Selector
          </h1>
          <p className="text-sm text-[#475569] mt-0.5">
            Switch between demo student accounts immediately to inspect learner bookings, wallet
            ledgers, and mentor desks from either perspective.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {state.members.map((member) => {
          const isCurrent = member.id === activeMember.id;
          const stats = getMemberStats(state, member.id);
          const ownOffersCount = state.offers.filter((o) => o.mentorId === member.id).length;
          const initials = member.name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();

          return (
            <article
              key={member.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-all duration-150 ${
                isCurrent
                  ? 'bg-gradient-to-br from-white via-white to-[#F0FDFA]/60 border-[#0F766E] ring-2 ring-[#0F766E]/15 shadow-md'
                  : 'bg-white border-[#E2E8F0] hover:border-[#CBD5E1] shadow-xs hover:shadow-md hover:-translate-y-0.5'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      aria-hidden="true"
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-display text-xs font-bold shrink-0 ${
                        isCurrent
                          ? 'bg-gradient-to-br from-[#0F766E] to-[#0D9488] text-white shadow-xs'
                          : 'bg-[#EEF2F7] text-[#334155]'
                      }`}
                    >
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-bold text-[#0F172A] truncate">
                        {member.name}
                      </h2>
                      <p className="text-xs text-[#475569] mt-0.5 flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
                        <span className="truncate">{member.department}</span>
                      </p>
                    </div>
                  </div>
                  {isCurrent && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Active</span>
                    </span>
                  )}
                </div>

                <p className="text-sm text-[#475569] leading-relaxed">{member.bio}</p>

                <dl className="grid grid-cols-3 gap-2 pt-3 border-t border-[#E2E8F0] text-xs">
                  <div>
                    <dt className="text-[#64748B]">Balance</dt>
                    <dd className="font-mono font-semibold text-[#059669] mt-0.5 tabular-nums flex items-center gap-1">
                      <Coins className="w-3 h-3" aria-hidden="true" />
                      {formatCreditsLabel(stats.balance)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Bookings</dt>
                    <dd className="font-mono font-semibold text-[#0F172A] mt-0.5 tabular-nums">
                      {stats.activeBookedCount} / 3
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Offers</dt>
                    <dd className="font-mono font-semibold text-[#0F172A] mt-0.5 tabular-nums">
                      {ownOffersCount}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-5 pt-3 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => onSelectMember(member.id)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-150 whitespace-nowrap ${
                    isCurrent
                      ? 'bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4] cursor-default'
                      : 'bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#0D625B] hover:to-[#0F766E] text-white shadow-xs shadow-teal-700/20 hover:shadow-sm active:scale-[0.99]'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isCurrent ? 'Currently Selected' : `Switch to ${member.name}`}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
