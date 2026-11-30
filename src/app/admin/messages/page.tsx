'use client';

import React, { useState } from 'react';
import {
  MessageSquare,
  Search,
  RefreshCw,
  Mail,
  CheckCircle2,
  Clock,
  ChevronRight,
} from 'lucide-react';

type MessageStatus = 'New' | 'In Progress' | 'Resolved';

interface CustomerMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  preview: string;
  fullMessage: string;
  time: string;
  status: MessageStatus;
}

const INITIAL_MESSAGES: CustomerMessage[] = [
  {
    id: 'msg-1',
    name: 'Anushka Senanayake',
    email: 'anushka.s@gmail.com',
    phone: '077 123 4567',
    subject: 'Order inquiry - LIL-2025-001',
    preview: 'Hi, I placed an order this morning. Could you confirm when it will be dispatched?',
    fullMessage: 'Hi, I placed an order this morning. Could you confirm when it will be dispatched?',
    time: '3 hours ago',
    status: 'New',
  },
  {
    id: 'msg-2',
    name: 'Rohan De Silva',
    email: 'rohan.desilva@hotmail.com',
    phone: '071 988 2341',
    subject: 'Authenticity & Custom Design Inquiry',
    preview: 'Hello, do you offer bespoke color matching for the resin coaster sets and anniversary frame orders? We have a specific wedding theme palette.',
    fullMessage: 'Hello, do you offer bespoke color matching for the resin coaster sets and anniversary frame orders? We have a specific wedding theme palette that we would like to match our ceremony flowers. Looking forward to hearing from you.',
    time: '12 hours ago',
    status: 'In Progress',
  },
  {
    id: 'msg-3',
    name: 'Dilini Jayawardena',
    email: 'dilini.j@yahoo.com',
    phone: '076 554 8812',
    subject: 'Gift Wrapping Option',
    preview: 'Do you offer luxury gift boxes or special gift wrapping for birthdays? Looking to order personalized keychains for a party of 10.',
    fullMessage: 'Do you offer luxury gift boxes or special gift wrapping for birthdays? Looking to order personalized keychains for a party of 10. We would need them delivered to Kandy by next Friday if possible. Please advise on availability and pricing.',
    time: 'Yesterday',
    status: 'Resolved',
  },
];

const STATUS_STYLES: Record<MessageStatus, string> = {
  'New':         'bg-blue-50 text-blue-700 border border-blue-200',
  'In Progress': 'bg-amber-50 text-amber-700 border border-amber-200',
  'Resolved':    'bg-emerald-50 text-emerald-700 border border-emerald-200',
};

