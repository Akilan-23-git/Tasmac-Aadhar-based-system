import React, { useState } from 'react';
import { motion } from 'motion/react';
import { FileText, Search, Filter, Download, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { useAppContext } from '../context/AppContext';
import { AuditEntry } from '../types';

export const AuditLogPage: React.FC = () => {
  const { auditLogs } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = auditLogs.filter(log => 
    log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.performedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.details.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTypeColor = (action: string) => {
    if (action.includes('ALLOWED') || action.includes('SUCCESS')) return 'text-success bg-success/10 border-success/20';
    if (action.includes('BLOCKED') || action.includes('FAILED')) return 'text-error bg-error/10 border-error/20';
    if (action.includes('EXCLUSION') || action.includes('REFERRAL')) return 'text-warning bg-warning/10 border-warning/20';
    return 'text-primary bg-primary/10 border-primary/20';
  };

  const downloadAudit = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Timestamp,Action,Performed By,Role,Details\n"
      + filteredLogs.map(l => `${l.timestamp},${l.action},${l.performedBy},${l.role},${l.details}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `TASMAC_Audit_Log.csv`);
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text">System Audit Trail</h1>
          <p className="text-text-muted">Security logs and verified transaction history</p>
        </div>
        <Button variant="outline" className="gap-2" onClick={downloadAudit}>
          <Download size={18} />
          Export Log
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-success/5 border border-success/20 p-4 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 bg-success/10 text-success rounded-full flex items-center justify-center">
            <ShieldCheck size={24} />
          </div>
          <div>
            <div className="text-2xl font-bold text-success">{auditLogs.length}</div>
            <div className="text-xs text-text-muted uppercase font-medium">Verified Records</div>
          </div>
        </div>
        <div className="bg-primary/5 border border-primary/20 p-4 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center">
            <ShieldCheck size={24} />
          </div>
          <div>
            <div className="text-2xl font-bold text-primary">0</div>
            <div className="text-xs text-text-muted uppercase font-medium">Integrity Warnings</div>
          </div>
        </div>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
          <input 
            type="text" 
            placeholder="Search logs..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-full bg-white border border-text/5 rounded-xl pl-12 pr-4 outline-none focus:border-primary shadow-sm"
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-bg-alt border-b border-text/5">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Timestamp</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Action</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Performed By</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-text/5 bg-white">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-bg-alt/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-xs font-mono text-text-muted">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold border uppercase ${getTypeColor(log.action)}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium">{log.performedBy}</div>
                    <div className="text-[10px] text-text-muted uppercase font-bold">{log.role}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary">
                    {log.details}
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-text-muted italic">
                    No matching audit records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
