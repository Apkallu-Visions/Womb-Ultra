import { useState } from 'react';
import { Plus, X } from 'lucide-react';

interface YearSidebarProps {
  years: string[];
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  addYear: (year: string) => void;
  removeYear: (year: string) => void;
}

export function YearSidebar({ years, selectedYear, setSelectedYear, addYear, removeYear }: YearSidebarProps) {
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
    <div className="flex flex-col gap-4">
      {years.map(year => (
        <button
          key={year}
          onClick={() => setSelectedYear(year)}
          className="px-8 py-4 rounded-3xl transition-all hover:scale-105 shadow-lg border-2"
          style={{
            backgroundColor: selectedYear === year ? '#8B4049' : '#C4897B',
            color: '#FDFBF7',
            fontSize: '18px',
            fontWeight: '600',
            borderColor: selectedYear === year ? '#5A2E35' : '#A0715F'
          }}
        >
          {year}
        </button>
      ))}
      
      {showAddYear ? (
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={newYear}
            onChange={(e) => setNewYear(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddYear()}
            placeholder="2026"
            className="w-full px-4 py-3 rounded-2xl border-2 outline-none text-center"
            style={{ 
              backgroundColor: '#FDFBF7',
              borderColor: '#C4897B',
              color: '#6B4039',
              fontSize: '16px'
            }}
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={handleAddYear}
              className="flex-1 p-3 rounded-full transition-all hover:scale-110 shadow-md"
              style={{ backgroundColor: '#8B4049', color: '#FDFBF7' }}
            >
              <Plus size={18} className="mx-auto" />
            </button>
            <button
              onClick={() => {
                setShowAddYear(false);
                setNewYear('');
              }}
              className="flex-1 p-3 rounded-full transition-all hover:scale-110 shadow-md"
              style={{ backgroundColor: '#C4897B', color: '#FDFBF7' }}
            >
              <X size={18} className="mx-auto" />
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowAddYear(true)}
          className="px-8 py-4 rounded-3xl transition-all hover:scale-105 shadow-lg flex items-center justify-center gap-2"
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
  );
}
