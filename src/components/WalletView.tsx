import React, { useMemo } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Download,
  Lock,
  RotateCcw,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  LedgerReconciliation,
  Member,
  MemberWalletStats,
  WalletTransaction,
} from '../types/skillswap';
import { formatCreditsLabel, formatDateTimeFull } from '../logic/formatters';
import { SpinningGoldCoin } from './Ambient3DBackground';

interface WalletViewProps {
  activeMember: Member;
  stats: MemberWalletStats;
  transactions: WalletTransaction[];
  reconciliation: LedgerReconciliation;
}

export const WalletView: React.FC<WalletViewProps> = ({
  activeMember,
  stats,
  transactions,
  reconciliation,
}) => {
  const ledgerNet = useMemo(
    () => transactions.reduce((sum, tx) => sum + tx.amount, 0),
    [transactions]
  );

  const handleExportCsv = () => {
    const headers = [
      'Transaction ID',
      'Type',
      'Date & Time',
      'Amount',
      'Skill / Session',
      'Booking ID',
      'Description',
    ];
    const rows = transactions.map((tx) => [
      tx.id,
      tx.type,
      new Date(tx.timestamp).toISOString(),
      String(tx.amount),
      `"${tx.skillTitle.replace(/"/g, '""')}"`,
      tx.bookingId,
      `"${tx.description.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `skillswap-ledger-${activeMember.id}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-labelledby="wallet-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/80 text-[#059669] flex items-center justify-center shrink-0 shadow-2xs">
            <Wallet className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1
                id="wallet-heading"
                className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]"
              >
                Credit Wallet
              </h1>
              <SpinningGoldCoin />
            </div>
            <p className="text-sm text-[#475569] mt-0.5">
              Ledger-backed time-credit accounting for{' '}
              <span className="text-[#0F172A] font-semibold">{activeMember.name}</span>.
            </p>
          </div>
        </div>
        {transactions.length > 0 && (
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-white hover:bg-[#F6F7FB] border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-xl shadow-2xs transition-all duration-150 whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Download className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
            <span>Export Ledger CSV</span>
          </button>
        )}
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-[#0F766E] to-[#115E59] text-white shadow-md shadow-teal-900/15 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#CCFBF1]">
            <span>Available Balance</span>
            <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center">
              <Coins className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
            {formatCreditsLabel(stats.balance)}
          </div>
          <p className="mt-1.5 text-xs text-[#CCFBF1] font-mono tabular-nums">
            {stats.startingCredits} base{' '}
            {ledgerNet >= 0 ? `+ ${ledgerNet}` : `- ${Math.abs(ledgerNet)}`} net
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs hover:shadow-sm transition-shadow p-5">
          <div className="flex items-center justify-between text-xs text-[#475569]">
            <span>Total Earned</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-[#059669] flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#059669] tabular-nums">
            +{formatCreditsLabel(stats.totalEarned)}
          </div>
          <p className="mt-1.5 text-xs text-[#64748B]">
            Released from completed mentoring
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs hover:shadow-sm transition-shadow p-5">
          <div className="flex items-center justify-between text-xs text-[#475569]">
            <span>Total Spent</span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-[#D97706] flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#0F172A] tabular-nums">
            -{formatCreditsLabel(stats.totalSpent)}
          </div>
          <p className="mt-1.5 text-xs text-[#64748B] tabular-nums">
            {stats.totalRefunded > 0
              ? `${formatCreditsLabel(stats.totalRefunded)} refunded via cancellations`
              : 'Across booked learning sessions'}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs hover:shadow-sm transition-shadow p-5">
          <div className="flex items-center justify-between text-xs text-[#475569]">
            <span>System Escrow &amp; Audit</span>
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-[#4F46E5] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="font-mono text-2xl font-bold text-[#0F172A] tabular-nums">
              {reconciliation.escrowBalance}
            </span>
            <span className="text-xs text-[#475569]">in escrow</span>
          </div>
          <p
            className={`mt-1.5 text-xs flex items-center gap-1.5 font-medium ${
              reconciliation.isReconciled ? 'text-[#059669]' : 'text-[#DC2626]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {reconciliation.isReconciled
                ? `Reconciled (${reconciliation.actualTotalCredits}/${reconciliation.expectedTotalCredits})`
                : 'Ledger Mismatch'}
            </span>
          </p>
        </div>
      </div>

      {/* Accounting Formula Bar */}
      <div className="rounded-xl bg-white border border-[#E2E8F0] shadow-2xs px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#475569]">
        <div className="flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
          <span>
            Formula: Balance = 10 starting credits + sum of wallet ledger entries.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono tabular-nums text-[#475569]">
          <span>All Member Balances: {reconciliation.totalMemberBalances}</span>
          <span>Escrow: {reconciliation.escrowBalance}</span>
          <span>Platform Reserve: {reconciliation.platformReserveBalance}</span>
        </div>
      </div>

      {/* Transaction History Table */}
      <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#FAFBFE]">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            Transaction History
          </h2>
          <span className="text-xs font-mono text-[#64748B] tabular-nums">
            {transactions.length} {transactions.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {transactions.length === 0 ? (
          <div className="px-6 py-12 text-center space-y-2">
            <p className="text-sm font-medium text-[#0F172A]">No transactions recorded yet</p>
            <p className="text-xs text-[#475569]">
              Book a skill session or teach a session from your Mentor Desk to see ledger entries here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F6F7FB] text-xs font-semibold text-[#475569]">
                  <th className="py-3 px-4 whitespace-nowrap">Transaction ID</th>
                  <th className="py-3 px-4 whitespace-nowrap">Type</th>
                  <th className="py-3 px-4 whitespace-nowrap">Date &amp; Time</th>
                  <th className="py-3 px-4 whitespace-nowrap">Skill / Session</th>
                  <th className="py-3 px-4 whitespace-nowrap">Booking ID</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]/80 text-sm">
                {transactions.map((tx) => {
                  const isPositive = tx.amount > 0;
                  const isZero = tx.amount === 0;
                  return (
                    <tr key={tx.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3.5 px-4 font-mono text-xs text-[#475569] whitespace-nowrap tabular-nums">
                        {tx.id}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                            tx.type === 'Earning'
                              ? 'bg-emerald-50 border-emerald-200/80 text-[#059669]'
                              : tx.type === 'Refund'
                                ? 'bg-[#F0FDFA] border-[#99F6E4]/80 text-[#0F766E]'
                                : 'bg-amber-50 border-amber-200/80 text-[#B45309]'
                          }`}
                        >
                          {tx.type === 'Earning' ? (
                            <ArrowDownLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          ) : tx.type === 'Refund' ? (
                            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>{tx.type}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#475569] whitespace-nowrap tabular-nums">
                        {formatDateTimeFull(tx.timestamp)}
                      </td>
                      <td className="py-3.5 px-4 text-[#0F172A] font-medium min-w-[180px]">
                        {tx.skillTitle}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#64748B] whitespace-nowrap tabular-nums">
                        {tx.bookingId}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#475569] min-w-[240px]">
                        {tx.description}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-mono font-bold whitespace-nowrap tabular-nums ${
                          isPositive
                            ? 'text-[#059669]'
                            : isZero
                              ? 'text-[#64748B]'
                              : 'text-[#0F172A]'
                        }`}
                      >
                        {isPositive ? `+${tx.amount}` : tx.amount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
