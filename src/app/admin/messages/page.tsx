'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  getMessages,
  updateCustomerMessage,
  deleteCustomerMessage,
  CustomerMessage,
  MessageStatus,
} from '@/services/storeService';
import {
  MessageSquare,
  Search,
  RefreshCw,
  Mail,
  CheckCircle2,
  Clock,
  Trash2,
} from 'lucide-react';

const STATUS_STYLES: Record<MessageStatus, string> = {
  New: 'bg-blue-50 text-blue-700 border border-blue-200',
  'In Progress': 'bg-amber-50 text-amber-700 border border-amber-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
};

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<CustomerMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string>('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | MessageStatus>('All');
  const [notes, setNotes] = useState('');
  const [notesSaved, setNotesSaved] = useState(false);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    const list = await getMessages();
    setMessages(list);
    if (list.length > 0) {
      setSelectedId((prev) => (prev && list.some((m) => m.id === prev) ? prev : list[0].id));
    } else {
      setSelectedId('');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadMessages();
    window.addEventListener('lola:store-updated', loadMessages);
    window.addEventListener('storage', loadMessages);
    return () => {
      window.removeEventListener('lola:store-updated', loadMessages);
      window.removeEventListener('storage', loadMessages);
    };
  }, [loadMessages]);

  const selected = messages.find((m) => m.id === selectedId) ?? messages[0];

  useEffect(() => {
    if (selected) {
      setNotes(selected.internalNotes || '');
    } else {
      setNotes('');
    }
  }, [selected?.id]);

  const filtered = messages.filter((m) => {
    const q = search.toLowerCase();
    const matchSearch =
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.phone.includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.fullMessage.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'All' || m.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const changeStatus = async (id: string, status: MessageStatus) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    await updateCustomerMessage(id, { status });
  };

  const saveNotes = async () => {
    if (!selected) return;
    setMessages((prev) =>
      prev.map((m) => (m.id === selected.id ? { ...m, internalNotes: notes } : m))
    );
    await updateCustomerMessage(selected.id, { internalNotes: notes });
    setNotesSaved(true);
    setTimeout(() => setNotesSaved(false), 2000);
  };

  const handleDelete = async (msg: CustomerMessage) => {
    if (!confirm(`Delete message from "${msg.name}"?`)) return;
    const remaining = messages.filter((m) => m.id !== msg.id);
    setMessages(remaining);
    if (selectedId === msg.id) {
      setSelectedId(remaining[0]?.id || '');
    }
    await deleteCustomerMessage(msg.id);
  };

  const unreadCount = messages.filter((m) => m.status === 'New').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#F4EDE1] border border-[#543c2f]/40 flex items-center justify-center text-[#543c2f] shadow-sm">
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
            onClick={loadMessages}
            className="p-2.5 rounded-xl bg-white border border-[#E8E4DC] text-[#6E6B65] hover:text-[#22201E] hover:border-[#543c2f]/40 transition-all shadow-sm"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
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
                placeholder="Search by name, phone, email, subject..."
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
                      ? 'bg-[#F4EDE1] text-[#543c2f] border border-[#543c2f]/60'
                      : 'bg-[#FAF7F2] text-[#6E6B65] border border-[#E8E4DC] hover:border-[#543c2f]/40'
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
              {filtered.length} of {messages.length} {messages.length === 1 ? 'message' : 'messages'}
            </span>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#E8E4DC]">
            {loading ? (
              <div className="py-12 flex justify-center">
                <div className="w-5 h-5 border-2 border-[#543c2f] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-14 px-6 text-center space-y-2">
                <MessageSquare className="w-7 h-7 text-[#D8D4CC] mx-auto" />
                <p className="text-xs text-[#6E6B65]">
                  No messages yet. Customer inquiries sent from the Contact Us page will appear here.
                </p>
              </div>
            ) : (
              filtered.map((msg) => (
                <button
                  key={msg.id}
                  onClick={() => setSelectedId(msg.id)}
                  className={`w-full text-left p-4 hover:bg-[#FAF7F2] transition-colors ${
                    selected?.id === msg.id
                      ? 'bg-[#F4EDE1] border-l-2 border-[#543c2f]'
                      : 'border-l-2 border-transparent'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span
                      className={`font-semibold text-xs ${
                        msg.status === 'New' ? 'text-[#543c2f]' : 'text-[#22201E]'
                      }`}
                    >
                      {msg.name}
                    </span>
                    <span className="text-[10px] text-[#6E6B65] flex-shrink-0">
                      {formatTime(msg.createdAt)}
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold mb-1 text-[#543c2f]">{msg.subject}</p>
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
        {selected ? (
          <div className="lg:col-span-3 bg-white rounded-2xl border border-[#E8E4DC] shadow-sm flex flex-col overflow-hidden">
            {/* Detail header */}
            <div className="px-6 py-5 border-b border-[#E8E4DC] flex items-start justify-between gap-4">
              <div>
                <h2 className="font-serif text-lg font-bold text-[#22201E] leading-snug">
                  {selected.subject}
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-[#6E6B65]">
                  <span>From:</span>
                  <span className="font-semibold text-[#22201E]">{selected.name}</span>
                  {selected.email && (
                    <>
                      <span>•</span>
                      <span className="text-[#543c2f]">{selected.email}</span>
                    </>
                  )}
                  {selected.phone && (
                    <>
                      <span>•</span>
                      <span>{selected.phone}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0 text-[11px] text-[#6E6B65]">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTime(selected.createdAt)}</span>
                <button
                  onClick={() => handleDelete(selected)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-[#6E6B65] hover:text-red-600 transition-colors ml-1"
                  title="Delete message"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Message body */}
            <div className="px-6 py-5 flex-1 space-y-5 overflow-y-auto">
              {/* Customer message bubble */}
              <div className="bg-[#FAF7F2] border border-[#E8E4DC] rounded-2xl px-5 py-4">
                <p className="text-sm text-[#22201E] leading-relaxed whitespace-pre-wrap">
                  {selected.fullMessage}
                </p>
              </div>

              {/* Status switcher */}
              <div>
                <p className="text-[11px] font-bold text-[#22201E] uppercase tracking-wider mb-2">
                  Status
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  {(['New', 'In Progress', 'Resolved'] as MessageStatus[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => changeStatus(selected.id, s)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                        selected.status === s
                          ? STATUS_STYLES[s] + ' shadow-sm'
                          : 'bg-[#FAF7F2] text-[#6E6B65] border-[#E8E4DC] hover:border-[#543c2f]/40'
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
                  className="w-full text-xs bg-[#FCFAF6] border border-[#E8E4DC] rounded-xl px-4 py-3 text-[#22201E] placeholder-[#C4C0B8] focus:outline-none focus:ring-2 focus:ring-[#543c2f]/30 focus:border-[#543c2f] transition-all resize-none"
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
              {selected.email && (
                <a
                  href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#543c2f] hover:bg-[#674937] text-white transition-all shadow-sm"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Reply via Email
                </a>
              )}

              {selected.phone && (
                <a
                  href={`https://wa.me/94${selected.phone.replace(/[^0-9]/g, '').slice(-9)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#25D366] text-white hover:bg-[#1DB954] transition-all shadow-sm"
                >
                  Open in WhatsApp
                </a>
              )}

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
        ) : (
          <div className="lg:col-span-3 bg-white rounded-2xl border border-[#E8E4DC] shadow-sm flex items-center justify-center p-12 text-center">
            <div className="space-y-2 max-w-xs">
              <MessageSquare className="w-8 h-8 text-[#D8D4CC] mx-auto" />
              <p className="font-serif text-base font-bold text-[#22201E]">No Message Selected</p>
              <p className="text-xs text-[#6E6B65]">
                Messages sent from the storefront Contact Us form will appear here for review.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
