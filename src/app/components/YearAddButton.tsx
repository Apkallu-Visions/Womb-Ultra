import { useState } from 'react';
import { Plus, X } from 'lucide-react';

interface YearAddButtonProps {
  years: string[];
  addYear: (year: string) => void;
}

export function YearAddButton({ years, addYear }: YearAddButtonProps) {
  const [showAddYear, setShowAddYear] = useState(false);
  const [newYear, setNewYear] = useState('');

  const handleAddYear = () => {
    if (newYear && !years.includes(newYear)) {
      addYear(newYear);
      setNewYear('');
      setShowAddYear(false);
    }
  };

  if (showAddYear) {
    return (
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={newYear}
          onChange={(e) => setNewYear(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddYear()}
          placeholder="2026"
          className="w-20 px-3 py-2 rounded-full border-2 outline-none text-center"
          style={{ 
            backgroundColor: '#FDFBF7',
            borderColor: '#C4897B',
            color: '#6B4039',
            fontSize: '14px'
          }}
          autoFocus
        />
        <button
          onClick={handleAddYear}
          className="p-2 rounded-full transition-all hover:scale-110 shadow-md"
          style={{ backgroundColor: '#8B4049', color: '#FDFBF7' }}
        >
          <Plus size={16} />
        </button>
        <button
          onClick={() => {
            setShowAddYear(false);
            setNewYear('');
          }}
          className="p-2 rounded-full transition-all hover:scale-110 shadow-md"
          style={{ backgroundColor: '#C4897B', color: '#FDFBF7' }}
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowAddYear(true)}
      className="px-6 py-2 rounded-full transition-all hover:scale-105 shadow-md flex items-center gap-2"
      style={{ 
        backgroundColor: '#C4897B',
        color: '#FDFBF7',
        fontSize: '14px',
        fontWeight: '500'
      }}
      title="Add Year"
    >
      <Plus size={16} />
      Add Year
    </button>
  );
}
