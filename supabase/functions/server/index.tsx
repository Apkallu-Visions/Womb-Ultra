import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";

// ============================================================================
// KV STORE
// ============================================================================

const kvClient = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

async function get(key: string) {
  const { data } = await kvClient
    .from('kv_store_b2e00ed8')
    .select('value')
    .eq('key', key)
    .single();
  return data?.value;
}

async function set(key: string, value: any) {
  await kvClient
    .from('kv_store_b2e00ed8')
    .upsert({ key, value });
}

// ============================================================================
// SERVER SETUP
// ============================================================================

const app = new Hono();

app.use('*', logger(console.log));
app.use("/*", cors({
  origin: "*",
  allowHeaders: ["Content-Type", "Authorization"],
  allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  exposeHeaders: ["Content-Length"],
  maxAge: 600,
}));

// ============================================================================
// ROUTES
// ============================================================================

app.get("/make-server-b2e00ed8/health", (c) => {
  return c.json({ status: "ok" });
});

app.post("/make-server-b2e00ed8/save-data", async (c) => {
  try {
    const { years, yearsData, selectedYear, bubbleOrder, lockedMonths, userName } = await c.req.json();
    
    await set('financial_years', years);
    await set('financial_years_data', yearsData);
    await set('financial_selected_year', selectedYear);
    await set('financial_bubble_order', bubbleOrder);
    
    if (lockedMonths !== undefined) {
      await set('financial_locked_months', lockedMonths);
    }
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Save error:', error);
    return c.json({ error: 'Failed to save data' }, 500);
  }
});

app.get("/make-server-b2e00ed8/get-data", async (c) => {
  try {
    const years = await get('financial_years');
    const yearsData = await get('financial_years_data');
    const selectedYear = await get('financial_selected_year');
    const bubbleOrder = await get('financial_bubble_order');
    const lockedMonths = await get('financial_locked_months');
    
    return c.json({ 
      years: years || null,
      yearsData: yearsData || null,
      selectedYear: selectedYear || null,
      bubbleOrder: bubbleOrder || null,
      lockedMonths: lockedMonths || {}
    });
  } catch (error) {
    console.error('Load error:', error);
    return c.json({ error: 'Failed to load data' }, 500);
  }
});

app.post("/make-server-b2e00ed8/audit-log", async (c) => {
  try {
    const { year, month, field, oldValue, newValue, userName } = await c.req.json();
    
    const auditLog = await get('financial_audit_log') || [];
    
    const newEntry = {
      timestamp: new Date().toISOString(),
      year,
      month,
      field,
      oldValue,
      newValue,
      userName: userName || 'Unknown'
    };
    
    auditLog.push(newEntry);
    const trimmedLog = auditLog.slice(-1000); // Keep last 1000 entries
    
    await set('financial_audit_log', trimmedLog);
    
    console.log(`Audit: ${field} changed in ${month} ${year} by ${userName || 'Unknown'}`);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Audit log error: ${error}`);
    return c.json({ error: 'Failed to add audit log' }, 500);
  }
});

app.get("/make-server-b2e00ed8/audit-log", async (c) => {
  try {
    const auditLog = await get('financial_audit_log') || [];
    
    console.log('Audit log retrieved');
    return c.json({ auditLog });
  } catch (error) {
    console.log(`Audit log retrieval error: ${error}`);
    return c.json({ error: 'Failed to retrieve audit log' }, 500);
  }
});

app.post("/make-server-b2e00ed8/reset-to-2025", async (c) => {
  try {
    const initialData = {
      personalSales: '',
      affiliateSales: '',
      subscriptions: '',
      businessExpenses: ''
    };

    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const monthlyData: any = {};
    months.forEach(month => {
      monthlyData[month] = { ...initialData };
    });

    const resetData = {
      years: ['2025'],
      yearsData: {
        '2025': monthlyData
      },
      selectedYear: '2025',
      bubbleOrder: ['totalRevenue', 'netRevenue', 'skyAffiliate', 'subscriptions', 'remainingUnused', 'bliss', 'wyatt', 'josy'],
      lockedMonths: {}
    };

    await set('financial_years', resetData.years);
    await set('financial_years_data', resetData.yearsData);
    await set('financial_selected_year', resetData.selectedYear);
    await set('financial_bubble_order', resetData.bubbleOrder);
    await set('financial_locked_months', resetData.lockedMonths);
    
    console.log('Data reset to 2025');
    return c.json({ success: true });
  } catch (error) {
    console.log(`Reset error: ${error}`);
    return c.json({ error: 'Failed to reset data' }, 500);
  }
});

Deno.serve(app.fetch);