'use client';

import React, { useState } from 'react';
import { Clock } from 'lucide-react';

interface LogEntry {
  id: string;
  action: string;
  details: string;
  user: string;
  time: string;
  type: 'order' | 'inventory' | 'auth' | 'settings';
}

export default function AuditLogsPage() {
  const [logs] = useState<LogEntry[]>([
    {
      id: 'log-1',
      action: 'Order Status Dispatched',
      details: 'Order #LS-1002 marked as Dispatched via PromptX COD courier',
      user: 'Admin Manager (Owner)',
      time: '12 mins ago',
      type: 'order',
    },
    {
      id: 'log-2',
      action: 'Inventory Stock Update',
      details: 'Serene Samadhi Buddha Statue stock replenished to 8 units',
      user: 'Admin Manager (Owner)',
      time: '1 hour ago',
      type: 'inventory',
    },
    {
      id: 'log-3',
      action: 'Admin Sign In',
      details: 'Successful administrator login with full owner authorization',
      user: 'admin@lolastudio.lk',
      time: '2 hours ago',
      type: 'auth',
    },
    {
      id: 'log-4',
      action: 'Shipping Rule Updated',
      details: 'Colombo Cash on Delivery rate confirmed at LKR 350',
      user: 'Admin Manager (Owner)',
      time: 'Yesterday at 4:30 PM',
      type: 'settings',
    },
  ]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#F4EDE1] border border-[#543c2f]/40 flex items-center justify-center text-[#543c2f] shadow-sm">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#22201E]">
              Audit Logs
            </h1>
            <p className="text-xs text-[#6E6B65] mt-0.5">
              Immutable history of administrative actions, stock changes, and security events.
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          System Guard Active
        </span>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-[#E8E4DC] overflow-hidden shadow-sm">
        <div className="divide-y divide-[#E8E4DC]">
          {logs.map((log) => (
            <div key={log.id} className="p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-[#FAF7F2] transition-colors">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-serif font-bold text-xs text-[#22201E]">{log.action}</span>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-[#F4EDE1] text-[#543c2f] border border-[#543c2f]/30">
                    {log.type}
                  </span>
                </div>
                <p className="text-xs text-[#22201E]">{log.details}</p>
                <p className="text-[10px] text-[#6E6B65]">Performed by: {log.user}</p>
              </div>

              <span className="text-[11px] font-medium text-[#6E6B65] flex-shrink-0">
                {log.time}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
