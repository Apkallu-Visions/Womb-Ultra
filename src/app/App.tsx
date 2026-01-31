import { useState, useEffect, useMemo, useRef } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Settings, LogOut } from 'lucide-react';
import { YearSummary } from './components/YearSummary';
import { MonthlyPayoutEngine } from './components/MonthlyPayoutEngine';
import { BusinessExpenseTaxWriteOff } from './components/BusinessExpenseTaxWriteOff';
import { YearAddButton } from './components/YearAddButton';
import { AdminPanel } from './components/AdminPanel';
import { AdminLoginModal } from './components/AdminLoginModal';
import { ExportButton } from './components/ExportButton';
import { TaxExportButton } from './components/TaxExportButton';
import { UserNamePrompt } from './components/UserNamePrompt';
import { saveFinancialData, loadFinancialData, addAuditLogEntry } from '../../utils/api';

// ============================================================================
// TYPES
// ============================================================================

export interface Subscription {
  id: string;
  name: string;
}

export interface BusinessExpense {
  id: string;
  name: string;
  color?: string;
}

export interface MonthData {
  personalSales: number;
  affiliateSales: number;
  rollOver: number;
  subscriptions: { [subId: string]: number };
  businessExpenses: { [expenseId: string]: number };
  blissSplitAdjustment: number;
  wyattSplitAdjustment: number;
  josySplitAdjustment: number;
  blissTaxWriteOffs: { [category: string]: number };
  josyTaxWriteOffs: { [category: string]: number };
}

export interface YearData {
  subscriptions: Subscription[];
  businessExpenses: BusinessExpense[];
  monthsData: { [month: string]: MonthData };
}

// ============================================================================
// CONSTANTS
// ============================================================================

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const CURRENT_YEAR = '2025';

const DEFAULT_BUBBLES = [
  'totalRevenue', 'netRevenue', 'skyAffiliate', 'subscriptions', 
  'remainingUnused', 'bliss', 'wyatt', 'josy'
];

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

// Helper function to avoid floating point precision issues
const roundToTwo = (num: number): number => {
  return Math.round(num * 100) / 100;
};

