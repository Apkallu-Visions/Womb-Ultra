import { projectId, publicAnonKey } from './supabase/info';

// ============================================================================
// CONSTANTS
// ============================================================================

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-b2e00ed8`;

// ============================================================================
// TYPES
// ============================================================================

export interface SaveDataPayload {
  years: string[];
  yearsData: any;
  selectedYear: string;
  bubbleOrder: string[];
  lockedMonths: { [key: string]: boolean };
  userName?: string;
}

export interface LoadDataResponse {
  years: string[] | null;
  yearsData: any | null;
  selectedYear: string | null;
  bubbleOrder: string[] | null;
  lockedMonths: { [key: string]: boolean };
}

export interface AuditLogEntry {
  year: string;
  month: string;
  field: string;
  oldValue: any;
  newValue: any;
  userName: string;
}

// ============================================================================
// API FUNCTIONS
// ============================================================================

export async function saveFinancialData(data: SaveDataPayload): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(`${API_BASE}/save-data`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Save failed:', errorData);
      return { success: false, error: errorData.error || 'Failed to save' };
    }

    return await response.json();
  } catch (error) {
    console.error('Error saving data:', error);
    return { success: false, error: String(error) };
  }
}

export async function loadFinancialData(): Promise<LoadDataResponse | null> {
  try {
    const response = await fetch(`${API_BASE}/get-data`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Load failed:', errorData);
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error('Error loading data:', error);
    return null;
  }
}

export async function addAuditLogEntry(entry: AuditLogEntry): Promise<{ success: boolean }> {
  try {
    const response = await fetch(`${API_BASE}/audit-log`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`
      },
      body: JSON.stringify(entry)
    });

    if (!response.ok) {
      console.error('Audit log add failed');
      return { success: false };
    }

    return await response.json();
  } catch (error) {
    console.error('Error adding audit log:', error);
    return { success: false };
  }
}

export async function loadAuditLog(): Promise<any[]> {
  try {
    const response = await fetch(`${API_BASE}/audit-log`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`
      }
    });

    if (!response.ok) {
      console.error('Audit log load failed');
      return [];
    }

    const data = await response.json();
    return data.auditLog || [];
  } catch (error) {
    console.error('Error loading audit log:', error);
    return [];
  }
}

export async function resetTo2025(): Promise<{ success: boolean }> {
  try {
    const response = await fetch(`${API_BASE}/reset-to-2025`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`
      }
    });

    if (!response.ok) {
      console.error('Reset failed');
      return { success: false };
    }

    return await response.json();
  } catch (error) {
    console.error('Error resetting data:', error);
    return { success: false };
  }
}