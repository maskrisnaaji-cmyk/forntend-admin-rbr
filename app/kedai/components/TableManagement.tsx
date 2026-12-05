"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, RefreshCw, Trash2, Table2 } from 'lucide-react';
import { AdminModal } from '@/components/ui/AdminModal';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';
type KedaiTable = {
  id: number;
  table_number: string;
  capacity: number;
  status: 'kosong' | 'terisi' | 'AVAILABLE' | 'OCCUPIED';
  occupied_by_email?: string | null;
  occupied_by_name?: string | null;
  occupied_since?: string | null;
};

interface TableManagementProps {
  tables: KedaiTable[];
  loading: boolean;
  onRefreshTables: () => Promise<void> | void;
}

export const TableManagement: React.FC<TableManagementProps> = ({ tables, loading, onRefreshTables }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<KedaiTable | null>(null);
  const [form, setForm] = useState({ table_number: '', capacity: 2 });

  const fetchTables = useCallback(async () => {
    await onRefreshTables();
  }, [onRefreshTables]);

  const saveTable = async (event: React.FormEvent) => {
    event.preventDefault();
    const response = await fetch(`${BACKEND_URL}/api/kedai/tables${editing ? `/${editing.id}` : ''}`, {
      method: editing ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (!response.ok) { const json = await response.json().catch(() => ({})); alert(json.message || 'Gagal menyimpan meja.'); return; }
    setModalOpen(false); setEditing(null); fetchTables();
  };

  const toggleStatus = async (table: KedaiTable) => {
    const isAvailable = table.status === 'kosong' || table.status === 'AVAILABLE';
    if (!isAvailable) {
      await fetch(`${BACKEND_URL}/api/kedai/tables/release`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table_number: table.table_number }),
      });
    } else {
      await fetch(`${BACKEND_URL}/api/kedai/tables/${table.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'terisi' }),
      });
    }
    fetchTables();
  };

  const deleteTable = async (table: KedaiTable) => {
    if (!window.confirm(`Hapus ${table.table_number}?`)) return;
    await fetch(`${BACKEND_URL}/api/kedai/tables/${table.id}`, { method: 'DELETE' });
    fetchTables();
  };

  const openForm = (table?: KedaiTable) => {
    setEditing(table || null); setForm(table ? { table_number: table.table_number, capacity: table.capacity } : { table_number: '', capacity: 2 }); setModalOpen(true);
  };

  return <section className="space-y-5 animate-in fade-in duration-200">
    <div className="flex items-center justify-end gap-2">
      <button type="button" onClick={fetchTables} className="flex items-center gap-1.5 rounded-xl border border-brand-cream-accent bg-white px-3 py-2 text-xs font-semibold text-brand-muted hover:bg-brand-cream-card"><RefreshCw size={14} /> Refresh</button>
      <button type="button" onClick={() => openForm()} className="flex items-center gap-2 rounded-xl bg-brand-maroon px-4 py-2.5 text-xs font-bold text-white"><Plus size={16} /> Tambah Meja</button>
    </div>
    {loading ? <div className="h-32 rounded-2xl bg-brand-cream-card animate-pulse" /> : <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {tables.map((table) => { const available = table.status === 'kosong' || table.status === 'AVAILABLE'; return <article key={table.id} className="rounded-2xl border border-brand-cream-accent bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cream-card text-brand-maroon"><Table2 size={21} /></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${available ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{available ? 'Kosong' : 'Terisi'}</span></div>
        <h3 className="mt-4 text-base font-bold text-brand-text">{table.table_number}</h3>
        <p className="text-xs text-brand-muted truncate">
          {!available && (table.occupied_by_name || table.occupied_by_email)
            ? (table.occupied_by_name || table.occupied_by_email)
            : `Kapasitas ${table.capacity} orang`}
        </p>
        <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => toggleStatus(table)} className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold ${available ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>{available ? 'Tandai Terisi' : 'Kosongkan Meja'}</button><button type="button" aria-label="Edit meja" onClick={() => openForm(table)} className="rounded-lg border border-stone-200 p-1.5 text-stone-500 hover:text-brand-maroon"><Edit3 size={14} /></button><button type="button" aria-label="Hapus meja" onClick={() => deleteTable(table)} className="rounded-lg border border-stone-200 p-1.5 text-rose-500"><Trash2 size={14} /></button></div>
      </article>; })}
    </div>}
    <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Meja Kedai' : 'Tambah Meja Baru'} subtitle="Atur nomor dan kapasitas meja kedai" size="md" footer={<div className="flex justify-end gap-2.5"><button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-stone-200 px-4 py-2 text-sm text-stone-600">Batal</button><button type="submit" form="table-form" className="rounded-xl bg-brand-maroon px-5 py-2 text-sm font-semibold text-white">Simpan Meja</button></div>}>
      <form id="table-form" onSubmit={saveTable} className="space-y-3.5 text-xs"><label className="block font-semibold text-brand-text">Nomor Meja<input required value={form.table_number} onChange={(e) => setForm({ ...form, table_number: e.target.value })} placeholder="Contoh: Meja 09" className="mt-1 w-full rounded-xl border border-brand-cream-accent p-2.5 font-normal" /></label><label className="block font-semibold text-brand-text">Kapasitas<input required min={1} type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-brand-cream-accent p-2.5 font-normal" /></label></form>
    </AdminModal>
  </section>;
};
