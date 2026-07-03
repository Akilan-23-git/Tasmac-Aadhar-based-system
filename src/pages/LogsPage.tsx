import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, Download, Printer, Search, Filter, 
  ChevronDown, ChevronUp, ExternalLink, Calendar,
  MoreVertical, RefreshCw
} from 'lucide-react';
import { Card } from '../components/Card';
import { StatusChip } from '../components/StatusChip';
import { AadhaarDisplay } from '../components/AadhaarDisplay';
import { DataTable } from '../components/DataTable';
import { MOCK_TRANSACTIONS, PRODUCTS, SHOP_LOCATIONS } from '../data/mockData';
import { Transaction } from '../types';
import { cn } from '../lib/utils';
import { jsPDF } from 'jspdf';

export const LogsPage: React.FC = () => {
  const [filterShop, setFilterShop] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterProduct, setFilterProduct] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const filteredLogs = useMemo(() => {
    return MOCK_TRANSACTIONS.filter(tx => {
      const matchShop = filterShop === 'All' || tx.shopName === filterShop;
      const matchStatus = filterStatus === 'All' || tx.status === filterStatus;
      const matchProduct = filterProduct === 'All' || tx.productName === filterProduct;
      const matchSearch = tx.citizenName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          tx.citizenAadhaar.includes(searchQuery) ||
                          tx.id.toLowerCase().includes(searchQuery.toLowerCase());
      return matchShop && matchStatus && matchProduct && matchSearch;
    });
  }, [filterShop, filterStatus, filterProduct, searchQuery]);

  const exportCSV = () => {
    const headers = ["TXN_ID", "Date", "Time", "Citizen_Name", "Aadhaar", "Item", "Shop", "Status"];
    const rows = filteredLogs.map(tx => [
      tx.id, tx.date, tx.time, tx.citizenName, tx.citizenAadhaar, tx.productName, tx.shopName, tx.status
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `TASMAC_Transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
  };

  const generatePDFReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("TASMAC — DAILY DISPENSING REPORT", 105, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 10, 30);
    doc.text(`Total Records: ${filteredLogs.length}`, 10, 35);
    
    const tableData = filteredLogs.slice(0, 20).map(tx => [tx.id, tx.date, tx.citizenName, tx.productName, tx.status]);
    (doc as any).autoTable({
      head: [['ID', 'Date', 'Citizen', 'Product', 'Status']],
      body: tableData,
      startY: 45,
    });
    
    doc.save("TASMAC_Dispensing_Report.pdf");
  };

  const columns = [
    { header: 'TXN ID', accessor: (tx: Transaction) => <span className="font-mono text-[10px] font-bold">{tx.id}</span>, sortable: true },
    { header: 'Timestamp', accessor: (tx: Transaction) => (
      <div className="flex flex-col">
        <span className="font-bold text-[11px]">{tx.date}</span>
        <span className="text-[10px] text-text-muted">{tx.time}</span>
      </div>
    ), sortable: true },
    { header: 'Citizen', accessor: (tx: Transaction) => (
      <div className="flex flex-col">
        <span className="font-bold text-[11px]">{tx.citizenName}</span>
        <AadhaarDisplay aadhaar={tx.citizenAadhaar} />
      </div>
    )},
    { header: 'Product', accessor: (tx: Transaction) => <span className="font-medium text-[11px]">{tx.productName}</span> },
    { header: 'Shop', accessor: (tx: Transaction) => <span className="text-[10px] font-bold text-text-secondary">{tx.shopName.split(' ')[0]}</span> },
    { 
      header: 'Status', 
      accessor: (tx: Transaction) => {
        let mappedStatus: any = 'ALLOWED';
        if (tx.status === 'LIMIT_BLOCKED') mappedStatus = 'LIMIT';
        else if (tx.status === 'UNDERAGE_BLOCKED') mappedStatus = 'UNDERAGE';
        else if (tx.status === 'EXCLUSION_BLOCKED') mappedStatus = 'BLOCKED';
        return <StatusChip status={mappedStatus} className="scale-75 origin-left" />;
      }
    },
    { 
      header: 'Actions', 
      accessor: (tx: Transaction) => (
        <button 
          onClick={() => setExpandedRow(expandedRow === tx.id ? null : tx.id)}
          className="p-2 hover:bg-bg-surface-2 rounded-lg transition-all"
        >
          {expandedRow === tx.id ? <ChevronUp size={16} /> : <Search size={16} className="text-primary" />}
        </button>
      ) 
    }
  ];

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 pb-20 md:pb-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black md:font-bold tracking-tight text-text-primary uppercase md:normal-case">Transaction Logs</h1>
          <p className="text-text-secondary text-[11px] md:text-sm font-semibold md:font-normal">Review full audit trail of dispensing activities</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportCSV} className="flex-1 md:flex-none flex items-center justify-center gap-2 h-11 md:h-12 px-4 bg-bg-surface border-2 border-border rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-bg-surface-2 transition-all active:scale-95 shadow-sm">
            <Download size={16} /> CSV
          </button>
          <button onClick={generatePDFReport} className="flex-1 md:flex-none flex items-center justify-center gap-2 h-11 md:h-12 px-4 bg-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary/90 transition-all shadow-lg active:scale-95">
            <FileText size={16} /> Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {[
          { label: 'Total Logs', value: filteredLogs.length, color: 'text-text-primary' },
          { label: 'Success', value: filteredLogs.filter(tx => tx.status === 'SUCCESS').length, color: 'text-success' },
          { label: 'Blocked', value: filteredLogs.filter(tx => tx.status !== 'SUCCESS').length, color: 'text-error' },
          { label: 'Citizens', value: new Set(filteredLogs.map(tx => tx.citizenAadhaar)).size, color: 'text-info' },
        ].map(stat => (
          <div key={stat.label} className="bg-bg-surface border-2 border-border/40 p-4 rounded-xl space-y-1 shadow-sm">
            <div className="text-[9px] font-black uppercase text-text-muted opacity-60 tracking-widest">{stat.label}</div>
            <div className={cn("text-xl md:text-2xl font-black font-mono", stat.color)}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-bg-surface-2/30 border-2 border-dashed border-border p-4 rounded-2xl space-y-4">
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="w-full md:flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted opacity-50" size={18} />
            <input 
              type="text" 
              placeholder="Search ID, name or Aadhaar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 h-11 md:h-12 bg-bg-surface border-2 border-border rounded-xl text-sm font-medium focus:border-gold outline-none transition-all shadow-sm"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <select 
              value={filterShop}
              onChange={(e) => setFilterShop(e.target.value)}
              className="flex-1 md:flex-none h-11 md:h-12 px-3 bg-bg-surface border-2 border-border rounded-xl text-[10px] font-black uppercase outline-none focus:border-gold appearance-none"
              style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%236B7280\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '14px' }}
            >
              <option>All Shops</option>
              {SHOP_LOCATIONS.map(s => <option key={s.id}>{s.name}</option>)}
            </select>
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="flex-1 md:flex-none h-11 md:h-12 px-3 bg-bg-surface border-2 border-border rounded-xl text-[10px] font-black uppercase outline-none focus:border-gold appearance-none"
              style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%236B7280\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '14px' }}
            >
              <option value="All">All Status</option>
              <option value="SUCCESS">Allowed</option>
              <option value="LIMIT_BLOCKED">Limit</option>
              <option value="UNDERAGE_BLOCKED">Age</option>
            </select>
            <button className="h-11 md:h-12 w-11 md:w-12 flex items-center justify-center border-2 border-border rounded-xl bg-bg-surface hover:bg-bg-surface-2 transition-all active:scale-95 shrink-0">
              <RefreshCw size={18} className="text-primary" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden space-y-3 pb-8">
        {filteredLogs.slice(0, 15).map(tx => (
          <div key={tx.id} onClick={() => setExpandedRow(expandedRow === tx.id ? null : tx.id)}>
            <Card className="p-4 border-none shadow-sm flex items-center gap-4 active:scale-[0.98] transition-all relative overflow-hidden">
              <div className={cn(
                "absolute left-0 top-0 bottom-0 w-1",
                tx.status === 'SUCCESS' ? "bg-success" : "bg-error"
              )} />
              <div className="flex-1 min-w-0">
                 <div className="flex justify-between items-start">
                    <span className="font-extrabold text-[10px] font-mono text-text-muted opacity-60 tracking-wider">TX-{tx.id.substring(0, 8)}</span>
                    <span className="text-[10px] font-bold text-text-muted">{tx.time}</span>
                 </div>
                 <div className="font-black text-[13px] text-text-primary uppercase tracking-tight mt-0.5 truncate">{tx.citizenName}</div>
                 <div className="text-[10px] font-bold text-text-muted opacity-70 mt-0.5">{tx.productName} • {tx.shopName.split(' ')[0]}</div>
              </div>
              <div className="shrink-0">
                  {expandedRow === tx.id ? <ChevronUp size={20} className="text-text-muted" /> : <ChevronDown size={20} className="text-text-muted opacity-50" />}
              </div>
            </Card>
            <AnimatePresence>
              {expandedRow === tx.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-4 pb-4 overflow-hidden"
                >
                  <div className="bg-bg-surface-2 p-5 rounded-b-2xl border-x border-b border-border space-y-4 shadow-inner">
                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-1">
                          <div className="text-[9px] font-black text-text-muted uppercase tracking-widest">Full Aadhaar</div>
                          <div className="text-[11px] font-mono font-bold tracking-widest">{tx.citizenAadhaar}</div>
                       </div>
                       <div className="space-y-1">
                          <div className="text-[9px] font-black text-text-muted uppercase tracking-widest">Status</div>
                          <div className={cn("text-[9px] font-black uppercase px-2 py-0.5 rounded w-fit", tx.status === 'SUCCESS' ? 'text-success bg-success-bg' : 'text-error bg-error-bg')}>
                             {tx.status.replace('_', ' ')}
                          </div>
                       </div>
                    </div>
                    {tx.status !== 'SUCCESS' && (
                       <div className="p-3 bg-error-bg/50 border border-error/10 rounded-xl">
                          <div className="text-[9px] font-black text-error uppercase tracking-widest mb-1">Denial Reason</div>
                          <p className="text-[10px] font-bold text-error leading-relaxed italic">
                             {tx.status === 'LIMIT_BLOCKED' ? "Citizen exceeded 24h quota limit." : "Age/Exclusion verification failed."}
                          </p>
                       </div>
                    )}
                    <button className="w-full h-11 bg-bg-surface border-2 border-border rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95">
                      <Printer size={16} /> Print Receipt
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      <Card className="p-0 overflow-hidden hidden md:block">
         <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-bg-surface-2/50 border-b border-border">
                  {columns.map((col, i) => <th key={i} className="px-4 py-3 text-left text-[10px] font-black uppercase text-text-muted">{col.header}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredLogs.slice(0, 15).map((tx) => (
                  <React.Fragment key={tx.id}>
                    <tr className="hover:bg-bg-surface-2/20 transition-all">
                      {columns.map((col, i) => (
                        <td key={i} className="px-4 py-4">
                          {typeof col.accessor === 'function' ? col.accessor(tx) : tx[col.accessor as keyof Transaction]}
                        </td>
                      ))}
                    </tr>
                    <AnimatePresence>
                      {expandedRow === tx.id && (
                        <tr>
                          <td colSpan={7} className="p-0 border-none">
                            <motion.div 
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="bg-bg-surface-2/50 p-6 border-y border-primary/10 overflow-hidden"
                            >
                              <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                                <div className="space-y-2">
                                  <div className="text-[10px] font-black uppercase text-text-muted">Transaction Details</div>
                                  <div className="text-xs space-y-1">
                                    <div className="flex justify-between"><span>Full ID:</span><b>{tx.id}</b></div>
                                    <div className="flex justify-between"><span>Method:</span><b>Aadhaar Biometric</b></div>
                                    <div className="flex justify-between"><span>Terminal:</span><b>{tx.shopId}</b></div>
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <div className="text-[10px] font-black uppercase text-text-muted">Citizen Analysis</div>
                                  <div className="text-xs space-y-1">
                                    <div className="flex justify-between"><span>Profile:</span><b className="text-primary cursor-pointer hover:underline">View File <ExternalLink size={10} className="inline ml-1" /></b></div>
                                    <div className="flex justify-between"><span>Risk at TX:</span><b>41 Normal</b></div>
                                  </div>
                                </div>
                                {tx.status !== 'SUCCESS' && (
                                  <div className="lg:col-span-2 p-3 bg-error-bg border border-error/20 rounded-xl space-y-1">
                                    <div className="text-[10px] font-black uppercase text-error">Rejection Grounds</div>
                                    <p className="text-[11px] font-bold opacity-80">
                                      {tx.status === 'LIMIT_BLOCKED' ? "Citizen exceeded the state-mandated quota of 1 bottle per 24 hours. Previous purchase recorded at 09:42 AM same day." : 
                                       tx.status === 'UNDERAGE_BLOCKED' ? "System age verification failed. Citizen DOB (2007) confirms age 19. Requirement is 21+." :
                                       "Purchase blocked due to active self-exclusion or admin override."}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          </td>
                        </tr>
                      )}
                    </AnimatePresence>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
         </div>
         <div className="p-4 border-t border-border flex items-center justify-between bg-bg-surface-2/30">
            <span className="text-xs text-text-muted">Showing 1-15 of {filteredLogs.length} results</span>
            <div className="flex gap-2">
              <button disabled className="px-3 py-1 bg-bg-surface border border-border rounded text-xs font-bold opacity-50 cursor-not-allowed">Prev</button>
              <button className="px-3 py-1 bg-primary text-white rounded text-xs font-bold">1</button>
              <button className="px-3 py-1 bg-bg-surface border border-border rounded text-xs font-bold hover:bg-bg-surface-2">2</button>
              <button className="px-3 py-1 bg-bg-surface border border-border rounded text-xs font-bold hover:bg-bg-surface-2">Next</button>
            </div>
         </div>
      </Card>
    </div>
  );
};