export default function MessagesPage() {
  const [messages, setMessages] = useState<CustomerMessage[]>(INITIAL_MESSAGES);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_MESSAGES[0].id);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | MessageStatus>('All');
  const [notes, setNotes] = useState('');
  const [notesSaved, setNotesSaved] = useState(false);

  const selected = messages.find((m) => m.id === selectedId) ?? messages[0];

  const filtered = messages.filter((m) => {
    const matchSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      m.subject.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || m.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const changeStatus = (id: string, status: MessageStatus) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
  };

  const saveNotes = () => {
    setNotesSaved(true);
    setTimeout(() => setNotesSaved(false), 2000);
  };

  const unreadCount = messages.filter((m) => m.status === 'New').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FAF5EB] border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059] shadow-sm">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#22201E]">Messages</h1>
            <p className="text-xs text-[#6E6B65] mt-0.5">
              Customer inquiries submitted via the Contact Us form
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold">
              {unreadCount} New
            </span>
          )}
          <button
            onClick={() => setMessages(INITIAL_MESSAGES)}
            className="p-2.5 rounded-xl bg-white border border-[#E8E4DC] text-[#6E6B65] hover:text-[#22201E] hover:border-[#C5A059]/40 transition-all shadow-sm"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 min-h-[600px]">

        {/* ── Left panel: Message list ── */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E8E4DC] shadow-sm flex flex-col overflow-hidden">

          {/* Search + Filter */}
          <div className="p-3 border-b border-[#E8E4DC] space-y-2">
            <div className="flex items-center gap-2 px-3 py-2 bg-[#FAF7F2] rounded-xl border border-[#E8E4DC]">
              <Search className="w-3.5 h-3.5 text-[#6E6B65] flex-shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, subject..."
                className="flex-1 bg-transparent text-xs text-[#22201E] placeholder-[#B0ADA6] outline-none"
              />
            </div>

            {/* Status filter pills */}
            <div className="flex gap-1.5 flex-wrap">
              {(['All', 'New', 'In Progress', 'Resolved'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-semibold transition-all ${
                    statusFilter === s
                      ? 'bg-[#FAF4E6] text-[#8B6914] border border-[#C5A059]/60'
                      : 'bg-[#FAF7F2] text-[#6E6B65] border border-[#E8E4DC] hover:border-[#C5A059]/40'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Count */}
          <div className="px-4 py-2 border-b border-[#E8E4DC]">
            <span className="text-[11px] text-[#6E6B65] font-medium">
              {filtered.length} of {messages.length} messages
            </span>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#E8E4DC]">
            {filtered.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#6E6B65]">No messages found</div>
            ) : (
              filtered.map((msg) => (
                <button
                  key={msg.id}
                  onClick={() => setSelectedId(msg.id)}
                  className={`w-full text-left p-4 hover:bg-[#FAF7F2] transition-colors ${
                    selectedId === msg.id
                      ? 'bg-[#FAF5EB] border-l-2 border-[#C5A059]'
                      : 'border-l-2 border-transparent'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span
                      className={`font-semibold text-xs ${
                        msg.status === 'New' ? 'text-blue-700' : 'text-[#22201E]'
                      }`}
                    >
                      {msg.name}
                    </span>
                    <span className="text-[10px] text-[#6E6B65] flex-shrink-0">{msg.time}</span>
                  </div>
                  <p
                    className={`text-[11px] font-semibold mb-1 ${
                      msg.status === 'New' ? 'text-[#C5A059]' : 'text-[#22201E]'
                    }`}
                  >
                    {msg.subject}
                  </p>
                  <p className="text-[11px] text-[#6E6B65] line-clamp-2 leading-relaxed">
                    {msg.preview}
                  </p>
                  <div className="mt-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STATUS_STYLES[msg.status]}`}>
                      {msg.status}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* ── Right panel: Message detail ── */}
        {selected && (
          <div className="lg:col-span-3 bg-white rounded-2xl border border-[#E8E4DC] shadow-sm flex flex-col overflow-hidden">

            {/* Detail header */}
            <div className="px-6 py-5 border-b border-[#E8E4DC] flex items-start justify-between gap-4">
              <div>
                <h2 className="font-serif text-lg font-bold text-[#22201E] leading-snug">
                  {selected.subject}
                </h2>
                <div className="flex items-center gap-2 mt-1 text-xs text-[#6E6B65]">
                  <span>From:</span>
                  <span className="font-semibold text-[#22201E]">{selected.name}</span>
                  <span>•</span>
                  <span className="text-[#C5A059]">{selected.email}</span>
                  <span>•</span>
                  <span>{selected.phone}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0 text-[11px] text-[#6E6B65]">
                <Clock className="w-3.5 h-3.5" />
                {selected.time}
              </div>
            </div>

            {/* Message body */}
            <div className="px-6 py-5 flex-1 space-y-5 overflow-y-auto">

              {/* Customer message bubble */}
              <div className="bg-[#FAF7F2] border border-[#E8E4DC] rounded-2xl px-5 py-4">
                <p className="text-sm text-[#22201E] leading-relaxed">{selected.fullMessage}</p>
              </div>

              {/* Status switcher */}
              <div>
                <p className="text-[11px] font-bold text-[#22201E] uppercase tracking-wider mb-2">Status</p>
                <div className="flex items-center gap-2 flex-wrap">
                  {(['New', 'In Progress', 'Resolved'] as MessageStatus[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => changeStatus(selected.id, s)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                        selected.status === s
                          ? STATUS_STYLES[s] + ' shadow-sm'
                          : 'bg-[#FAF7F2] text-[#6E6B65] border-[#E8E4DC] hover:border-[#C5A059]/40'
                      }`}
                    >
                      {selected.status === s && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Internal notes */}
              <div>
                <p className="text-[11px] font-bold text-[#22201E] uppercase tracking-wider mb-2">
                  Internal Notes
                </p>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add private notes about this inquiry..."
                  rows={4}
                  className="w-full text-xs bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-4 py-3 text-[#22201E] placeholder-[#C4C0B8] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/30 focus:border-[#C5A059] transition-all resize-none"
                />
                <div className="flex justify-end mt-2">
                  <button
                    onClick={saveNotes}
                    className={`px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
                      notesSaved
                        ? 'bg-emerald-500 text-white'
                        : 'bg-[#22201E] text-white hover:bg-[#3A3835]'
                    }`}
                  >
                    {notesSaved ? '✓ Saved' : 'Save Notes'}
                  </button>
                </div>
              </div>
            </div>

            {/* Action footer */}
            <div className="px-6 py-4 border-t border-[#E8E4DC] flex items-center gap-3 flex-wrap">
              <a
                href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white transition-all shadow-sm"
                style={{ background: 'linear-gradient(135deg, #C8A252, #D5B560)' }}
              >
                <Mail className="w-3.5 h-3.5" />
                Reply via Email
              </a>

              <a
                href={`https://wa.me/94${selected.phone.replace(/[^0-9]/g, '').slice(-9)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#25D366] text-white hover:bg-[#1DB954] transition-all shadow-sm"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Open in WhatsApp
              </a>

              <button
                onClick={() => changeStatus(selected.id, 'Resolved')}
                disabled={selected.status === 'Resolved'}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Mark Resolved
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
