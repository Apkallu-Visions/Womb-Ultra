import { MonthData, Subscription, BusinessExpense } from '../App';
import { useState, useMemo, useEffect, useRef } from 'react';
import { Plus, X, Lock, Unlock } from 'lucide-react';

// ============================================================================
// TYPES & CONSTANTS
// ============================================================================

interface MonthlyPayoutEngineProps {
  months: string[];
  monthsData: { [month: string]: MonthData };
  selectedYear: string;
  calculateMonth: (data: MonthData) => any;
  updateMonthData: (month: string, updates: Partial<MonthData>) => void;
  subscriptions: Subscription[];
  addSubscription: (name: string) => void;
  removeSubscription: (id: string) => void;
  updateSubscriptionAmount: (month: string, subId: string, amount: number) => void;
  businessExpenses: BusinessExpense[];
  addBusinessExpense: (name: string) => void;
  removeBusinessExpense: (id: string) => void;
  updateBusinessExpenseAmount: (month: string, expenseId: string, amount: number) => void;
  toggleMonthLock: (month: string) => void;
  isMonthLocked: (month: string) => boolean;
  isInputFocusedRef: React.MutableRefObject<boolean>;
}

const EMPTY_MONTH_DATA: MonthData = {
  personalSales: 0,
  affiliateSales: 0,
  rollOver: 0,
  subscriptions: {},
  businessExpenses: {},
  blissSplitAdjustment: 0,
  wyattSplitAdjustment: 0,
  josySplitAdjustment: 0,
  blissTaxWriteOffs: {},
  josyTaxWriteOffs: {},
};

const roundToTwo = (num: number): number => Math.round(num * 100) / 100;

// ============================================================================
// COMPONENT
// ============================================================================

