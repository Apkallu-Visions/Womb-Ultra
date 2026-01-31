import { MonthData } from '../App';
import { useState } from 'react';

interface ExpenseCategoriesProps {
  months: string[];
  monthsData: { [month: string]: MonthData };
  updateMonthExpenses: (month: string, person: 'bliss' | 'wyatt' | 'josy', category: string, amount: number) => void;
}

const expenseCategories = [
  'Travel',
  'Health & Wellness',
  'Education & Growth',
  'Tools & Software',
  'Marketing',
  'Office Supplies',
  'Professional Services',
  'Miscellaneous'
];

export function ExpenseCategories({ months, monthsData, updateMonthExpenses }: ExpenseCategoriesProps) {
  const [selectedPerson, setSelectedPerson] = useState<'bliss' | 'wyatt' | 'josy'>('bliss');

  const personConfig = {
    bliss: { emoji: '🌹', name: 'Bliss', color: '#D4A5A5', textColor: '#5A2E35' },
    wyatt: { emoji: '🌹', name: 'Wyatt', color: '#C4897B', textColor: '#4A2D24' },
    josy: { emoji: '🌹', name: 'Josy', color: '#D4A5A5', textColor: '#5A2E35' }
  };

  const config = personConfig[selectedPerson];

  return (
    <div className="mb-12">
      {/* Section Header */}
      <div className="mb-6 text-center">
        <h2 className="text-2xl mb-4" style={{ color: '#8B4049' }}>
          🕯️ Necessary Business Expenses
        </h2>
        
        {/* Person Selector */}
        <div className="flex justify-center gap-4">
          {(['bliss', 'wyatt', 'josy'] as const).map(person => (
            <button
              key={person}
              onClick={() => setSelectedPerson(person)}
              className="px-6 py-3 rounded-xl transition-all shadow-md"
              style={{
                backgroundColor: selectedPerson === person ? personConfig[person].color : '#E8D5C4',
                color: selectedPerson === person ? personConfig[person].textColor : '#6B4039',
                border: selectedPerson === person ? `2px solid ${personConfig[person].textColor}` : '2px solid transparent'
              }}
            >
              {personConfig[person].emoji} {personConfig[person].name}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Table Container */}
      <div className="overflow-x-auto rounded-2xl shadow-lg" style={{ backgroundColor: '#FDFBF7' }}>
        <table className="w-full border-collapse">
          <thead>
            <tr style={{ backgroundColor: config.color }}>
              <th className="p-4 text-left sticky left-0 z-20" style={{ backgroundColor: config.color, color: config.textColor }}>
                {config.emoji} {config.name}'s Expenses
              </th>
              {months.map(month => (
                <th key={month} className="p-4 text-center min-w-[140px]" style={{ color: config.textColor }}>
                  {month}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {expenseCategories.map((category, idx) => (
              <tr key={category} style={{ backgroundColor: idx % 2 === 0 ? '#FDFBF7' : '#F5EDE4' }}>
                <td className="p-3 sticky left-0 z-10" style={{ backgroundColor: idx % 2 === 0 ? '#FDFBF7' : '#F5EDE4', color: '#6B4039' }}>
                  {category}
                </td>
                {months.map(month => {
                  const expenseKey = `${selectedPerson}Expenses` as 'blissExpenses' | 'wyattExpenses' | 'josyExpenses';
                  const value = monthsData[month][expenseKey][category] || 0;
                  
                  return (
                    <td key={month} className="p-2 text-center">
                      <input
                        type="number"
                        value={value || ''}
                        onChange={(e) => updateMonthExpenses(month, selectedPerson, category, parseFloat(e.target.value) || 0)}
                        className="w-full p-2 rounded-lg text-center border-2 border-transparent focus:border-[#C4897B] outline-none"
                        style={{ backgroundColor: '#F9E8D0', color: '#6B4039' }}
                        placeholder="0"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
            
            {/* Total Row */}
            <tr style={{ backgroundColor: config.color }}>
              <td className="p-3 sticky left-0 z-10 font-semibold" style={{ backgroundColor: config.color, color: config.textColor }}>
                Total Expenses
              </td>
              {months.map(month => {
                const expenseKey = `${selectedPerson}Expenses` as 'blissExpenses' | 'wyattExpenses' | 'josyExpenses';
                const total = Object.values(monthsData[month][expenseKey]).reduce((sum, val) => sum + val, 0);
                
                return (
                  <td key={month} className="p-2 text-center">
                    <div className="p-2 rounded-lg font-semibold" style={{ backgroundColor: '#C9E4B8', color: '#3B5A2F', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                      €{total.toFixed(2)}
                    </div>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}