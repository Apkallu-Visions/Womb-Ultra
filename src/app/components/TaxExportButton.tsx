import { Download } from 'lucide-react';

interface TaxExportButtonProps {
  months: string[];
  monthsData: any;
  selectedYear: string;
}

export function TaxExportButton({ months, monthsData, selectedYear }: TaxExportButtonProps) {
  const handleTaxExport = () => {
    // Collect all tax write-off data
    const blissTaxData: { month: string; category: string; amount: number }[] = [];
    const josyTaxData: { month: string; category: string; amount: number }[] = [];

    months.forEach(month => {
      const data = monthsData[month];
      
      // Bliss tax write-offs
      if (data.blissTaxWriteOffs) {
        Object.entries(data.blissTaxWriteOffs).forEach(([category, amount]) => {
          if (amount > 0) {
            blissTaxData.push({ month, category, amount: amount as number });
          }
        });
      }

      // Josy tax write-offs
      if (data.josyTaxWriteOffs) {
        Object.entries(data.josyTaxWriteOffs).forEach(([category, amount]) => {
          if (amount > 0) {
            josyTaxData.push({ month, category, amount: amount as number });
          }
        });
      }
    });

    // Create CSV content
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Header
    csvContent += `Sacred Financial Flow - Tax Write-Offs ${selectedYear}\n\n`;
    
    // Bliss Section
    csvContent += "BLISS TAX WRITE-OFFS\n";
    csvContent += "Month,Category,Amount (€)\n";
    blissTaxData.forEach(item => {
      csvContent += `${item.month},${item.category},${item.amount.toFixed(2)}\n`;
    });
    
    const blissTotal = blissTaxData.reduce((sum, item) => sum + item.amount, 0);
    csvContent += `TOTAL BLISS,€${blissTotal.toFixed(2)}\n\n`;
    
    // Josy Section
    csvContent += "JOSY TAX WRITE-OFFS\n";
    csvContent += "Month,Category,Amount (€)\n";
    josyTaxData.forEach(item => {
      csvContent += `${item.month},${item.category},${item.amount.toFixed(2)}\n`;
    });
    
    const josyTotal = josyTaxData.reduce((sum, item) => sum + item.amount, 0);
    csvContent += `TOTAL JOSY,€${josyTotal.toFixed(2)}\n\n`;
    
    // Grand Total
    csvContent += `GRAND TOTAL,€${(blissTotal + josyTotal).toFixed(2)}\n`;
    
    // Create download link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `tax-writeoffs-${selectedYear}.csv`);
    document.body.appendChild(link);
    
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button
      onClick={handleTaxExport}
      className="px-4 py-2 rounded-lg flex items-center gap-2 transition-all hover:scale-105 hover:shadow-lg"
      style={{ backgroundColor: '#C4897B', color: '#FDFBF7' }}
      title="Export Tax Write-Offs to CSV"
    >
      <Download size={18} />
      Tax CSV
    </button>
  );
}