import { useState } from 'react';

interface BusinessExpenseTaxWriteOffProps {
  months: string[];
  monthsData: any;
  updateTaxWriteOff: (person: 'bliss' | 'josy', month: string, category: string, amount: number) => void;
}

const EXPENSE_CATEGORIES = [
  'Travel',
  'Health & Wellness',
  'Education & Growth',
  'Tools & Software',
  'Marketing',
  'Office Supplies',
  'Professional Services',
  'Miscellaneous'
];

export function BusinessExpenseTaxWriteOff({
  months,
  monthsData,
  updateTaxWriteOff
}: BusinessExpenseTaxWriteOffProps) {
  const [selectedPerson, setSelectedPerson] = useState<'bliss' | 'josy'>('bliss');

  const personConfig = {
    bliss: { emoji: '🌹', name: 'Bliss', color: '#D4A5A5', textColor: '#5A2E35' },
    josy: { emoji: '🌹', name: 'Josy', color: '#C4897B', textColor: '#4A2D24' }
  };

  const config = personConfig[selectedPerson];

  const calculateCategoryTotal = (person: 'bliss' | 'josy', category: string) => {
    return months.reduce((sum, month) => {
      const data = monthsData[month];
      const field = person === 'bliss' ? 'blissTaxWriteOffs' : 'josyTaxWriteOffs';
      const value = data?.[field]?.[category] || 0;
      return sum + value;
    }, 0);
  };

  const calculateMonthTotal = (person: 'bliss' | 'josy', month: string) => {
    const data = monthsData[month];
    const field = person === 'bliss' ? 'blissTaxWriteOffs' : 'josyTaxWriteOffs';
    
    return EXPENSE_CATEGORIES.reduce((sum, category) => {
      const value = data?.[field]?.[category] || 0;
      return sum + value;
    }, 0);
  };

  const calculateGrandTotal = (person: 'bliss' | 'josy') => {
    return EXPENSE_CATEGORIES.reduce((sum, category) => {
      return sum + calculateCategoryTotal(person, category);
    }, 0);
  };

  return (
    <div className="mb-12">
      {/* Section Header with Person Toggle */}
      <div className="mb-6 text-center">
        <h2 className="text-2xl mb-4" style={{ color: '#8B4049' }}>
          📋 Business Expense Tax Write-Off
        </h2>
        
        {/* Person Selector */}
        <div className="flex justify-center gap-4">
          <button
            onClick={() => setSelectedPerson('bliss')}
            className="px-6 py-3 rounded-xl transition-all shadow-md hover:scale-105"
            style={{
              backgroundColor: selectedPerson === 'bliss' ? personConfig.bliss.color : '#E8D5C4',
              color: selectedPerson === 'bliss' ? personConfig.bliss.textColor : '#6B4039',
              border: selectedPerson === 'bliss' ? `2px solid ${personConfig.bliss.textColor}` : '2px solid transparent'
            }}
          >
            {personConfig.bliss.emoji} {personConfig.bliss.name}
          </button>
          <button
            onClick={() => setSelectedPerson('josy')}
            className="px-6 py-3 rounded-xl transition-all shadow-md hover:scale-105"
            style={{
              backgroundColor: selectedPerson === 'josy' ? personConfig.josy.color : '#E8D5C4',
              color: selectedPerson === 'josy' ? personConfig.josy.textColor : '#6B4039',
              border: selectedPerson === 'josy' ? `2px solid ${personConfig.josy.textColor}` : '2px solid transparent'
            }}
          >
            {personConfig.josy.emoji} {personConfig.josy.name}
          </button>
        </div>
      </div>

      {/* Tax Write-Off Table */}
      <div className="rounded-2xl shadow-lg overflow-hidden" style={{ backgroundColor: '#FDFBF7' }}>
        <table className="w-full border-collapse table-fixed">
          <thead>
            <tr style={{ backgroundColor: config.color }}>
              <th className="p-4 text-left w-[180px]" style={{ backgroundColor: config.color, color: config.textColor }}>
                {config.emoji} {config.name}'s Categories
              </th>
              {months.map(month => (
                <th key={month} className="p-2 text-center" style={{ color: config.textColor }}>
                  {month.substring(0, 3)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {EXPENSE_CATEGORIES.map(category => {
              const field = selectedPerson === 'bliss' ? 'blissTaxWriteOffs' : 'josyTaxWriteOffs';
              
              return (
                <tr key={category}>
                  <td className="p-3 w-[180px]" style={{ backgroundColor: '#FDFBF7', color: '#6B4039' }}>
                    {category}
                  </td>
                  {months.map(month => {
                    const value = monthsData[month]?.[field]?.[category] || '';
                    return (
                      <td key={month} className="p-2 text-center">
                        <input
                          type="number"
                          value={value}
                          onChange={(e) => updateTaxWriteOff(selectedPerson, month, category, parseFloat(e.target.value) || 0)}
                          className="w-full p-2 rounded-lg text-center border-2 border-transparent focus:border-[#C4897B] outline-none text-lg"
                          style={{ backgroundColor: '#F9E8D0', color: '#6B4039' }}
                          placeholder="0"
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            
            {/* Total Row */}
            <tr style={{ backgroundColor: '#F5EDE4' }}>
              <td className="p-3 sticky left-0 z-10" style={{ backgroundColor: '#F5EDE4', color: '#6B4039' }}>
                <strong>Total Tax Write-Offs</strong>
              </td>
              {months.map(month => {
                const total = calculateMonthTotal(selectedPerson, month);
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