const FIELD_NAME_MAP: { [key: string]: string } = {
  'personalSales': 'Personal Sales',
  'affiliateSales': 'Affiliate Sales',
  'rollOver': 'Roll Over',
  'blissSplitAdjustment': '🌹 Bliss Payout',
  'wyattSplitAdjustment': '🌹 Wyatt Payout',
  'josySplitAdjustment': '🌹 Josy Payout'
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function createEmptyYearData(): YearData {
  const monthsData: { [month: string]: MonthData } = {};
  MONTHS.forEach(month => {
    monthsData[month] = { ...EMPTY_MONTH_DATA };
  });
  return {
    subscriptions: [],
    businessExpenses: [],
    monthsData
  };
}

function cleanYearData(data: any): { [year: string]: YearData } {
  const cleanedYearsData: { [year: string]: YearData } = {};
  
  Object.keys(data.yearsData).forEach(year => {
    cleanedYearsData[year] = {
      subscriptions: data.yearsData[year].subscriptions || [],
      businessExpenses: data.yearsData[year].businessExpenses || [],
      monthsData: {}
    };
    
    MONTHS.forEach(month => {
      const monthData = data.yearsData[year].monthsData?.[month];
      cleanedYearsData[year].monthsData[month] = {
        personalSales: monthData?.personalSales || 0,
        affiliateSales: monthData?.affiliateSales || 0,
        rollOver: monthData?.rollOver || 0,
        subscriptions: monthData?.subscriptions || {},
        businessExpenses: monthData?.businessExpenses || {},
        blissSplitAdjustment: monthData?.blissSplitAdjustment || 0,
        wyattSplitAdjustment: monthData?.wyattSplitAdjustment || 0,
        josySplitAdjustment: monthData?.josySplitAdjustment || 0,
        blissTaxWriteOffs: monthData?.blissTaxWriteOffs || {},
        josyTaxWriteOffs: monthData?.josyTaxWriteOffs || {},
      };
    });
  });
  
  return cleanedYearsData;
}

function calculateMonthlyFinancials(data: MonthData) {
  const totalRevenue = (data.personalSales || 0) + (data.affiliateSales || 0);
  const skyAffiliateCut = (data.affiliateSales || 0) * 0.4;
  const pooledRevenue = (data.personalSales || 0) + ((data.affiliateSales || 0) - skyAffiliateCut) + (data.rollOver || 0);
  
  const totalSubscriptions = Object.values(data.subscriptions || {})
    .reduce((sum, value) => sum + (value || 0), 0);
  
  const totalBusinessExpenses = Object.values(data.businessExpenses || {})
    .reduce((sum, value) => sum + (value || 0), 0);
  
  const afterSubscriptions = pooledRevenue - totalSubscriptions - totalBusinessExpenses;
  
  const blissPayout = data.blissSplitAdjustment || 0;
  const wyattPayout = data.wyattSplitAdjustment || 0;
  const josyPayout = data.josySplitAdjustment || 0;

  const remainingUnusedRevenue = afterSubscriptions - (blissPayout + wyattPayout + josyPayout);
  const netRevenue = pooledRevenue - totalSubscriptions - totalBusinessExpenses;

  return {
    totalRevenue,
    netRevenue,
    skyAffiliateCut,
    pooledRevenue,
    totalSubscriptions,
    totalBusinessExpenses,
    afterSubscriptions,
    blissPayout,
    wyattPayout,
    josyPayout,
    remainingUnusedRevenue,
  };
}

const EMPTY_CALCULATIONS = {
  totalRevenue: 0,
  netRevenue: 0,
  skyAffiliateCut: 0,
  pooledRevenue: 0,
  totalSubscriptions: 0,
  totalBusinessExpenses: 0,
  afterSubscriptions: 0,
  blissPayout: 0,
  wyattPayout: 0,
  josyPayout: 0,
  remainingUnusedRevenue: 0,
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function App() {
  // State
  const [userName, setUserName] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);
  const [years, setYears] = useState<string[]>([CURRENT_YEAR]);
  const [bubbleOrder, setBubbleOrder] = useState<string[]>(DEFAULT_BUBBLES);
  const [lockedMonths, setLockedMonths] = useState<{ [key: string]: boolean }>({});
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [yearsData, setYearsData] = useState<{ [year: string]: YearData }>(() => ({
    [CURRENT_YEAR]: createEmptyYearData()
  }));

  const currentYearData = yearsData[selectedYear];
  const subscriptions = currentYearData?.subscriptions || [];
  const businessExpenses = currentYearData?.businessExpenses || [];
  const monthsData = currentYearData?.monthsData || {};

  // Calculate month (backward compatible - for components that don't need roll over)
  const calculateMonth = (data: MonthData) => {
    if (!data) return EMPTY_CALCULATIONS;
    return calculateMonthlyFinancials(data);
  };

  // Calculate year totals
  const yearTotals = useMemo(() => {
    let totalRevenue = 0;
    let netProfit = 0; // Changed from netRevenue - this will be the last month's remaining allocation
    let totalSkyAffiliate = 0;
    let totalSubscriptions = 0;
    let totalBliss = 0;
    let totalWyatt = 0;
    let totalJosy = 0;
    let totalRemainingUnused = 0;

    const businessExpenseTotals: { [id: string]: number } = {};
    businessExpenses.forEach(be => (businessExpenseTotals[be.id] = 0));

    // Find the last month with data and calculate with roll over
    let lastMonthWithData: string | null = null;
    let lastMonthIndex = -1;

    MONTHS.forEach((month, index) => {
      const data = monthsData[month];
      if (!data) return;
      
      // Track the last month that has any data
      if (data.personalSales || data.affiliateSales || 
          Object.keys(data.subscriptions || {}).length > 0 ||
          Object.keys(data.businessExpenses || {}).length > 0) {
        lastMonthWithData = month;
        lastMonthIndex = index;
      }
      
      const calc = calculateMonth(data);
      totalRevenue += calc.totalRevenue;
      totalSkyAffiliate += calc.skyAffiliateCut;
      totalSubscriptions += calc.totalSubscriptions;
      totalBliss += calc.blissPayout;
      totalWyatt += calc.wyattPayout;
      totalJosy += calc.josyPayout;
      totalRemainingUnused += calc.remainingUnusedRevenue;

      businessExpenses.forEach(be => {
        businessExpenseTotals[be.id] += data.businessExpenses?.[be.id] || 0;
      });
    });

    // Calculate Net Profit = the last month's remaining allocation
    if (lastMonthWithData !== null && lastMonthIndex >= 0) {
      const lastMonth = MONTHS[lastMonthIndex];
      const lastData = monthsData[lastMonth] || EMPTY_MONTH_DATA;
      const lastCalc = calculateMonth(lastData);
      netProfit = lastCalc.remainingUnusedRevenue;
    }

    // Calculate ALL-TIME revenue across ALL years
    let allTimeRevenue = 0;
    years.forEach(year => {
      const yearData = yearsData[year];
      if (!yearData) return;
      
      MONTHS.forEach(month => {
        const data = yearData.monthsData[month];
        if (!data) return;
        
        allTimeRevenue += (data.personalSales || 0) + (data.affiliateSales || 0);
      });
    });

    const total = totalBliss + totalWyatt + totalJosy + totalRemainingUnused;
    const netProfitPercent = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    const skyAffiliatePercent = totalRevenue > 0 ? (totalSkyAffiliate / totalRevenue) * 100 : 0;
    const subscriptionsPercent = totalRevenue > 0 ? (totalSubscriptions / totalRevenue) * 100 : 0;
    const blissPercent = total > 0 ? (totalBliss / total) * 100 : 0;
    const wyattPercent = total > 0 ? (totalWyatt / total) * 100 : 0;
    const josyPercent = total > 0 ? (totalJosy / total) * 100 : 0;

    const businessExpensePercents: { [id: string]: number } = {};
    businessExpenses.forEach(be => {
      businessExpensePercents[be.id] = totalRevenue > 0 
        ? (businessExpenseTotals[be.id] / totalRevenue) * 100 
        : 0;
    });

    return {
      totalRevenue,
      allTimeRevenue,
      netRevenue: netProfit, // Keep the property name for compatibility
      netRevenuePercent: netProfitPercent, // Keep the property name for compatibility
      totalSkyAffiliate,
      skyAffiliatePercent,
      totalSubscriptions,
      subscriptionsPercent,
      totalBliss,
      totalWyatt,
      totalJosy,
      totalRemainingUnused,
      total,
      blissPercent,
      wyattPercent,
      josyPercent,
      businessExpenseTotals,
      businessExpensePercents,
    };
  }, [monthsData, businessExpenses, years, yearsData]);

  // ============================================================================
  // DATA LOADING & SAVING
  // ============================================================================

  useEffect(() => {
    async function loadData() {
      try {
        const data = await loadFinancialData();
        
        if (data && data.yearsData) {
          if (data.years) setYears(data.years);
          if (data.yearsData) {
            const cleaned = cleanYearData(data);
            setYearsData(cleaned);
          }
          if (data.selectedYear) setSelectedYear(data.selectedYear);
          
          // Validate bubble order
          if (data.bubbleOrder && Array.isArray(data.bubbleOrder) && data.bubbleOrder.length >= 8) {
            const hasAllCorrect = DEFAULT_BUBBLES.every(id => data.bubbleOrder.includes(id));
            if (hasAllCorrect) setBubbleOrder(data.bubbleOrder);
          }
          
          if (data.lockedMonths) setLockedMonths(data.lockedMonths);
        }
      } catch (error) {
        console.error('Error loading data:', error);
      }
      setIsLoading(false);
    }

    loadData();
  }, []);

  // Save data with debounce
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastEditTimeRef = useRef(Date.now());
  const isInputFocusedRef = useRef(false);

  useEffect(() => {
    if (isLoading || !userName) return;

    lastEditTimeRef.current = Date.now();

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      setIsSaving(true);
      
      await saveFinancialData({
        years,
        yearsData,
        selectedYear,
        bubbleOrder,
        lockedMonths,
        userName
      });
      setIsSaving(false);
    }, 500); // Reduced from 1000ms to 500ms for faster saves

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [yearsData, years, selectedYear, bubbleOrder, lockedMonths, isLoading, userName]);

  // Poll for updates every 5 seconds
  useEffect(() => {
    if (!userName || isLoading) return;

    const pollInterval = setInterval(async () => {
      // Skip polling if user is actively typing OR edited within last 5 seconds
      const timeSinceLastEdit = Date.now() - lastEditTimeRef.current;
      if (isSaving || timeSinceLastEdit < 5000 || isInputFocusedRef.current) {
        return;
      }
      
      try {
        const data = await loadFinancialData();
        if (data && data.yearsData) {
          if (data.years) setYears(data.years);
          if (data.yearsData) setYearsData(cleanYearData(data));
          if (data.selectedYear) setSelectedYear(data.selectedYear);
          
          if (data.bubbleOrder && Array.isArray(data.bubbleOrder)) {
            const hasAllCorrect = DEFAULT_BUBBLES.every(id => data.bubbleOrder.includes(id));
            if (hasAllCorrect) setBubbleOrder(data.bubbleOrder);
          }
          
          if (data.lockedMonths) setLockedMonths(data.lockedMonths);
        }
      } catch (error) {
        console.error('Error polling data:', error);
      }
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [userName, isSaving, isLoading]);

  // ============================================================================
  // DATA MUTATION FUNCTIONS
  // ============================================================================

  const updateMonthData = (month: string, updates: Partial<MonthData>) => {
    const oldData = monthsData[month] || { ...EMPTY_MONTH_DATA };
    
    // Log changes to audit log
    Object.keys(updates).forEach((key) => {
      const oldValue = oldData[key as keyof MonthData];
      const newValue = updates[key as keyof MonthData];
      
      if (oldValue !== newValue && userName) {
        const fieldName = FIELD_NAME_MAP[key] || key;
        addAuditLogEntry({
          year: selectedYear,
          month: month,
          field: fieldName,
          oldValue: oldValue,
          newValue: newValue,
          userName: userName
        });
      }
    });
    
    const newData = { ...oldData, ...updates };
    
    setYearsData(prev => ({
      ...prev,
      [selectedYear]: {
        ...prev[selectedYear],
        monthsData: {
          ...prev[selectedYear].monthsData,
          [month]: newData
        }
      }
    }));
  };

  const addSubscription = (name: string) => {
    const newSub: Subscription = {
      id: `sub_${Date.now()}`,
      name
    };
    setYearsData(prev => ({
      ...prev,
      [selectedYear]: {
        ...prev[selectedYear],
        subscriptions: [...prev[selectedYear].subscriptions, newSub]
      }
    }));
  };

  const removeSubscription = (id: string) => {
    setYearsData(prev => ({
      ...prev,
      [selectedYear]: {
        ...prev[selectedYear],
        subscriptions: prev[selectedYear].subscriptions.filter(s => s.id !== id),
        monthsData: Object.fromEntries(
          Object.entries(prev[selectedYear].monthsData).map(([month, data]) => {
            const { [id]: removed, ...rest } = data.subscriptions;
            return [month, { ...data, subscriptions: rest }];
          })
        )
      }
    }));
  };

  const updateSubscriptionAmount = (month: string, subId: string, amount: number) => {
    const oldAmount = monthsData[month]?.subscriptions[subId] || 0;
    const subName = subscriptions.find(s => s.id === subId)?.name || subId;
    
    if (oldAmount !== amount && userName) {
      addAuditLogEntry({
        year: selectedYear,
        month: month,
        field: `Subscription: ${subName}`,
        oldValue: oldAmount,
        newValue: amount,
        userName: userName
      });
    }
    
    setYearsData(prev => ({
      ...prev,
      [selectedYear]: {
        ...prev[selectedYear],
        monthsData: {
          ...prev[selectedYear].monthsData,
          [month]: {
            ...prev[selectedYear].monthsData[month],
            subscriptions: {
              ...prev[selectedYear].monthsData[month].subscriptions,
              [subId]: amount
            }
          }
        }
      }
    }));
  };

  const addBusinessExpense = (name: string) => {
    const newExpense: BusinessExpense = {
      id: `exp_${Date.now()}`,
      name,
      color: '#A86F5D'
    };
    setYearsData(prev => ({
      ...prev,
      [selectedYear]: {
        ...prev[selectedYear],
        businessExpenses: [...prev[selectedYear].businessExpenses, newExpense]
      }
    }));
    
    setBubbleOrder(prev => [...prev, newExpense.id]);
  };

  const removeBusinessExpense = (id: string) => {
    setYearsData(prev => ({
      ...prev,
      [selectedYear]: {
        ...prev[selectedYear],
        businessExpenses: prev[selectedYear].businessExpenses.filter(e => e.id !== id),
        monthsData: Object.fromEntries(
          Object.entries(prev[selectedYear].monthsData).map(([month, data]) => {
            const { [id]: removed, ...rest } = data.businessExpenses;
            return [month, { ...data, businessExpenses: rest }];
          })
        )
      }
    }));
  };

  const updateBusinessExpenseAmount = (month: string, expenseId: string, amount: number) => {
    const oldAmount = monthsData[month]?.businessExpenses[expenseId] || 0;
    const expenseName = businessExpenses.find(e => e.id === expenseId)?.name || expenseId;
    
    if (oldAmount !== amount && userName) {
      addAuditLogEntry({
        year: selectedYear,
        month: month,
        field: `Business Expense: ${expenseName}`,
        oldValue: oldAmount,
        newValue: amount,
        userName: userName
      });
    }
    
    setYearsData(prev => ({
      ...prev,
      [selectedYear]: {
        ...prev[selectedYear],
        monthsData: {
          ...prev[selectedYear].monthsData,
          [month]: {
            ...prev[selectedYear].monthsData[month],
            businessExpenses: {
              ...prev[selectedYear].monthsData[month].businessExpenses,
              [expenseId]: amount
            }
          }
        }
      }
    }));
  };

  const toggleMonthLock = (month: string) => {
    setLockedMonths(prev => ({
      ...prev,
      [month]: !prev[month]
    }));
  };

  const isMonthLocked = (month: string) => {
    return lockedMonths[month] || false;
  };

  const addYear = (year: string) => {
    if (!years.includes(year)) {
      setYears(prev => [...prev, year].sort());
      setYearsData(prev => ({
        ...prev,
        [year]: createEmptyYearData()
      }));
    }
  };

  const removeYear = (year: string) => {
    if (years.length <= 1) return;
    setYears(prev => prev.filter(y => y !== year));
    if (selectedYear === year) {
      setSelectedYear(years.filter(y => y !== year)[0]);
    }
  };

  const updateTaxWriteOff = (person: 'bliss' | 'josy', month: string, category: string, amount: number) => {
    const field = person === 'bliss' ? 'blissTaxWriteOffs' : 'josyTaxWriteOffs';
    const oldAmount = monthsData[month]?.[field]?.[category] || 0;
    const personName = person.charAt(0).toUpperCase() + person.slice(1);
    
    if (oldAmount !== amount && userName) {
      addAuditLogEntry({
        year: selectedYear,
        month: month,
        field: `${personName} Tax Write-Off: ${category}`,
        oldValue: oldAmount,
        newValue: amount,
        userName: userName
      });
    }
    
    setYearsData(prev => ({
      ...prev,
      [selectedYear]: {
        ...prev[selectedYear],
        monthsData: {
          ...prev[selectedYear].monthsData,
          [month]: {
            ...prev[selectedYear].monthsData[month],
            [field]: {
              ...prev[selectedYear].monthsData[month][field],
              [category]: amount
            }
          }
        }
      }
    }));
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F5EDE4' }}>
        <div className="text-center">
          <div className="text-4xl mb-4">🌹</div>
          <p className="text-xl" style={{ color: '#8B4049' }}>Loading your sacred temple data...</p>
        </div>
      </div>
    );
  }

  // Show login page if no user is logged in
  if (!userName) {
    return <UserNamePrompt onNameSet={setUserName} />;
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="min-h-screen" style={{ backgroundColor: '#F5EDE4' }}>
        {/* Logout Animation Overlay */}
        {isLoggingOut && (
          <>
            <style>{`
              @keyframes moonFadeIn {
                0% {
                  opacity: 0;
                  transform: translate(-50%, -50%) scale(0.7);
                }
                100% {
                  opacity: 1;
                  transform: translate(-50%, -50%) scale(1);
                }
              }
              
              @keyframes moonGlow {
                0%, 100% {
                  filter: drop-shadow(0 0 40px rgba(230, 184, 77, 0.8));
                }
                50% {
                  filter: drop-shadow(0 0 80px rgba(230, 184, 77, 1));
                }
              }
              
              @keyframes skyDarken {
                0% {
                  opacity: 0;
                }
                100% {
                  opacity: 1;
                }
              }
              
              @keyframes beamSweep {
                0% {
                  opacity: 0;
                  transform: translateX(-100%) rotate(var(--beam-angle));
                }
                20% {
                  opacity: 0.6;
                }
                80% {
                  opacity: 0.6;
                }
                100% {
                  opacity: 0;
                  transform: translateX(100vw) rotate(var(--beam-angle));
                }
              }
              
              @keyframes starAppear {
                0% {
                  opacity: 0;
                  transform: scale(0);
                }
                100% {
                  opacity: 1;
                  transform: scale(1);
                }
              }
              
              @keyframes starTwinkle {
                0%, 100% {
                  opacity: 0.5;
                }
                50% {
                  opacity: 1;
                }
              }
              
              @keyframes symbolFade {
                0% {
                  opacity: 0;
                  transform: scale(0.8);
                }
                100% {
                  opacity: 1;
                  transform: scale(1);
                }
              }
              
              @keyframes textFadeIn {
                0% {
                  opacity: 0;
                  transform: translate(-50%, -50%) translateY(200px) scale(0.9);
                }
                100% {
                  opacity: 1;
                  transform: translate(-50%, -50%) translateY(200px) scale(1);
                }
              }
              
              @keyframes dropFall {
                0% {
                  transform: translateY(0) translateX(0);
                  opacity: 0;
                }
                10% {
                  opacity: 0.8;
                }
                25% {
                  transform: translateY(200px) translateX(20px);
                }
                50% {
                  transform: translateY(500px) translateX(-15px);
                  opacity: 0.9;
                }
                75% {
                  transform: translateY(800px) translateX(25px);
                  opacity: 0.7;
                }
                90% {
                  opacity: 0.4;
                }
                100% {
                  transform: translateY(1100px) translateX(-10px);
                  opacity: 0;
                }
              }
              
              .moon {
                animation: moonFadeIn 1.2s ease-out forwards, moonGlow 2s ease-in-out infinite;
              }
              
              .sky {
                animation: skyDarken 0.8s ease-in forwards;
              }
              
              .beam {
                animation: beamSweep var(--duration) ease-in-out forwards;
              }
              
              .star {
                animation: starAppear 0.2s ease-out forwards, starTwinkle 1.5s ease-in-out infinite;
              }
              
              .symbol {
                animation: symbolFade 0.6s ease-out forwards;
              }
              
              .moon-text {
                animation: textFadeIn 0.6s ease-out 2.5s forwards;
              }
            `}</style>
            
            <div 
              className="fixed inset-0 z-50 overflow-hidden"
              style={{ 
                pointerEvents: 'none',
                backgroundColor: '#F5EDE4'
              }}
            >
              {/* Darkening sky */}
              <div 
                className="sky absolute inset-0"
                style={{
                  background: 'linear-gradient(180deg, #0A0308 0%, #1A0B1A 40%, #2A1520 100%)',
                  opacity: 0
                }}
              />
              
              {/* Stars appearing as it darkens */}
              {[...Array(60)].map((_, i) => {
                const left = Math.random() * 100;
                const top = Math.random() * 100;
                const delay = 1 + Math.random() * 2;
                const size = 10 + Math.random() * 15;
                const twinkleDelay = Math.random() * 2;
                
                return (
                  <div
                    key={`star-${i}`}
                    className="star absolute"
                    style={{
                      left: `${left}%`,
                      top: `${top}%`,
                      fontSize: `${size}px`,
                      animationDelay: `${delay}s, ${delay + twinkleDelay}s`,
                      opacity: 0,
                      zIndex: 5
                    }}
                  >
                    ✨
                  </div>
                );
              })}
              
              {/* Moonbeams sweeping across screen */}
              {[...Array(12)].map((_, i) => {
                const delay = 0.5 + i * 0.6;
                const duration = 7 + Math.random() * 3;
                const angle = -25 + Math.random() * 50;
                const height = 150 + Math.random() * 100;
                const top = Math.random() * 60;
                const opacity = 0.15 + Math.random() * 0.2;
                
                return (
                  <div
                    key={`beam-${i}`}
                    className="beam absolute"
                    style={{
                      left: '-20%',
                      top: `${top}%`,
                      width: '15%',
                      height: `${height}px`,
                      background: `linear-gradient(90deg, 
                        transparent 0%, 
                        rgba(230, 184, 77, ${opacity}) 20%,
                        rgba(230, 184, 77, ${opacity * 1.5}) 50%,
                        rgba(230, 184, 77, ${opacity}) 80%,
                        transparent 100%
                      )`,
                      filter: 'blur(8px)',
                      animationDelay: `${delay}s`,
                      opacity: 0,
                      // @ts-ignore
                      '--duration': `${duration}s`,
                      '--beam-angle': `${angle}deg`,
                      zIndex: 10
                    }}
                  />
                );
              })}
              
              {/* Additional thinner beams for variety */}
              {[...Array(18)].map((_, i) => {
                const delay = 1 + i * 0.5;
                const duration = 6 + Math.random() * 3;
                const angle = -20 + Math.random() * 40;
                const height = 80 + Math.random() * 80;
                const top = Math.random() * 70;
                const opacity = 0.1 + Math.random() * 0.15;
                
                return (
                  <div
                    key={`beam-thin-${i}`}
                    className="beam absolute"
                    style={{
                      left: '-20%',
                      top: `${top}%`,
                      width: '8%',
                      height: `${height}px`,
                      background: `linear-gradient(90deg, 
                        transparent 0%, 
                        rgba(196, 137, 123, ${opacity}) 30%,
                        rgba(196, 137, 123, ${opacity * 1.3}) 50%,
                        rgba(196, 137, 123, ${opacity}) 70%,
                        transparent 100%
                      )`,
                      filter: 'blur(6px)',
                      animationDelay: `${delay}s`,
                      opacity: 0,
                      // @ts-ignore
                      '--duration': `${duration}s`,
                      '--beam-angle': `${angle}deg`,
                      zIndex: 8
                    }}
                  />
                );
              })}
              
              {/* Full Moon slowly fading in */}
              <div 
                className="moon absolute top-1/2 left-1/2"
                style={{
                  fontSize: '220px',
                  opacity: 0,
                  zIndex: 15
                }}
              >
                🌕
              </div>
              
              {/* Blood drops floating down and out from the bottom of the moon */}
              {[...Array(30)].map((_, i) => {
                // Starting position: bottom of the moon
                const startX = -40 + Math.random() * 80; // slight spread at moon bottom
                const startY = 120; // bottom of the moon
                
                // Ending position: down and outward
                const endX = startX * 8 + (Math.random() - 0.5) * 300; // spread outward
                const endY = 700 + Math.random() * 500; // float far down
                
                const delay = 1.3 + Math.random() * 0.8; // Start after moon appears, more spread out
                const duration = 5 + Math.random() * 2; // Much slower, ceremonial pace
                const size = 20 + Math.random() * 25;
                const rotation = Math.random() * 360;
                
                // Create unique floating animation for each drop
                const animationName = `dropFloat${i}`;
                const waviness = 40 + Math.random() * 60;
                
                // Wave points for smooth floating path
                const wave1X = startX + (endX - startX) * 0.25 + (Math.random() - 0.5) * waviness;
                const wave1Y = startY + (endY - startY) * 0.25;
                const wave2X = startX + (endX - startX) * 0.5 + (Math.random() - 0.5) * waviness;
                const wave2Y = startY + (endY - startY) * 0.5;
                const wave3X = startX + (endX - startX) * 0.75 + (Math.random() - 0.5) * waviness;
                const wave3Y = startY + (endY - startY) * 0.75;
                
                return (
                  <div key={`drop-${i}`}>
                    <style>{`
                      @keyframes ${animationName} {
                        0% {
                          transform: translate(${startX}px, ${startY}px) rotate(${rotation}deg);
                          opacity: 0;
                        }
                        10% {
                          opacity: 0.8;
                        }
                        25% {
                          transform: translate(${wave1X}px, ${wave1Y}px) rotate(${rotation + 45}deg);
                          opacity: 0.9;
                        }
                        50% {
                          transform: translate(${wave2X}px, ${wave2Y}px) rotate(${rotation + 90}deg);
                          opacity: 0.85;
                        }
                        75% {
                          transform: translate(${wave3X}px, ${wave3Y}px) rotate(${rotation + 135}deg);
                          opacity: 0.6;
                        }
                        90% {
                          opacity: 0.3;
                        }
                        100% {
                          transform: translate(${endX}px, ${endY}px) rotate(${rotation + 180}deg);
                          opacity: 0;
                        }
                      }
                    `}</style>
                    <div
                      className="absolute top-1/2 left-1/2"
                      style={{
                        fontSize: `${size}px`,
                        zIndex: 10,
                        filter: 'blur(1.5px) drop-shadow(0 2px 6px rgba(139, 64, 73, 0.5))',
                        animation: `${animationName} ${duration}s ease-in-out ${delay}s forwards`
                      }}
                    >
                      🩸
                    </div>
                  </div>
                );
              })}
              
              {/* Orbital rings */}
              <div
                className="symbol absolute top-1/2 left-1/2"
                style={{
                  width: '520px',
                  height: '520px',
                  borderRadius: '50%',
                  border: '1px solid rgba(230, 184, 77, 0.3)',
                  transform: 'translate(-50%, -50%)',
                  animationDelay: '2.5s',
                  opacity: 0,
                  zIndex: 12
                }}
              />
              
              <div
                className="symbol absolute top-1/2 left-1/2"
                style={{
                  width: '660px',
                  height: '660px',
                  borderRadius: '50%',
                  border: '1px solid rgba(196, 137, 123, 0.2)',
                  transform: 'translate(-50%, -50%)',
                  animationDelay: '2.7s',
                  opacity: 0,
                  zIndex: 12
                }}
              />
              
              {/* Soft glow circles behind moon */}
              {[...Array(3)].map((_, i) => {
                const delay = 1 + i * 0.3;
                const size = 400 + i * 100;
                const opacity = 0.15 - i * 0.04;
                
                return (
                  <div
                    key={`glow-${i}`}
                    className="symbol absolute top-1/2 left-1/2"
                    style={{
                      width: `${size}px`,
                      height: `${size}px`,
                      borderRadius: '50%',
                      background: `radial-gradient(circle, rgba(230, 184, 77, ${opacity}) 0%, transparent 70%)`,
                      transform: 'translate(-50%, -50%)',
                      animationDelay: `${delay}s`,
                      opacity: 0,
                      filter: 'blur(30px)',
                      zIndex: 5
                    }}
                  />
                );
              })}
              
              {/* Message */}
              <div 
                className="moon-text absolute top-1/2 left-1/2"
                style={{
                  opacity: 0,
                  zIndex: 25
                }}
              >
                <p 
                  className="text-3xl font-bold whitespace-nowrap text-center"
                  style={{ 
                    color: '#E6B84D',
                    textShadow: '0 0 30px rgba(230, 184, 77, 1), 0 0 60px rgba(230, 184, 77, 0.6)',
                    lineHeight: '1.6'
                  }}
                >
                  I am Love, I am Power,<br />I am living Prayer ✨
                </p>
              </div>
            </div>
          </>
        )}
        
        {/* Header */}
        <div className="sticky top-0 z-30 px-8 py-6" style={{ backgroundColor: '#FDFBF7', borderBottom: '2px solid #E8D5C4' }}>
          <div className="w-full mx-auto flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl" style={{ color: '#8B4049' }}>
                🌹 Financial Flow 🕯️
              </h1>
              <p className="text-sm" style={{ color: '#C4897B' }}>
                Temple of Abundance - {selectedYear} {userName && `• Logged in as ${userName}`}
                {isSaving && <span className="ml-2 animate-pulse">💾 Saving...</span>}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  if (isAdminLoggedIn) {
                    setShowAdminPanel(!showAdminPanel);
                  } else {
                    setShowAdminLoginModal(true);
                  }
                }}
                className="px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition-all hover:scale-105 hover:shadow-lg"
                style={{
                  backgroundColor: '#8B4049',
                  color: '#FDFBF7'
                }}
              >
                <Settings size={18} />
                Admin
              </button>

              <ExportButton
                yearsData={yearsData}
                selectedYear={selectedYear}
                months={MONTHS}
                calculateMonth={calculateMonth}
                subscriptions={subscriptions}
                businessExpenses={businessExpenses}
              />

              <TaxExportButton
                months={MONTHS}
                monthsData={monthsData}
                selectedYear={selectedYear}
              />

              {userName && (
                <button
                  onClick={() => {
                    setIsLoggingOut(true);
                    setTimeout(() => {
                      localStorage.removeItem('temple-user-name');
                      setUserName('');
                      setIsAdminLoggedIn(false);
                      setShowAdminPanel(false);
                      setIsLoggingOut(false);
                    }, 7000);
                  }}
                  className="px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition-all hover:opacity-80"
                  style={{
                    backgroundColor: '#C4897B',
                    color: '#FDFBF7'
                  }}
                  title="Log out and switch user"
                >
                  {isLoggingOut ? <LogOut size={18} className="animate-spin" /> : <LogOut size={18} />}
                  Logout
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="px-8 py-8">
          {/* Year Summary Bubbles */}
          <YearSummary
            yearTotals={yearTotals}
            businessExpenses={businessExpenses}
            bubbleOrder={bubbleOrder}
            setBubbleOrder={setBubbleOrder}
          />

          {/* Year Selector */}
          <div className="mt-8 flex items-center gap-3 mb-4">
            {years.map(year => (
              <button
                key={year}
                onClick={() => setSelectedYear(year)}
                className="px-6 py-2 rounded-full transition-all hover:scale-105 shadow-md border-2"
                style={{
                  backgroundColor: selectedYear === year ? '#8B4049' : '#C4897B',
                  color: '#FDFBF7',
                  fontSize: '14px',
                  fontWeight: '600',
                  borderColor: selectedYear === year ? '#5A2E35' : '#A0715F'
                }}
              >
                {year}
              </button>
            ))}
            
            <YearAddButton
              years={years}
              addYear={addYear}
            />
          </div>

          {/* Monthly Payout Engine */}
          <div>
            <MonthlyPayoutEngine
              months={MONTHS}
              monthsData={monthsData}
              selectedYear={selectedYear}
              calculateMonth={calculateMonth}
              updateMonthData={updateMonthData}
              subscriptions={subscriptions}
              addSubscription={addSubscription}
              removeSubscription={removeSubscription}
              updateSubscriptionAmount={updateSubscriptionAmount}
              businessExpenses={businessExpenses}
              addBusinessExpense={addBusinessExpense}
              removeBusinessExpense={removeBusinessExpense}
              updateBusinessExpenseAmount={updateBusinessExpenseAmount}
              toggleMonthLock={toggleMonthLock}
              isMonthLocked={isMonthLocked}
              isInputFocusedRef={isInputFocusedRef}
            />
          </div>

          {/* Business Expense Tax Write-Off */}
          <div className="mt-8">
            <BusinessExpenseTaxWriteOff
              months={MONTHS}
              monthsData={monthsData}
              updateTaxWriteOff={updateTaxWriteOff}
            />
          </div>

          {/* Footer */}
          <div className="mt-12 pb-8 text-center text-sm" style={{ color: '#B8735E' }}>
            <p className="mb-2">
              ✨ All changes are automatically saved and synced across all users ✨
            </p>
            <p className="text-xs opacity-70">
              Made with 🌹 for sacred abundance tracking
            </p>
          </div>
        </div>

        {/* Admin Login Modal */}
        {showAdminLoginModal && (
          <AdminLoginModal
            onClose={() => setShowAdminLoginModal(false)}
            onSuccess={() => {
              setIsAdminLoggedIn(true);
              setShowAdminLoginModal(false);
              setShowAdminPanel(true);
            }}
          />
        )}

        {/* Admin Panel */}
        {showAdminPanel && isAdminLoggedIn && (
          <AdminPanel
            onClose={() => setShowAdminPanel(false)}
          />
        )}
      </div>
    </DndProvider>
  );
}