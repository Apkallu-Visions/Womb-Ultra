interface MonthlyBreakdownProps {
  months: string[];
  currentYearData: any;
  selectedYear: string;
  updateMonthData: (year: string, month: string, field: string, value: string) => void;
  lockedMonths: any;
}

export function MonthlyBreakdown({
  months,
  currentYearData,
  selectedYear,
  updateMonthData,
  lockedMonths,
}: MonthlyBreakdownProps) {
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-center mb-6 text-[#f5e6d3]">
        📅 Monthly Breakdown 📅
      </h2>
      {months.map((month) => {
        const monthData = currentYearData.months[month];
        const isLocked = lockedMonths[`${selectedYear}-${month}`];

        const affiliate = parseFloat(monthData.affiliateSales) || 0;
        const nonAffiliate = parseFloat(monthData.nonAffiliateSales) || 0;
        const subs = parseFloat(monthData.subscriptions) || 0;

        const totalRevenue = affiliate + nonAffiliate;
        const skyAffiliateCut = affiliate * 0.4;
        const pooledRevenue = totalRevenue - skyAffiliateCut;
        const profitToSplit = pooledRevenue - subs;
        const individualShare = profitToSplit / 3;

        return (
          <div
            key={month}
            className="bg-gradient-to-br from-[#3a1515]/90 to-[#6b2c2c]/90 backdrop-blur-sm p-6 rounded-2xl shadow-xl border-2 border-[#d4a373]/20"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-[#f5e6d3]">
                🕯️ {month} {selectedYear}
              </h3>
              {isLocked && (
                <span className="text-yellow-400 font-semibold">🔒 Locked</span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              {/* Input Fields */}
              <div>
                <label className="block text-[#d4a373] mb-2 font-semibold">
                  💸 Affiliate Sales
                </label>
                <input
                  type="number"
                  value={monthData.affiliateSales}
                  onChange={(e) =>
                    updateMonthData(selectedYear, month, 'affiliateSales', e.target.value)
                  }
                  disabled={isLocked}
                  className="w-full px-4 py-2 rounded-lg bg-yellow-100 text-gray-900 font-semibold focus:outline-none focus:ring-2 focus:ring-[#d4a373] disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-[#d4a373] mb-2 font-semibold">
                  💎 Non-Affiliate Sales
                </label>
                <input
                  type="number"
                  value={monthData.nonAffiliateSales}
                  onChange={(e) =>
                    updateMonthData(selectedYear, month, 'nonAffiliateSales', e.target.value)
                  }
                  disabled={isLocked}
                  className="w-full px-4 py-2 rounded-lg bg-yellow-100 text-gray-900 font-semibold focus:outline-none focus:ring-2 focus:ring-[#d4a373] disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-[#d4a373] mb-2 font-semibold">
                  📿 Subscriptions Paid
                </label>
                <input
                  type="number"
                  value={monthData.subscriptions}
                  onChange={(e) =>
                    updateMonthData(selectedYear, month, 'subscriptions', e.target.value)
                  }
                  disabled={isLocked}
                  className="w-full px-4 py-2 rounded-lg bg-yellow-100 text-gray-900 font-semibold focus:outline-none focus:ring-2 focus:ring-[#d4a373] disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Calculated Fields */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-green-900/40 p-3 rounded-lg border border-green-500/30">
                <div className="text-xs text-green-300 mb-1">Total Revenue</div>
                <div className="text-lg font-bold text-green-100">
                  ${totalRevenue.toFixed(2)}
                </div>
              </div>

              <div className="bg-green-900/40 p-3 rounded-lg border border-green-500/30">
                <div className="text-xs text-green-300 mb-1">Sky Cut (40%)</div>
                <div className="text-lg font-bold text-green-100">
                  ${skyAffiliateCut.toFixed(2)}
                </div>
              </div>

              <div className="bg-green-900/40 p-3 rounded-lg border border-green-500/30">
                <div className="text-xs text-green-300 mb-1">Pooled Revenue</div>
                <div className="text-lg font-bold text-green-100">
                  ${pooledRevenue.toFixed(2)}
                </div>
              </div>

              <div className="bg-green-900/40 p-3 rounded-lg border border-green-500/30">
                <div className="text-xs text-green-300 mb-1">Profit to Split</div>
                <div className="text-lg font-bold text-green-100">
                  ${profitToSplit.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="bg-[#8b4513]/40 p-3 rounded-lg border-2 border-[#d4a373]/50">
                <div className="text-xs text-[#d4a373] mb-1">🌸 Bliss Share</div>
                <div className="text-xl font-bold text-[#f5e6d3]">
                  ${individualShare.toFixed(2)}
                </div>
              </div>

              <div className="bg-[#8b4513]/40 p-3 rounded-lg border-2 border-[#d4a373]/50">
                <div className="text-xs text-[#d4a373] mb-1">🔥 Wyatt Share</div>
                <div className="text-xl font-bold text-[#f5e6d3]">
                  ${individualShare.toFixed(2)}
                </div>
              </div>

              <div className="bg-[#8b4513]/40 p-3 rounded-lg border-2 border-[#d4a373]/50">
                <div className="text-xs text-[#d4a373] mb-1">🌙 Josy Share</div>
                <div className="text-xl font-bold text-[#f5e6d3]">
                  ${individualShare.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
