import { useDrag, useDrop } from 'react-dnd';

interface DashboardProps {
  yearsData: any;
  selectedYear: string;
  bubbleOrder: string[];
  setBubbleOrder: (order: string[]) => void;
}

const BUBBLE_TYPE = 'BUBBLE';

function DraggableBubble({ 
  title, 
  value, 
  emoji, 
  index, 
  moveBubble 
}: { 
  title: string; 
  value: number; 
  emoji: string; 
  index: number; 
  moveBubble: (from: number, to: number) => void;
}) {
  const [{ isDragging }, drag] = useDrag({
    type: BUBBLE_TYPE,
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: BUBBLE_TYPE,
    hover: (item: { index: number }) => {
      if (item.index !== index) {
        moveBubble(item.index, index);
        item.index = index;
      }
    },
  });

  return (
    <div
      ref={(node) => drag(drop(node))}
      className={`bg-gradient-to-br from-[#6b2c2c] to-[#8b4513] p-6 rounded-2xl shadow-xl text-center cursor-move transform transition-all hover:scale-105 ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <div className="text-4xl mb-2">{emoji}</div>
      <div className="text-lg font-semibold text-[#d4a373] mb-2">{title}</div>
      <div className="text-3xl font-bold text-[#f5e6d3]">
        ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </div>
    </div>
  );
}

export function Dashboard({ yearsData, selectedYear, bubbleOrder, setBubbleOrder }: DashboardProps) {
  const currentYearData = yearsData[selectedYear] || { months: {} };
  const months = Object.values(currentYearData.months);

  // Calculate totals
  const totals = months.reduce(
    (acc: any, month: any) => {
      const affiliate = parseFloat(month.affiliateSales) || 0;
      const nonAffiliate = parseFloat(month.nonAffiliateSales) || 0;
      const subs = parseFloat(month.subscriptions) || 0;

      acc.affiliateSales += affiliate;
      acc.nonAffiliateSales += nonAffiliate;
      acc.subscriptions += subs;

      return acc;
    },
    { affiliateSales: 0, nonAffiliateSales: 0, subscriptions: 0 }
  );

  // Calculation logic
  const totalRevenue = totals.affiliateSales + totals.nonAffiliateSales;
  const skyAffiliateCut = totals.affiliateSales * 0.4;
  const pooledRevenue = totalRevenue - skyAffiliateCut;
  const monthlySubscriptions = totals.subscriptions;
  const profitToSplit = pooledRevenue - monthlySubscriptions;
  const individualShare = profitToSplit / 3;

  const bubbleData: { [key: string]: { value: number; emoji: string } } = {
    'Total Revenue': { value: totalRevenue, emoji: '💰' },
    'Sky Affiliate Cut': { value: skyAffiliateCut, emoji: '🌌' },
    'Pooled Revenue': { value: pooledRevenue, emoji: '🏺' },
    'Monthly Subscriptions': { value: monthlySubscriptions, emoji: '📿' },
    'Profit to Split': { value: profitToSplit, emoji: '✨' },
    'Bliss Share': { value: individualShare, emoji: '🌸' },
    'Wyatt Share': { value: individualShare, emoji: '🔥' },
    'Josy Share': { value: individualShare, emoji: '🌙' },
  };

  const moveBubble = (fromIndex: number, toIndex: number) => {
    const newOrder = [...bubbleOrder];
    const [movedItem] = newOrder.splice(fromIndex, 1);
    newOrder.splice(toIndex, 0, movedItem);
    setBubbleOrder(newOrder);
  };

  return (
    <div className="mb-8 sticky top-0 z-10 bg-gradient-to-br from-[#4a1e1e]/95 via-[#8b4513]/95 to-[#d4a373]/95 backdrop-blur-sm p-6 rounded-2xl shadow-2xl">
      <h2 className="text-3xl font-bold text-center mb-6 text-[#f5e6d3]">
        📊 {selectedYear} Year Summary 📊
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {bubbleOrder.map((title, index) => (
          <DraggableBubble
            key={title}
            title={title}
            value={bubbleData[title].value}
            emoji={bubbleData[title].emoji}
            index={index}
            moveBubble={moveBubble}
          />
        ))}
      </div>
      <div className="mt-4 text-center text-sm text-[#d4a373]">
        💡 Drag bubbles to reorder
      </div>
    </div>
  );
}
