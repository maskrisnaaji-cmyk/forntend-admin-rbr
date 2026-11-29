"use client";

import React from 'react';
import { BookOpen, ImageUp, FileText, ExternalLink, X } from 'lucide-react';
import { AdminModal } from '@/components/ui/AdminModal';
import { BookItem } from './types';

interface BookModalProps {
  isOpen: boolean;
  isEditing: boolean;
  currentBook: Partial<BookItem>;
  coverPreview: string;
  selectedPdfFile?: File | null;
  isUploading?: boolean;
  onClose: () => void;
  onChange: (updated: Partial<BookItem>) => void;
  onCoverChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPdfChange: (file: File | null) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const BookModal: React.FC<BookModalProps> = ({
  isOpen,
  isEditing,
  currentBook,
  coverPreview,
  selectedPdfFile = null,
  isUploading = false,
  onClose,
  onChange,
  onCoverChange,
  onPdfChange,
  onSubmit,
}) => {
  if (!isOpen) return null;

  const currentPdfUrl = currentBook.efaksimili_url || currentBook.digital_url || '';

  return (
    <AdminModal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <span className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-maroon/10 text-brand-maroon shrink-0">
            <BookOpen size={15} />
          </span>
          <span>{isEditing ? `Edit Pustaka ${currentBook.code}` : 'Tambah Judul Pustaka'}</span>
        </span>
      }
      subtitle={isEditing ? 'Perbarui data naskah, kategori, peminjam, atau tautan digital' : 'Tambahkan naskah kuno atau koleksi pustaka baru ke katalog'}
      size="lg"
      footer={
        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            form="book-form"
            disabled={isUploading}
            className="rounded-xl bg-[#5C1D24] px-5 py-2 text-sm font-semibold text-white hover:bg-[#4A161C] transition-colors cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
          >
            {isUploading ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>Mengunggah Sampul...</span>
              </>
            ) : (
              <span>{isEditing ? 'Simpan Perubahan' : 'Simpan Pustaka'}</span>
            )}
          </button>
        </div>
      }
    >
      <form id="book-form" onSubmit={onSubmit} className="space-y-3.5 text-xs">
        {/* Kode & Kategori */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block font-semibold text-brand-text">
              Kode Buku <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={currentBook.code || ''}
              onChange={(e) => onChange({ code: e.target.value })}
              className="w-full rounded-xl border border-brand-cream-accent p-2.5 text-xs focus:border-brand-maroon focus:outline-none"
              placeholder="Contoh: NSS-020"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-brand-text">Kategori</label>
            <select
              value={currentBook.category || 'Naskah Kuno'}
              onChange={(e) => onChange({ category: e.target.value })}
              className="w-full rounded-xl border border-brand-cream-accent p-2.5 text-xs focus:border-brand-maroon focus:outline-none bg-white"
            >
              <option value="Naskah Kuno">Naskah Kuno</option>
              <option value="Sejarah">Sejarah</option>
              <option value="Seni & Budaya">Seni &amp; Budaya</option>
              <option value="Linguistik">Linguistik</option>
            </select>
          </div>
        </div>

        {/* Judul Pustaka */}
        <div>
          <label className="mb-1 block font-semibold text-brand-text">
            Judul Pustaka <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={currentBook.title || ''}
            onChange={(e) => onChange({ title: e.target.value })}
            className="w-full rounded-xl border border-brand-cream-accent p-2.5 text-xs focus:border-brand-maroon focus:outline-none"
            placeholder="Contoh: Serat Centhini Jilid 1"
          />
        </div>

        {/* Status & Peminjam */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block font-semibold text-brand-text">Status Peminjaman</label>
            <select
              value={currentBook.status?.toUpperCase() === 'DIPINJAM' ? 'DIPINJAM' : 'TERSEDIA'}
              onChange={(e) => {
                const nextVal = e.target.value;
                onChange({
                  status: nextVal,
                  borrower: nextVal === 'TERSEDIA' ? '-' : (currentBook.borrower === '-' ? '' : currentBook.borrower),
                });
              }}
              className="w-full rounded-xl border border-brand-cream-accent p-2.5 text-xs focus:border-brand-maroon focus:outline-none bg-white font-medium"
            >
              <option value="TERSEDIA">TERSEDIA</option>
              <option value="DIPINJAM">DIPINJAM</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-brand-text">Nama Peminjam</label>
            <input
              type="text"
              disabled={currentBook.status?.toUpperCase() !== 'DIPINJAM'}
              value={currentBook.status?.toUpperCase() !== 'DIPINJAM' ? '-' : (currentBook.borrower || '')}
              onChange={(e) => onChange({ borrower: e.target.value })}
              className="w-full rounded-xl border border-brand-cream-accent p-2.5 text-xs focus:border-brand-maroon focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 font-medium"
              placeholder={currentBook.status?.toUpperCase() === 'DIPINJAM' ? "Nama peminjam saat ini" : "-"}
            />
          </div>
        </div>

        {/* Dokumen PDF E-Faksimili */}
        <div className="rounded-xl border border-brand-cream-accent bg-brand-cream-card/40 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="font-semibold text-brand-text flex items-center gap-1.5">
              <FileText size={14} className="text-brand-maroon" />
              <span>Dokumen PDF E-Faksimili</span>
            </label>
            {Boolean(currentPdfUrl) && (
              <a
                href={currentPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-maroon hover:underline"
                title="Buka pratinjau dokumen PDF di tab baru"
              >
                <ExternalLink size={12} />
                <span>Pratinjau PDF</span>
              </a>
            )}
          </div>

          {/* Input File PDF */}
          <div>
            <label
              htmlFor="efaksimili-pdf-upload"
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl border border-dashed px-3 py-2.5 transition-colors ${
                selectedPdfFile
                  ? 'border-emerald-500 bg-emerald-50/50 text-emerald-950'
                  : 'border-brand-cream-accent bg-white hover:border-brand-maroon hover:bg-rose-50/20'
              }`}
            >
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    selectedPdfFile ? 'bg-emerald-100 text-emerald-700' : 'bg-brand-maroon/10 text-brand-maroon'
                  }`}
                >
                  <FileText size={16} />
                </div>
                <div className="truncate text-left">
                  {selectedPdfFile ? (
                    <div>
                      <p className="truncate text-xs font-bold text-emerald-900">
                        {selectedPdfFile.name}
                      </p>
                      <p className="text-[10px] text-emerald-700 font-medium">
                        {(selectedPdfFile.size / (1024 * 1024)).toFixed(2)} MB • File PDF terpilih
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs font-semibold text-brand-text">
                        Unggah File PDF E-Faksimili
                      </p>
                      <p className="text-[10px] text-brand-muted">Maksimal 10 MB (format application/pdf)</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                {selectedPdfFile ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onPdfChange(null);
                    }}
                    className="p-1 rounded-md text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Hapus pilihan file PDF"
                  >
                    <X size={15} />
                  </button>
                ) : (
                  <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-[10px] font-semibold text-stone-600 hover:bg-stone-200">
                    Pilih File PDF
                  </span>
                )}
              </div>
              <input
                id="efaksimili-pdf-upload"
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  if (file) {
                    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
                    if (!isPdf) {
                      alert('Hanya file dokumen format PDF yang diperbolehkan.');
                      e.target.value = '';
                      return;
                    }
                    if (file.size > 10 * 1024 * 1024) {
                      alert('Ukuran file PDF maksimal 10 MB.');
                      e.target.value = '';
                      return;
                    }
                  }
                  onPdfChange(file);
                }}
              />
            </label>
          </div>

          {/* Atau Masukkan Tautan URL Manual */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-medium text-brand-muted">
                Atau tautan URL E-Faksimili (opsional):
              </span>
            </div>
            <input
              type="url"
              value={currentPdfUrl}
              onChange={(e) => onChange({ efaksimili_url: e.target.value, digital_url: e.target.value })}
              className="w-full rounded-xl border border-brand-cream-accent bg-white p-2.5 text-xs focus:border-brand-maroon focus:outline-none"
              placeholder="Contoh: https://example.com/dokumen-faksimili.pdf"
            />
          </div>
        </div>

        {/* Upload Sampul Buku */}
        <div>
          <label className="mb-1.5 block font-semibold text-brand-text">
            Sampul / Foto Buku
          </label>
          <label
            htmlFor="cover-upload"
            className={`flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed transition-colors overflow-hidden ${
              coverPreview
                ? 'border-brand-maroon bg-rose-50/30'
                : 'border-brand-cream-accent bg-[#FAF6F0] hover:border-brand-maroon hover:bg-rose-50/20'
            }`}
          >
            {coverPreview ? (
              <div className="relative w-full flex justify-center py-3">
                <img
                  src={coverPreview.startsWith('assets/images/') ? `/${coverPreview.replace('assets/images/', '')}` : coverPreview}
                  alt="Preview sampul buku"
                  className="h-36 w-24 object-cover rounded-lg shadow-md"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity rounded-xl">
                  <span className="text-white text-[10px] font-bold flex items-center gap-1">
                    <ImageUp size={14} /> Ganti Sampul
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1.5 py-5 px-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-maroon/10 text-brand-maroon">
                  <ImageUp size={20} />
                </div>
                <span className="text-[11px] font-semibold text-brand-text">
                  Klik untuk upload sampul buku
                </span>
                <span className="text-[10px] text-brand-muted">PNG, JPG, JPEG hingga 5MB</span>
              </div>
            )}
            <input
              id="cover-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onCoverChange}
            />
          </label>
        </div>
      </form>
    </AdminModal>
  );
};

export default BookModal;
