import React, { useState, useEffect } from 'react';
import { SubscriptionPlanConfig, AdminUser } from '../../../types/admin';
import { fetchSubscriptionPlans, saveSubscriptionPlans } from '../../../utils/adminService';

interface VipPlansViewProps {
  currentAdmin: AdminUser;
}

export const VipPlansView: React.FC<VipPlansViewProps> = ({ currentAdmin }) => {
  const [plans, setPlans] = useState<SubscriptionPlanConfig[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Coupon Generator State
  const [couponCode, setCouponCode] = useState('SARA50VIP');
  const [discountPercent, setDiscountPercent] = useState(50);
  const [coupons, setCoupons] = useState([
    { code: 'SARA50VIP', discount: 50, uses: 142, maxUses: 500, active: true },
    { code: 'BESTIE100', discount: 100, uses: 28, maxUses: 50, active: true }
  ]);

  useEffect(() => {
    fetchSubscriptionPlans().then(setPlans);
  }, []);

  const handleSavePlans = async () => {
    setIsSaving(true);
    await saveSubscriptionPlans(plans, currentAdmin.uid, currentAdmin.email, currentAdmin.role);
    setIsSaving(false);
    setFeedback('VIP Subscription Plans matrix saved successfully!');
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCoupons([
      { code: couponCode.trim().toUpperCase(), discount: discountPercent, uses: 0, maxUses: 100, active: true },
      ...coupons
    ]);
    setFeedback(`Coupon ${couponCode.toUpperCase()} activated!`);
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">VIP Subscription Plans & Monetization</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure tiered pricing (INR), daily token allocations, voice allowances, and promotional coupon codes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {feedback && (
            <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
              {feedback}
            </div>
          )}
          <button
            onClick={handleSavePlans}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold text-xs shadow-lg shadow-amber-500/25 hover:opacity-95 transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-base">save</span>
            <span>{isSaving ? 'Saving...' : 'Deploy Plan Changes'}</span>
          </button>
        </div>
      </div>

      {/* Plans Matrix Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {plans.map((plan, index) => (
          <div
            key={plan.id}
            className={`p-6 rounded-3xl border shadow-xl flex flex-col justify-between space-y-5 ${
              plan.id === 'vip_max'
                ? 'bg-gradient-to-b from-purple-950/40 via-[#0F1424] to-[#0F1424] border-pink-500/40 ring-1 ring-pink-500/20'
                : plan.id === 'pro'
                ? 'bg-gradient-to-b from-indigo-950/40 via-[#0F1424] to-[#0F1424] border-indigo-500/40'
                : 'bg-[#0F1424]/90 border-slate-800'
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-md border ${
                  plan.id === 'vip_max' ? 'bg-pink-500/20 text-pink-300 border-pink-500/40' :
                  plan.id === 'pro' ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' :
                  'bg-slate-800 text-slate-400 border-slate-700'
                }`}>
                  {plan.badge}
                </span>

                <label className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold cursor-pointer">
                  <span>Available</span>
                  <input
                    type="checkbox"
                    checked={plan.isAvailable}
                    onChange={e => {
                      const copy = [...plans];
                      copy[index].isAvailable = e.target.checked;
                      setPlans(copy);
                    }}
                    className="accent-pink-500 rounded"
                  />
                </label>
              </div>

              <div>
                <input
                  type="text"
                  value={plan.name}
                  onChange={e => {
                    const copy = [...plans];
                    copy[index].name = e.target.value;
                    setPlans(copy);
                  }}
                  className="w-full text-lg font-black text-white bg-transparent border-b border-transparent focus:border-pink-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={plan.tagline}
                  onChange={e => {
                    const copy = [...plans];
                    copy[index].tagline = e.target.value;
                    setPlans(copy);
                  }}
                  className="w-full text-xs text-slate-400 bg-transparent border-b border-transparent focus:border-pink-500 focus:outline-none mt-1"
                />
              </div>

              {/* Pricing Inputs */}
              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-bold">Monthly (INR ₹)</span>
                  <input
                    type="number"
                    value={plan.priceMonthlyInr}
                    onChange={e => {
                      const copy = [...plans];
                      copy[index].priceMonthlyInr = parseInt(e.target.value) || 0;
                      setPlans(copy);
                    }}
                    className="w-24 px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-right font-black text-white focus:outline-none focus:border-pink-500"
                  />
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-bold">Yearly (INR ₹)</span>
                  <input
                    type="number"
                    value={plan.priceYearlyInr}
                    onChange={e => {
                      const copy = [...plans];
                      copy[index].priceYearlyInr = parseInt(e.target.value) || 0;
                      setPlans(copy);
                    }}
                    className="w-24 px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-right font-black text-white focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              {/* Quotas Inputs */}
              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-bold">Daily AI Requests</span>
                  <input
                    type="number"
                    value={plan.aiRequestLimitPerDay}
                    onChange={e => {
                      const copy = [...plans];
                      copy[index].aiRequestLimitPerDay = parseInt(e.target.value) || 0;
                      setPlans(copy);
                    }}
                    className="w-20 px-2 py-1 rounded-xl bg-slate-900 border border-slate-800 text-right font-bold text-slate-200"
                  />
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-bold">Voice Mins / Month</span>
                  <input
                    type="number"
                    value={plan.voiceCallLimitMinutes}
                    onChange={e => {
                      const copy = [...plans];
                      copy[index].voiceCallLimitMinutes = parseInt(e.target.value) || 0;
                      setPlans(copy);
                    }}
                    className="w-20 px-2 py-1 rounded-xl bg-slate-900 border border-slate-800 text-right font-bold text-slate-200"
                  />
                </div>
              </div>
            </div>

            {/* Features list */}
            <div className="space-y-1.5 pt-3 border-t border-slate-800 text-xs text-slate-300">
              <div className="text-[10px] font-black uppercase text-slate-500 tracking-wider mb-2">Included Perks</div>
              {plan.features.map((f, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-xs text-emerald-400">check</span>
                  <span className="text-slate-300 text-[11px]">{f}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Coupon Codes Manager */}
      <div className="p-6 rounded-3xl bg-[#0F1424]/90 border border-slate-800 space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <span className="material-symbols-outlined text-amber-400 text-base">local_offer</span>
          <span>Promotional Coupon Code Engine</span>
        </h2>

        <form onSubmit={handleCreateCoupon} className="flex flex-col sm:flex-row items-center gap-3">
          <input
            type="text"
            placeholder="COUPON CODE (e.g. SUMMER50)"
            value={couponCode}
            onChange={e => setCouponCode(e.target.value.toUpperCase())}
            className="w-full sm:w-64 px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-mono font-bold text-white uppercase placeholder-slate-500 focus:outline-none focus:border-pink-500"
          />

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="number"
              min={5}
              max={100}
              value={discountPercent}
              onChange={e => setDiscountPercent(parseInt(e.target.value) || 0)}
              className="w-24 px-3 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-white focus:outline-none focus:border-pink-500"
            />
            <span className="text-xs text-slate-400 font-bold">% OFF</span>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all border border-slate-700 cursor-pointer"
          >
            Create Coupon
          </button>
        </form>

        {/* Coupons List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
          {coupons.map((c, i) => (
            <div key={i} className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-mono text-xs font-black text-pink-400 tracking-wider">{c.code}</div>
                <div className="text-[10px] text-slate-400">{c.discount}% Discount • {c.uses}/{c.maxUses} used</div>
              </div>
              <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                ACTIVE
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
