import { BookItem } from '@/app/pustaka/components/types';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

/**
 * Normalisasi data buku dari API backend ke interface BookItem
 */
export const normalizeBookItem = (d: any): BookItem => {
  const rawStatus = (d.status || '').trim();
  const isAvailable =
    !rawStatus ||
    rawStatus.toUpperCase() === 'TERSEDIA' ||
    rawStatus.toLowerCase().includes('tersedia');
  const status = isAvailable ? 'TERSEDIA' : 'DIPINJAM';

  const efaksimiliUrl = d.efaksimili_url || d.efaksimiliUrl || d.digital_url || d.digitalUrl || '';

  return {
    id: d.id,
    code: d.code || `NSS-${String(d.id || Date.now()).padStart(3, '0')}`,
    title: d.title || '',
    category: d.category || 'Naskah Kuno',
    status,
    borrower: isAvailable ? '-' : (d.borrower && d.borrower !== '-' ? d.borrower : 'Anggota'),
    coverImage: d.cover_image || d.image || d.imageUrl || '',
    digital_url: efaksimiliUrl,
    efaksimili_url: efaksimiliUrl,
  };
};

/**
 * Mengambil daftar seluruh buku dari backend
 */
export async function getBooks(): Promise<BookItem[]> {
  const res = await fetch(`${BACKEND_URL}/api/books`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Gagal mengambil data buku: ${res.statusText}`);
  }
  const data = await res.json();
  if (!Array.isArray(data)) return [];
  return data.map(normalizeBookItem);
}

/**
 * Mengunggah file PDF E-Faksimili secara mandiri ke endpoint /api/books/upload-efaksimili
 */
export async function uploadEfaksimiliFile(
  file: File,
  bookIdOrCode?: string
): Promise<{ efaksimili_url: string; filename: string }> {
  const formData = new FormData();
  formData.append('file', file);
  if (bookIdOrCode) {
    formData.append('id', bookIdOrCode);
  }

  const res = await fetch(`${BACKEND_URL}/api/books/upload-efaksimili`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData?.message || 'Gagal mengunggah file PDF E-Faksimili ke server.');
  }

  const data = await res.json();
  return {
    efaksimili_url: data.efaksimili_url || data.digital_url,
    filename: data.file?.filename || file.name,
  };
}

export interface SaveBookPayload {
  code: string;
  title: string;
  category: string;
  status: string;
  borrower: string;
  coverImage?: string;
  efaksimili_url?: string;
  pdfFile?: File | null;
}

/**
 * Menyimpan data buku (Tambah atau Edit) dengan dukungan FormData untuk upload file PDF langsung
 */
export async function saveBook(payload: SaveBookPayload, isEditing: boolean): Promise<BookItem> {
  const isAvail =
    (payload.status || '').toUpperCase() === 'TERSEDIA' ||
    (payload.status || '').toLowerCase().includes('tersedia') ||
    !payload.status;
  const finalStatus = isAvail ? 'TERSEDIA' : 'DIPINJAM';
  const finalBorrower = isAvail ? '-' : (payload.borrower && payload.borrower !== '-' ? payload.borrower : 'Anggota Pustaka');

  // Gunakan FormData agar file PDF dan seluruh field dapat dikirim sekaligus dalam satu request multipart
  const formData = new FormData();
  formData.append('code', payload.code);
  formData.append('title', payload.title);
  formData.append('category', payload.category || 'Naskah Kuno');
  formData.append('status', finalStatus);
  formData.append('borrower', finalBorrower);
  formData.append('cover_image', payload.coverImage || '');
  formData.append('efaksimili_url', payload.efaksimili_url || '');
  formData.append('digital_url', payload.efaksimili_url || '');

  if (payload.pdfFile) {
    // Sesuai dengan field upload backend ('file' / 'efaksimili' / 'pdf')
    formData.append('file', payload.pdfFile);
  }

  const url = isEditing
    ? `${BACKEND_URL}/api/books/${encodeURIComponent(payload.code)}`
    : `${BACKEND_URL}/api/books`;

  const method = isEditing ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    body: formData,
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData?.message || `Gagal ${isEditing ? 'memperbarui' : 'menambahkan'} buku.`);
  }

  const result = await res.json();
  return normalizeBookItem(result.data || result);
}

/**
 * Menghapus buku berdasarkan code atau id
 */
export async function deleteBook(code: string): Promise<void> {
  const res = await fetch(`${BACKEND_URL}/api/books/${encodeURIComponent(code)}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData?.message || 'Gagal menghapus buku dari server.');
  }
}