export function MonthlyPayoutEngine({
  months,
  monthsData,
  selectedYear,
  updateMonthData,
  subscriptions,
  addSubscription,
  removeSubscription,
  updateSubscriptionAmount,
  businessExpenses,
  addBusinessExpense,
  removeBusinessExpense,
  updateBusinessExpenseAmount,
  toggleMonthLock,
  isMonthLocked,
  isInputFocusedRef
}: MonthlyPayoutEngineProps) {
  const [newSubName, setNewSubName] = useState('');
  const [showSubInput, setShowSubInput] = useState(false);
  const [newExpenseName, setNewExpenseName] = useState('');
  const [showExpenseInput, setShowExpenseInput] = useState(false);
  
  // Track roll over values locally while editing
  const [rollOverValues, setRollOverValues] = useState<{ [month: string]: string }>({});
  
  // Calculate all months
  const monthCalculations = useMemo(() => {
    return months.map((month) => {
      const data = monthsData[month] || EMPTY_MONTH_DATA;
      
      const rollOver = data.rollOver || 0;
      const skyAffiliateCut = roundToTwo((data.affiliateSales || 0) * 0.4);
      const pooledRevenue = roundToTwo(
        (data.personalSales || 0) + 
        ((data.affiliateSales || 0) - skyAffiliateCut) +
        rollOver
      );
      
      const totalSubscriptions = roundToTwo(
        Object.values(data.subscriptions || {}).reduce((sum, val) => sum + (val || 0), 0)
      );
      
      const totalBusinessExpenses = roundToTwo(
        Object.values(data.businessExpenses || {}).reduce((sum, val) => sum + (val || 0), 0)
      );
      
      const afterSubscriptions = roundToTwo(pooledRevenue - totalSubscriptions - totalBusinessExpenses);
      
      const blissPayout = data.blissSplitAdjustment || 0;
      const wyattPayout = data.wyattSplitAdjustment || 0;
      const josyPayout = data.josySplitAdjustment || 0;
      
      const remainingUnusedRevenue = roundToTwo(afterSubscriptions - (blissPayout + wyattPayout + josyPayout));
      
      return {
        skyAffiliateCut,
        pooledRevenue,
        totalSubscriptions,
        totalBusinessExpenses,
        afterSubscriptions,
        remainingUnusedRevenue
      };
    });
  }, [months, monthsData]);

  const handleAddSubscription = () => {
    if (newSubName.trim()) {
      addSubscription(newSubName.trim());
      setNewSubName('');
      setShowSubInput(false);
    }
  };

  const handleAddBusinessExpense = () => {
    if (newExpenseName.trim()) {
      addBusinessExpense(newExpenseName.trim());
      setNewExpenseName('');
      setShowExpenseInput(false);
    }
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="mb-12">
      <div className="mb-6">
        <h2 className="text-2xl text-center" style={{ color: '#8B4049' }}>
          🔥 Monthly Payout Engine
        </h2>
      </div>

      <div className="rounded-2xl shadow-lg overflow-hidden" style={{ backgroundColor: '#FBF8F3' }}>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse table-fixed">
            <thead>
              <tr style={{ backgroundColor: '#B8736E' }}>
                <th className="p-4 text-left sticky left-0 z-20 w-[200px]" style={{ backgroundColor: '#B8736E', color: '#FFFFFF' }}>
                  Month
                </th>
                {months.map(month => {
                  const isLocked = isMonthLocked(month);
                  return (
                    <th key={month} className="p-2 text-center" style={{ color: '#5A2E35' }}>
                      <div className="flex flex-col items-center gap-2">
                        <span className="text-sm">{month.substring(0, 3)}</span>
                        <button
                          onClick={() => toggleMonthLock(month)}
                          className="p-1.5 rounded-lg transition-all hover:scale-110"
                          style={{
                            backgroundColor: isLocked ? '#8B4049' : '#F9E8D0',
                            color: isLocked ? '#FDFBF7' : '#8B4049'
                          }}
                          title={isLocked ? 'Click to unlock month' : 'Click to lock month'}
                        >
                          {isLocked ? <Lock size={16} /> : <Unlock size={16} />}
                        </button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {/* REVENUE SECTION */}
              <tr>
                <td colSpan={13} className="p-3" style={{ backgroundColor: '#D4A5A5', color: '#5A2E35' }}>
                  <strong>REVENUE 🔥</strong>
                </td>
              </tr>
              
              {/* Roll Over Row - Golden yellow boxes */}
              <tr>
                <td className="p-3 sticky left-0 z-10" style={{ backgroundColor: '#FDFBF7', color: '#6B4039' }}>
                  Roll Over
                </td>
                {months.map(month => {
                  const monthData = monthsData[month] || EMPTY_MONTH_DATA;
                  const rollOverValue = monthData.rollOver;
                  // Show empty string only if rollOver is 0 or undefined, otherwise show the actual value
                  const displayValue = (rollOverValue === undefined || rollOverValue === 0) ? '' : rollOverValue;
                  
                  // Use year+month as the key so each year has its own local state
                  const stateKey = `${selectedYear}-${month}`;
                  
                  return (
                    <td key={month} className="p-2 text-center">
                      <input
                        type="number"
                        value={rollOverValues[stateKey] !== undefined ? rollOverValues[stateKey] : displayValue}
                        onChange={(e) => {
                          const inputVal = e.target.value;
                          
                          if (inputVal === '') {
                            updateMonthData(month, { rollOver: 0 });
                          } else {
                            const val = parseFloat(inputVal);
                            if (!isNaN(val)) {
                              updateMonthData(month, { rollOver: val });
                            }
                          }
                          setRollOverValues(prev => ({ ...prev, [stateKey]: inputVal }));
                        }}
                        onFocus={() => { isInputFocusedRef.current = true; }}
                        onBlur={() => { isInputFocusedRef.current = false; }}
                        disabled={isMonthLocked(month)}
                        className="w-full p-2 rounded-lg text-center border-2 border-transparent focus:border-[#F0C848] outline-none disabled:opacity-50 disabled:cursor-not-allowed text-lg font-semibold"
                        style={{ backgroundColor: '#F0C848', color: '#5A3D1A' }}
                        placeholder="0"
                      />
                    </td>
                  );
                })}
              </tr>
              
              {/* Personal Sales Row */}
              <tr>
                <td className="p-3 sticky left-0 z-10" style={{ backgroundColor: '#FDFBF7', color: '#6B4039' }}>
                  Personal Sales
                </td>
                {months.map(month => (
                  <td key={month} className="p-2 text-center">
                    <input
                      type="number"
                      value={monthsData[month]?.personalSales || ''}
                      onChange={(e) => updateMonthData(month, { personalSales: parseFloat(e.target.value) || 0 })}
                      onFocus={() => { isInputFocusedRef.current = true; }}
                      onBlur={() => { isInputFocusedRef.current = false; }}
                      disabled={isMonthLocked(month)}
                      className="w-full p-2 rounded-lg text-center border-2 border-transparent focus:border-[#C4897B] outline-none disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                      style={{ backgroundColor: '#F9E8D0', color: '#6B4039' }}
                      placeholder="0"
                    />
                  </td>
                ))}
              </tr>
              
              {/* Affiliate Sales Row */}
              <tr>
                <td className="p-3 sticky left-0 z-10" style={{ backgroundColor: '#FDFBF7', color: '#6B4039' }}>
                  Affiliate Sales
                </td>
                {months.map(month => (
                  <td key={month} className="p-2 text-center">
                    <input
                      type="number"
                      value={monthsData[month]?.affiliateSales || ''}
                      onChange={(e) => updateMonthData(month, { affiliateSales: parseFloat(e.target.value) || 0 })}
                      onFocus={() => { isInputFocusedRef.current = true; }}
                      onBlur={() => { isInputFocusedRef.current = false; }}
                      disabled={isMonthLocked(month)}
                      className="w-full p-2 rounded-lg text-center border-2 border-transparent focus:border-[#C4897B] outline-none disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                      style={{ backgroundColor: '#F9E8D0', color: '#6B4039' }}
                      placeholder="0"
                    />
                  </td>
                ))}
              </tr>
              
              {/* Sky Affiliate Cut Row */}
              <tr style={{ backgroundColor: '#F5EDE4' }}>
                <td className="p-3 sticky left-0 z-10" style={{ backgroundColor: '#F5EDE4', color: '#6B4039' }}>
                  Sky Affiliate (40%)
                </td>
                {monthCalculations.map((calc, index) => (
                  <td key={months[index]} className="p-2 text-center">
                    <div className="p-2 rounded-lg" style={{ backgroundColor: '#C9E4B8', color: '#3B5A2F', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                      €{calc.skyAffiliateCut.toFixed(2)}
                    </div>
                  </td>
                ))}
              </tr>
              
              {/* Total Revenue Pool Row */}
              <tr style={{ backgroundColor: '#F5EDE4' }}>
                <td className="p-3 sticky left-0 z-10" style={{ backgroundColor: '#F5EDE4', color: '#6B4039' }}>
                  Total Revenue Pool
                </td>
                {monthCalculations.map((calc, index) => (
                  <td key={months[index]} className="p-2 text-center">
                    <div className="p-2 rounded-lg" style={{ backgroundColor: '#C9E4B8', color: '#3B5A2F', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                      €{calc.pooledRevenue.toFixed(2)}
                    </div>
                  </td>
                ))}
              </tr>

              {/* SUBSCRIPTIONS SECTION */}
              <tr>
                <td colSpan={13} className="p-3" style={{ backgroundColor: '#C4897B', color: '#FDFBF7' }}>
                  <div className="flex items-center gap-3">
                    <strong>SUBSCRIPTIONS 🕯️</strong>
                    {showSubInput ? (
                      <div className="flex items-center gap-2 flex-1">
                        <input
                          type="text"
                          value={newSubName}
                          onChange={(e) => setNewSubName(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddSubscription()}
                          placeholder="Subscription name"
                          className="flex-1 p-2 rounded-lg border-2"
                          style={{ borderColor: '#C4897B', color: '#6B4039' }}
                          autoFocus
                        />
                        <button
                          onClick={handleAddSubscription}
                          className="p-2 rounded-full transition-all hover:scale-110"
                          style={{ backgroundColor: '#8B4049', color: '#FDFBF7' }}
                        >
                          <Plus size={16} />
                        </button>
                        <button
                          onClick={() => {
                            setShowSubInput(false);
                            setNewSubName('');
                          }}
                          className="p-2 rounded-full transition-all hover:scale-110"
                          style={{ backgroundColor: '#C4897B', color: '#FDFBF7' }}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowSubInput(true)}
                        className="p-2 rounded-full transition-all hover:scale-110 shadow-lg"
                        style={{ backgroundColor: '#8B4049', color: '#FDFBF7' }}
                        title="Add Subscription"
                      >
                        <Plus size={18} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
              
              {/* Subscription Items */}
              {subscriptions.map(sub => (
                <tr key={sub.id}>
                  <td className="p-3 sticky left-0 z-10 flex items-center justify-between" style={{ backgroundColor: '#FDFBF7', color: '#6B4039' }}>
                    <span>{sub.name}</span>
                    <button
                      onClick={() => removeSubscription(sub.id)}
                      className="ml-2 p-1 rounded hover:bg-red-100"
                      style={{ color: '#8B4049' }}
                    >
                      <X size={16} />
                    </button>
                  </td>
                  {months.map(month => (
                    <td key={month} className="p-2 text-center">
                      <input
                        type="number"
                        value={monthsData[month]?.subscriptions?.[sub.id] || ''}
                        onChange={(e) => updateSubscriptionAmount(month, sub.id, parseFloat(e.target.value) || 0)}
                        onFocus={() => { isInputFocusedRef.current = true; }}
                        onBlur={() => { isInputFocusedRef.current = false; }}
                        disabled={isMonthLocked(month)}
                        className="w-full p-2 rounded-lg text-center border-2 border-transparent focus:border-[#C4897B] outline-none disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                        style={{ backgroundColor: '#F9E8D0', color: '#6B4039' }}
                        placeholder="0"
                      />
                    </td>
                  ))}
                </tr>
              ))}
              
              {/* Total Subscriptions Row */}
              <tr style={{ backgroundColor: '#F5EDE4' }}>
                <td className="p-3 sticky left-0 z-10" style={{ backgroundColor: '#F5EDE4', color: '#6B4039' }}>
                  <strong>Total Subscriptions</strong>
                </td>
                {monthCalculations.map((calc, index) => (
                  <td key={months[index]} className="p-2 text-center">
                    <div className="p-2 rounded-lg" style={{ backgroundColor: '#C9E4B8', color: '#3B5A2F', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                      €{calc.totalSubscriptions.toFixed(2)}
                    </div>
                  </td>
                ))}
              </tr>

              {/* BUSINESS EXPENSES SECTION */}
              <tr>
                <td colSpan={13} className="p-3" style={{ backgroundColor: '#C4897B', color: '#FDFBF7' }}>
                  <div className="flex items-center gap-3">
                    <strong>BUSINESS EXPENSES 💼</strong>
                    {showExpenseInput ? (
                      <div className="flex items-center gap-2 flex-1">
                        <input
                          type="text"
                          value={newExpenseName}
                          onChange={(e) => setNewExpenseName(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddBusinessExpense()}
                          placeholder="Expense name"
                          className="flex-1 p-2 rounded-lg border-2"
                          style={{ borderColor: '#C4897B', color: '#6B4039' }}
                          autoFocus
                        />
                        <button
                          onClick={handleAddBusinessExpense}
                          className="p-2 rounded-full transition-all hover:scale-110"
                          style={{ backgroundColor: '#8B4049', color: '#FDFBF7' }}
                        >
                          <Plus size={16} />
                        </button>
                        <button
                          onClick={() => {
                            setShowExpenseInput(false);
                            setNewExpenseName('');
                          }}
                          className="p-2 rounded-full transition-all hover:scale-110"
                          style={{ backgroundColor: '#C4897B', color: '#FDFBF7' }}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowExpenseInput(true)}
                        className="p-2 rounded-full transition-all hover:scale-110 shadow-lg"
                        style={{ backgroundColor: '#8B4049', color: '#FDFBF7' }}
                        title="Add Business Expense"
                      >
                        <Plus size={18} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
              
              {/* Business Expense Items */}
              {businessExpenses.map(expense => (
                <tr key={expense.id}>
                  <td className="p-3 sticky left-0 z-10 flex items-center justify-between" style={{ backgroundColor: '#FDFBF7', color: '#6B4039' }}>
                    <span>{expense.name}</span>
                    <button
                      onClick={() => removeBusinessExpense(expense.id)}
                      className="ml-2 p-1 rounded hover:bg-red-100"
                      style={{ color: '#8B4049' }}
                    >
                      <X size={16} />
                    </button>
                  </td>
                  {months.map(month => (
                    <td key={month} className="p-2 text-center">
                      <input
                        type="number"
                        value={monthsData[month]?.businessExpenses?.[expense.id] || ''}
                        onChange={(e) => updateBusinessExpenseAmount(month, expense.id, parseFloat(e.target.value) || 0)}
                        onFocus={() => { isInputFocusedRef.current = true; }}
                        onBlur={() => { isInputFocusedRef.current = false; }}
                        disabled={isMonthLocked(month)}
                        className="w-full p-2 rounded-lg text-center border-2 border-transparent focus:border-[#C4897B] outline-none disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                        style={{ backgroundColor: '#F9E8D0', color: '#6B4039' }}
                        placeholder="0"
                      />
                    </td>
                  ))}
                </tr>
              ))}
              
              {/* Total Business Expenses Row */}
              <tr style={{ backgroundColor: '#F5EDE4' }}>
                <td className="p-3 sticky left-0 z-10" style={{ backgroundColor: '#F5EDE4', color: '#6B4039' }}>
                  <strong>Total Business Expenses</strong>
                </td>
                {monthCalculations.map((calc, index) => (
                  <td key={months[index]} className="p-2 text-center">
                    <div className="p-2 rounded-lg" style={{ backgroundColor: '#C9E4B8', color: '#3B5A2F', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                      €{calc.totalBusinessExpenses.toFixed(2)}
                    </div>
                  </td>
                ))}
              </tr>

              {/* FINAL PAYOUTS SECTION */}
              <tr>
                <td colSpan={13} className="p-3" style={{ backgroundColor: '#D4A5A5', color: '#5A2E35' }}>
                  <strong>FINAL PAYOUTS 💰</strong>
                </td>
              </tr>
              
              {/* Total After Expenses Row */}
              <tr style={{ backgroundColor: '#F5EDE4' }}>
                <td className="p-3 sticky left-0 z-10" style={{ backgroundColor: '#F5EDE4', color: '#6B4039' }}>
                  <strong>Total After Expenses</strong>
                </td>
                {monthCalculations.map((calc, index) => (
                  <td key={months[index]} className="p-2 text-center">
                    <div className="p-2 rounded-lg font-semibold text-lg" style={{ backgroundColor: '#C9E4B8', color: '#3B5A2F', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                      €{calc.afterSubscriptions.toFixed(2)}
                    </div>
                  </td>
                ))}
              </tr>
              
              {/* Bliss Payout Row */}
              <tr style={{ backgroundColor: '#F5EDE4' }}>
                <td className="p-3 sticky left-0 z-10" style={{ backgroundColor: '#F5EDE4', color: '#6B4039' }}>
                  <strong>🌹 Bliss Payout</strong>
                </td>
                {months.map((month, index) => (
                  <td key={month} className="p-2 text-center">
                    <input
                      type="number"
                      value={monthsData[month]?.blissSplitAdjustment || ''}
                      onChange={(e) => updateMonthData(month, { blissSplitAdjustment: parseFloat(e.target.value) || 0 })}
                      onFocus={() => { isInputFocusedRef.current = true; }}
                      onBlur={() => { isInputFocusedRef.current = false; }}
                      disabled={isMonthLocked(month)}
                      className="w-full p-2 rounded-lg text-center border-2 border-transparent focus:border-[#C4897B] outline-none disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                      style={{ backgroundColor: '#F9E8D0', color: '#6B4039' }}
                      placeholder={(monthCalculations[index].afterSubscriptions / 3).toFixed(2)}
                    />
                  </td>
                ))}
              </tr>
              
              {/* Wyatt Payout Row */}
              <tr style={{ backgroundColor: '#F5EDE4' }}>
                <td className="p-3 sticky left-0 z-10" style={{ backgroundColor: '#F5EDE4', color: '#6B4039' }}>
                  <strong>🌹 Wyatt Payout</strong>
                </td>
                {months.map((month, index) => (
                  <td key={month} className="p-2 text-center">
                    <input
                      type="number"
                      value={monthsData[month]?.wyattSplitAdjustment || ''}
                      onChange={(e) => updateMonthData(month, { wyattSplitAdjustment: parseFloat(e.target.value) || 0 })}
                      onFocus={() => { isInputFocusedRef.current = true; }}
                      onBlur={() => { isInputFocusedRef.current = false; }}
                      disabled={isMonthLocked(month)}
                      className="w-full p-2 rounded-lg text-center border-2 border-transparent focus:border-[#C4897B] outline-none disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                      style={{ backgroundColor: '#F9E8D0', color: '#6B4039' }}
                      placeholder={(monthCalculations[index].afterSubscriptions / 3).toFixed(2)}
                    />
                  </td>
                ))}
              </tr>
              
              {/* Josy Payout Row */}
              <tr style={{ backgroundColor: '#F5EDE4' }}>
                <td className="p-3 sticky left-0 z-10" style={{ backgroundColor: '#F5EDE4', color: '#6B4039' }}>
                  <strong>🌹 Josy Payout</strong>
                </td>
                {months.map((month, index) => (
                  <td key={month} className="p-2 text-center">
                    <input
                      type="number"
                      value={monthsData[month]?.josySplitAdjustment || ''}
                      onChange={(e) => updateMonthData(month, { josySplitAdjustment: parseFloat(e.target.value) || 0 })}
                      onFocus={() => { isInputFocusedRef.current = true; }}
                      onBlur={() => { isInputFocusedRef.current = false; }}
                      disabled={isMonthLocked(month)}
                      className="w-full p-2 rounded-lg text-center border-2 border-transparent focus:border-[#C4897B] outline-none disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                      style={{ backgroundColor: '#F9E8D0', color: '#6B4039' }}
                      placeholder={(monthCalculations[index].afterSubscriptions / 3).toFixed(2)}
                    />
                  </td>
                ))}
              </tr>
              
              {/* Remaining Allocation Row */}
              <tr style={{ backgroundColor: '#F5EDE4' }}>
                <td className="p-3 sticky left-0 z-10" style={{ backgroundColor: '#F5EDE4', color: '#6B4039' }}>
                  <strong>Remaining Allocation</strong>
                </td>
                {monthCalculations.map((calc, index) => (
                  <td key={months[index]} className="p-2 text-center">
                    <div className="p-2 rounded-lg font-semibold" style={{ backgroundColor: '#F0C848', color: '#5A3D1A', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                      €{calc.remainingUnusedRevenue.toFixed(2)}
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}