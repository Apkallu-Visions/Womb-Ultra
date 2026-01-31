import { Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// Extend jsPDF type
declare module 'jspdf' {
  interface jsPDF {
    autoTable: typeof autoTable;
  }
}

interface ExportButtonProps {
  yearsData: any;
  selectedYear: string;
  months: string[];
  calculateMonth: (data: any) => any;
  subscriptions: any[];
  businessExpenses: any[];
}

export function ExportButton({ 
  yearsData,
  selectedYear,
  months, 
  calculateMonth,
  subscriptions,
  businessExpenses
}: ExportButtonProps) {
  const handleExport = () => {
    const monthsData = yearsData[selectedYear]?.monthsData || {};
    
    // Calculate year totals for the PDF
    let totalRevenue = 0;
    let totalSkyAffiliate = 0;
    let totalSubscriptions = 0;
    let totalBliss = 0;
    let totalWyatt = 0;
    let totalJosy = 0;
    
    const businessExpenseTotals: { [id: string]: number } = {};
    businessExpenses.forEach(be => (businessExpenseTotals[be.id] = 0));
    
    months.forEach(month => {
      const data = monthsData[month];
      if (!data) return;
      const calc = calculateMonth(data);
      totalRevenue += calc.totalRevenue;
      totalSkyAffiliate += calc.skyAffiliateCut;
      totalSubscriptions += calc.totalSubscriptions;
      totalBliss += calc.blissPayout;
      totalWyatt += calc.wyattPayout;
      totalJosy += calc.josyPayout;
      
      Object.keys(data.businessExpenses).forEach(id => {
        businessExpenseTotals[id] = (businessExpenseTotals[id] || 0) + data.businessExpenses[id];
      });
    });
    
    const skyAffiliatePercent = totalRevenue > 0 ? (totalSkyAffiliate / totalRevenue) * 100 : 0;
    const subscriptionsPercent = totalRevenue > 0 ? (totalSubscriptions / totalRevenue) * 100 : 0;
    const blissPercent = totalRevenue > 0 ? (totalBliss / totalRevenue) * 100 : 0;
    const wyattPercent = totalRevenue > 0 ? (totalWyatt / totalRevenue) * 100 : 0;
    const josyPercent = totalRevenue > 0 ? (totalJosy / totalRevenue) * 100 : 0;
    
    const businessExpensePercents: { [id: string]: number } = {};
    businessExpenses.forEach(be => {
      businessExpensePercents[be.id] = totalRevenue > 0 ? ((businessExpenseTotals[be.id] || 0) / totalRevenue) * 100 : 0;
    });
    
    const doc = new jsPDF('l', 'mm', 'a4'); // landscape, millimeters, A4
    
    // Title
    doc.setFontSize(20);
    doc.setTextColor(139, 64, 73); // wine color
    doc.text(`✨ Sacred Financial Flow - ${selectedYear} ✨`, 148, 15, { align: 'center' });
    
    // Year Summary
    doc.setFontSize(14);
    doc.setTextColor(107, 64, 57);
    doc.text('Year Summary', 14, 30);
    
    doc.autoTable({
      startY: 35,
      head: [['Metric', 'Amount', 'Percentage']],
      body: [
        ['Total Revenue', `€${totalRevenue.toFixed(2)}`, ''],
        ['Sky Affiliate', `€${totalSkyAffiliate.toFixed(2)}`, `${skyAffiliatePercent.toFixed(1)}%`],
        ['Total Subscriptions', `€${totalSubscriptions.toFixed(2)}`, `${subscriptionsPercent.toFixed(1)}%`],
        ...businessExpenses.map(be => [
          be.name,
          `€${(businessExpenseTotals[be.id] || 0).toFixed(2)}`,
          `${(businessExpensePercents[be.id] || 0).toFixed(1)}%`
        ]),
        ['Bliss', `€${totalBliss.toFixed(2)}`, `${blissPercent.toFixed(1)}%`],
        ['Wyatt', `€${totalWyatt.toFixed(2)}`, `${wyattPercent.toFixed(1)}%`],
        ['Josy', `€${totalJosy.toFixed(2)}`, `${josyPercent.toFixed(1)}%`],
      ],
      theme: 'grid',
      headStyles: { fillColor: [212, 165, 165], textColor: [90, 46, 53] },
      styles: { fontSize: 10 }
    });
    
    // Add new page for monthly details
    doc.addPage();
    
    // Monthly Data
    doc.setFontSize(14);
    doc.text('Monthly Breakdown', 14, 15);
    
    const monthlyHeaders = ['Month', ...months];
    
    // Revenue rows
    const personalSalesRow = ['Personal Sales', ...months.map(m => `€${monthsData[m].personalSales.toFixed(2)}`)];
    const affiliateSalesRow = ['Affiliate Sales', ...months.map(m => `€${monthsData[m].affiliateSales.toFixed(2)}`)];
    const skyAffiliateRow = ['Sky Affiliate (40%)', ...months.map(m => `€${calculateMonth(monthsData[m]).skyAffiliateCut.toFixed(2)}`)];
    const revenuePoolRow = ['Total Revenue Pool', ...months.map(m => `€${calculateMonth(monthsData[m]).totalRevenue.toFixed(2)}`)];
    
    // Subscriptions
    const subscriptionRows = subscriptions.map(sub => [
      sub.name,
      ...months.map(m => `€${(monthsData[m].subscriptions[sub.id] || 0).toFixed(2)}`)
    ]);
    const totalSubsRow = ['Total Subscriptions', ...months.map(m => `€${calculateMonth(monthsData[m]).totalSubscriptions.toFixed(2)}`)];
    
    // Business Expenses
    const businessExpenseRows = businessExpenses.map(be => [
      be.name,
      ...months.map(m => `€${(monthsData[m].businessExpenses[be.id] || 0).toFixed(2)}`)
    ]);
    const totalBizExpRow = ['Total Business Expenses', ...months.map(m => `€${calculateMonth(monthsData[m]).totalBusinessExpenses.toFixed(2)}`)];
    
    // Adjustments
    const blissAdjRow = ['Bliss Adjustment', ...months.map(m => `€${monthsData[m].blissSplitAdjustment.toFixed(2)}`)];
    const wyattAdjRow = ['Wyatt Adjustment', ...months.map(m => `€${monthsData[m].wyattSplitAdjustment.toFixed(2)}`)];
    const josyAdjRow = ['Josy Adjustment', ...months.map(m => `€${monthsData[m].josySplitAdjustment.toFixed(2)}`)];
    
    // Final Payouts
    const blissPayoutRow = ['Bliss Final Payout', ...months.map(m => `€${calculateMonth(monthsData[m]).blissPayout.toFixed(2)}`)];
    const wyattPayoutRow = ['Wyatt Final Payout', ...months.map(m => `€${calculateMonth(monthsData[m]).wyattPayout.toFixed(2)}`)];
    const josyPayoutRow = ['Josy Final Payout', ...months.map(m => `€${calculateMonth(monthsData[m]).josyPayout.toFixed(2)}`)];
    const remainingUnusedRow = ['Remaining Allocation', ...months.map(m => `€${calculateMonth(monthsData[m]).remainingUnusedRevenue.toFixed(2)}`)];
    
    doc.autoTable({
      startY: 20,
      head: [monthlyHeaders],
      body: [
        personalSalesRow,
        affiliateSalesRow,
        skyAffiliateRow,
        revenuePoolRow,
        ...subscriptionRows,
        totalSubsRow,
        ...businessExpenseRows,
        totalBizExpRow,
        blissAdjRow,
        wyattAdjRow,
        josyAdjRow,
        blissPayoutRow,
        wyattPayoutRow,
        josyPayoutRow,
        remainingUnusedRow,
      ],
      theme: 'grid',
      headStyles: { fillColor: [212, 165, 165], textColor: [90, 46, 53] },
      styles: { fontSize: 8, cellPadding: 2 },
      columnStyles: {
        0: { fontStyle: 'bold', fillColor: [245, 237, 228] }
      }
    });
    
    // Save the PDF
    doc.save(`sacred-financial-flow-${selectedYear}.pdf`);
  };

  return (
    <button
      onClick={handleExport}
      className="px-4 py-2 rounded-lg flex items-center gap-2 transition-all hover:scale-105 hover:shadow-lg"
      style={{ backgroundColor: '#8B4049', color: '#FDFBF7' }}
    >
      <Download size={18} />
      Export to PDF
    </button>
  );
}