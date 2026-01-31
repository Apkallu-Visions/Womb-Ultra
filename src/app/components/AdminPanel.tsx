import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { loadAuditLog as loadAuditLogAPI } from '../../../utils/api';

interface AdminPanelProps {
  onClose: () => void;
}

export function AdminPanel({ onClose }: AdminPanelProps) {
  const [showAuditLog, setShowAuditLog] = useState(false);
  const [auditLog, setAuditLog] = useState<any[]>([]);
  const [isLoadingLog, setIsLoadingLog] = useState(false);

  const loadAuditLog = async () => {
    setIsLoadingLog(true);
    try {
      const log = await loadAuditLogAPI();
      setAuditLog(log);
      setShowAuditLog(true);
    } catch (error) {
      console.error('Error loading audit log:', error);
    } finally {
      setIsLoadingLog(false);
    }
  };

  // Auto-load audit log when panel opens
  useEffect(() => {
    loadAuditLog();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(139, 64, 73, 0.5)' }}>
      <div className="max-w-4xl w-full mx-4 rounded-2xl shadow-2xl p-8" style={{ backgroundColor: '#FDFBF7', border: '3px solid #8B4049', maxHeight: '80vh', overflow: 'auto' }}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold" style={{ color: '#8B4049' }}>
            🔓 Admin Panel - Wyatt Only
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-all"
            style={{ backgroundColor: '#F9E8D0', color: '#8B4049' }}
          >
            <X size={24} />
          </button>
        </div>

        <div className="space-y-6">
          {/* Audit Log Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold" style={{ color: '#8B4049' }}>
                📜 Audit Log (Track Changes by Bliss & Josy)
              </h3>
              <button
                onClick={loadAuditLog}
                disabled={isLoadingLog}
                className="px-4 py-2 rounded-lg font-semibold transition-all"
                style={{
                  backgroundColor: '#8B4049',
                  color: '#FDFBF7'
                }}
              >
                {isLoadingLog ? 'Loading...' : 'Refresh Log'}
              </button>
            </div>

            {showAuditLog && (
              <div className="rounded-xl p-4" style={{ backgroundColor: '#F9E8D0', maxHeight: '400px', overflowY: 'auto' }}>
                {auditLog.length === 0 ? (
                  <p style={{ color: '#B8735E' }}>No changes logged yet. When Bliss or Josy edit data, it will appear here.</p>
                ) : (
                  <div className="space-y-3">
                    {auditLog.reverse().map((entry, index) => (
                      <div
                        key={index}
                        className="p-4 rounded-lg"
                        style={{ backgroundColor: '#FDFBF7', border: '1px solid #E8D5C4' }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold" style={{ color: '#8B4049' }}>
                            {entry.userName}
                          </span>
                          <span className="text-xs" style={{ color: '#B8735E' }}>
                            {new Date(entry.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <div style={{ color: '#5A3D1A' }}>
                          Changed <span className="font-semibold">{entry.field}</span> in{' '}
                          <span className="font-semibold">
                            {entry.month} {entry.year}
                          </span>
                        </div>
                        <div className="text-sm mt-2" style={{ color: '#B8735E' }}>
                          <span className="line-through">{String(entry.oldValue || '(empty)')}</span>
                          {' → '}
                          <span className="font-semibold">{String(entry.newValue || '(empty)')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Info Section */}
          <div className="p-4 rounded-lg" style={{ backgroundColor: '#F9E8D0' }}>
            <p style={{ color: '#5A3D1A' }}>
              🌹 <strong>Wyatt Admin Features:</strong>
            </p>
            <ul className="mt-2 space-y-1 ml-4" style={{ color: '#B8735E' }}>
              <li>• View all changes made by Bliss and Josy</li>
              <li>• Track who edited what and when</li>
              <li>• All data automatically syncs in real-time via Supabase</li>
              <li>• Password protected (wyatt2026)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}