import React, { useState } from 'react';
import { TransactionRecord, AdminUser } from '../../../types/admin';
import { processTransactionRefund } from '../../../utils/adminService';

interface PaymentManagementViewProps {
  transactions: TransactionRecord[];
  currentAdmin: AdminUser;
  onRefresh: () => void;
}

export const PaymentManagementView: React.FC<PaymentManagementViewProps> = ({
  transactions,
  currentAdmin,
  onRefresh
}) => {
  const [selectedTx, setSelectedTx] = useState<TransactionRecord | null>(null);
  const [refundReason, setRefundReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const totalSuccess = transactions
    .filter(t => t.status === 'SUCCESS')
    .reduce((acc, t) => acc + t.amount, 0);

  const handleRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTx || !refundReason.trim()) return;

    setIsProcessing(true);
    await processTransactionRefund(
      selectedTx.id,
      refundReason,
      currentAdmin.uid,
      currentAdmin.email,
      currentAdmin.role
    );
    setIsProcessing(false);
    setSelectedTx(null);
    setRefundReason('');
    setFeedback(`Refund authorized for ${selectedTx.transactionNumber}!`);
    setTimeout(() => setFeedback(null), 3000);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">Payments & Financial Ledger</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Audit VIP purchases, UPI gateways, automated billing logs, and issue authorized refunds.
          </p>
        </div>

        {feedback && (
          <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
            {feedback}
          </div>
        )}
      </div>

      {/* Revenue Locked Banner */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-lg">lock</span>
          </div>
          <div>
            <div className="text-xs font-bold text-amber-300">Monetization Status: Locked (Pre-Launch)</div>
            <p className="text-[11px] text-slate-400">
              Payment gateways and external billing are locked. Currently operating in zero-cost super-admin mode.
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-[10px] font-extrabold tracking-wider uppercase shrink-0">
          Locked
        </span>
      </div>

      {/* Top Revenue Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gross Settled Volume</span>
            <span className="text-[10px] font-bold text-amber-400">Locked</span>
          </div>
          <div className="text-2xl font-black text-white mt-1">₹0.00</div>
          <p className="text-[10px] text-slate-500 font-bold mt-1">0 External Invoices</p>
        </div>

        <div className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-lg">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Transactions</span>
          <div className="text-2xl font-black text-white mt-1">{transactions.length}</div>
          <p className="text-[10px] text-indigo-400 font-bold mt-1">Ready for UPI / Cards</p>
        </div>

        <div className="p-5 rounded-3xl bg-[#0F1424]/90 border border-slate-800 shadow-lg">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Refund Rate</span>
          <div className="text-2xl font-black text-white mt-1">
            0%
          </div>
          <p className="text-[10px] text-emerald-400 font-medium mt-1">Zero Chargebacks</p>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="rounded-3xl bg-[#0F1424]/90 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 text-[10px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Invoice #</th>
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Tier</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Method</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {transactions.map(tx => (
                <tr key={tx.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-white text-[11px]">
                    {tx.transactionNumber}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-white">{tx.userName}</div>
                    <div className="text-[10px] text-slate-400">{tx.userEmail}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-purple-500/20 text-purple-300 border border-purple-500/40">
                      {tx.planId}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-black text-white">
                    ₹{tx.amount}
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 font-medium">
                    {tx.paymentMethod}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                      tx.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      tx.status === 'REFUNDED' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {tx.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                    {new Date(tx.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {tx.status === 'SUCCESS' && (
                      <button
                        onClick={() => setSelectedTx(tx)}
                        className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold transition-all border border-slate-700"
                      >
                        Refund
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Refund Approval Modal */}
      {selectedTx && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handleRefund} className="w-full max-w-md bg-[#0F1424] border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white">Authorize Refund</h3>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs space-y-1">
              <div className="text-slate-400">Invoice: <span className="font-mono text-white font-bold">{selectedTx.transactionNumber}</span></div>
              <div className="text-slate-400">Customer: <span className="text-white font-bold">{selectedTx.userName} ({selectedTx.userEmail})</span></div>
              <div className="text-slate-400">Amount: <span className="text-emerald-400 font-bold">₹{selectedTx.amount}</span></div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                Mandatory Reason for Audit Log
              </label>
              <textarea
                required
                rows={3}
                value={refundReason}
                onChange={e => setRefundReason(e.target.value)}
                placeholder="E.g., Customer requested refund due to duplicate billing..."
                className="w-full p-3 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-pink-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="flex-1 py-2.5 rounded-2xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="flex-1 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold shadow-lg shadow-rose-600/25"
              >
                {isProcessing ? 'Processing...' : 'Confirm Refund'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
