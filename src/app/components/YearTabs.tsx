import { useState } from 'react';
import { Plus, X } from 'lucide-react';

interface YearTabsProps {
  years: string[];
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  addYear: (year: string) => void;
  removeYear: (year: string) => void;
}

export function YearTabs({ years, selectedYear, setSelectedYear, addYear, removeYear }: YearTabsProps) {
  const [showAddYear, setShowAddYear] = useState(false);
  const [newYear, setNewYear] = useState('');

  const handleAddYear = () => {
    if (newYear && !years.includes(newYear)) {
      addYear(newYear);
      setNewYear('');
      setShowAddYear(false);
    }
  };

  return (
    <div className="mb-6">
      <div className="flex items-center gap-4 flex-wrap">
        {years.map(year => (
          <button
            key={year}
            onClick={() => setSelectedYear(year)}
            className="px-8 py-4 rounded-3xl transition-all hover:scale-105 shadow-lg border-2"
            style={{
              backgroundColor: '#8B4049', // Always dark wine red 🌹
              color: '#FDFBF7',
              fontSize: '18px',
              fontWeight: '600',
              borderColor: selectedYear === year ? '#FDFBF7' : '#5A2E35', // Cream border when selected
              borderWidth: selectedYear === year ? '3px' : '2px'
            }}
          >
            {year}
          </button>
        ))}
        
        {showAddYear ? (
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={newYear}
              onChange={(e) => setNewYear(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddYear()}
              placeholder="2026"
              className="w-24 px-4 py-3 rounded-2xl border-2 outline-none text-center"
              style={{ 
                backgroundColor: '#FDFBF7',
                borderColor: '#C4897B',
                color: '#6B4039',
                fontSize: '16px'
              }}
              autoFocus
            />
            <button
              onClick={handleAddYear}
              className="p-3 rounded-full transition-all hover:scale-110 shadow-md"
              style={{ backgroundColor: '#8B4049', color: '#FDFBF7' }}
            >
              <Plus size={18} />
            </button>
            <button
              onClick={() => {
                setShowAddYear(false);
                setNewYear('');
              }}
              className="p-3 rounded-full transition-all hover:scale-110 shadow-md"
              style={{ backgroundColor: '#C4897B', color: '#FDFBF7' }}
            >
              <X size={18} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowAddYear(true)}
            className="px-8 py-4 rounded-3xl transition-all hover:scale-105 shadow-lg flex items-center gap-2"
            style={{ 
              backgroundColor: '#C4897B',
              color: '#FDFBF7',
              fontSize: '18px',
              fontWeight: '500'
            }}
            title="Add Year"
          >
            <Plus size={20} />
            Add Year
          </button>
        )}
      </div>
    </div>
  );
}