import { useState } from 'react';
import { X } from 'lucide-react';

interface AdminLoginModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminLoginModal({ onClose, onSuccess }: AdminLoginModalProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Check password (in real app, this would be more secure)
    if (password === 'wyatt2026') {
      onSuccess();
      setPassword('');
      setError('');
    } else {
      setError('Incorrect password');
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-md p-8 rounded-2xl shadow-2xl"
        style={{ backgroundColor: '#3D2424' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full transition-opacity hover:opacity-70"
          style={{ color: '#D4A5A5' }}
        >
          <X size={20} />
        </button>

        <div className="text-center mb-6">
          <h2 className="text-2xl mb-2" style={{ color: '#D4A5A5' }}>
            🔐 Admin Access
          </h2>
          <p className="text-sm" style={{ color: '#C4897B' }}>
            Enter admin password to access settings
          </p>
        </div>

        {error && (
          <div 
            className="mb-4 p-3 rounded-lg text-center" 
            style={{ backgroundColor: '#5A2E35', color: '#FFB4B4' }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block mb-2" style={{ color: '#D4A5A5' }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoFocus
              className="w-full p-3 rounded-lg border-2 outline-none"
              style={{ 
                backgroundColor: '#F9E8D0', 
                borderColor: '#C4897B',
                color: '#6B4039'
              }}
              placeholder="Enter admin password"
            />
          </div>

          <button
            type="submit"
            className="w-full p-3 rounded-lg font-semibold transition-all shadow-lg"
            style={{ 
              backgroundColor: '#8B4049', 
              color: '#FFFFFF'
            }}
          >
            🕯️ Enter Admin Panel
          </button>
        </form>
      </div>
    </div>
  );
}