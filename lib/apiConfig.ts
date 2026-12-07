const rawApiBaseUrl =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  'http://localhost:5000';

/**
 * Base URL API backend (tanpa trailing slash).
 * Memakai NEXT_PUBLIC_API_URL saat deploy (Vercel) dan fallback ke http://localhost:5000 secara lokal.
 */
export const API_BASE_URL = rawApiBaseUrl.replace(/\/+$/, '');

/**
 * Helper pembentuk URL gambar/PDF (foto menu, poster agenda, sampul buku, E-Faksimili).
 * - URL lengkap (http://, https://, blob:, data:) dikembalikan apa adanya.
 * - Path relatif (/uploads/...) digabungkan dengan API_BASE_URL.
 * - Path aset legacy (assets/images/...) dinormalisasi ke root public (/<file>).
 */
export function resolveMediaUrl(url?: string | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }

  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('uploads/')) {
    const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    return `${API_BASE_URL}${normalizedPath}`;
  }

  if (trimmed.startsWith('assets/images/')) {
    return `/${trimmed.replace('assets/images/', '')}`;
  }

  return trimmed;
}
