import { BusinessExpense } from '../App';
import { DraggableBubble } from './DraggableBubble';

interface YearSummaryProps {
  yearTotals: {
    totalRevenue: number;
    allTimeRevenue: number;
    netRevenue: number;
    netRevenuePercent: number;
    totalSkyAffiliate: number;
    skyAffiliatePercent: number;
    totalSubscriptions: number;
    subscriptionsPercent: number;
    businessExpenseTotals: { [id: string]: number };
    businessExpensePercents: { [id: string]: number };
    totalBliss: number;
    totalWyatt: number;
    totalJosy: number;
    totalRemainingUnused: number;
    total: number;
    blissPercent: number;
    wyattPercent: number;
    josyPercent: number;
  };
  businessExpenses: BusinessExpense[];
  bubbleOrder: string[];
  setBubbleOrder: (order: string[]) => void;
}

export function YearSummary({ yearTotals, businessExpenses, bubbleOrder, setBubbleOrder }: YearSummaryProps) {
  // Build bubble data map
  const bubbleDataMap: { [key: string]: any } = {
    totalRevenue: {
      label: '💰 Yearly Revenue',
      amount: yearTotals.totalRevenue,
      percent: null,
      color: '#ECC875',
      textColor: '#4A2D24'
    },
    netRevenue: {
      label: '💫 Net Profit',
      amount: yearTotals.netRevenue,
      percent: yearTotals.netRevenuePercent,
      color: '#F2D89D',
      textColor: '#4A2D24'
    },
    skyAffiliate: {
      label: '✨ Sky Affiliate',
      amount: yearTotals.totalSkyAffiliate,
      percent: yearTotals.skyAffiliatePercent,
      color: '#8AAED4',
      textColor: '#2C4A5A'
    },
    subscriptions: {
      label: '🕯️ Total Subscriptions',
      amount: yearTotals.totalSubscriptions,
      percent: yearTotals.subscriptionsPercent,
      color: '#E8A89A',
      textColor: '#4A2D24'
    },
    remainingUnused: {
      label: '💎 Total Revenue',
      amount: yearTotals.allTimeRevenue,
      percent: null,
      color: '#E6B84D',
      textColor: '#5A3D1A'
    },
    bliss: {
      label: '🌹 Bliss',
      amount: yearTotals.totalBliss,
      percent: yearTotals.blissPercent,
      color: '#8B4049',
      textColor: '#FDFBF7'
    },
    wyatt: {
      label: '🌹 Wyatt',
      amount: yearTotals.totalWyatt,
      percent: yearTotals.wyattPercent,
      color: '#8B4049',
      textColor: '#FDFBF7'
    },
    josy: {
      label: '🌹 Josy',
      amount: yearTotals.totalJosy,
      percent: yearTotals.josyPercent,
      color: '#8B4049',
      textColor: '#FDFBF7'
    }
  };

  // Add business expense bubbles
  businessExpenses.forEach(be => {
    bubbleDataMap[be.id] = {
      label: `💼 ${be.name}`,
      amount: yearTotals.businessExpenseTotals[be.id] || 0,
      percent: yearTotals.businessExpensePercents[be.id] || 0,
      color: be.color || '#A86F5D',
      textColor: '#4A2D24'
    };
  });

  // Build final ordered list - all bubbles from bubbleOrder
  const allBubbleIds = bubbleOrder.filter(id => bubbleDataMap[id]);

  const moveBubble = (dragIndex: number, hoverIndex: number) => {
    const draggedId = allBubbleIds[dragIndex];
    const newOrder = [...allBubbleIds];
    newOrder.splice(dragIndex, 1);
    newOrder.splice(hoverIndex, 0, draggedId);
    
    setBubbleOrder(newOrder);
  };

  return (
    <div className="mb-8 bg-gradient-to-br from-[#f5e6e0]/98 via-[#e8d5c4]/98 to-[#d4a5a5]/98 backdrop-blur-md p-6 rounded-xl shadow-2xl border border-[#c4897b]/30">
      <div className="max-w-full mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4">
          {allBubbleIds.map((id, index) => {
            const bubble = bubbleDataMap[id];
            if (!bubble) return null;
            
            return (
              <DraggableBubble
                key={id}
                id={id}
                index={index}
                moveBubble={moveBubble}
                canDrag={true}
                label={bubble.label}
                amount={bubble.amount}
                percent={bubble.percent}
                color={bubble.color}
                textColor={bubble.textColor}
              />
            );
          })}
        </div>
        <div className="mt-4 text-center text-xs text-[#8B4049]/60 italic">
          ✨ Drag bubbles to reorder ✨
        </div>
      </div>
    </div>
  );
}