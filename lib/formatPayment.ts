export type PaymentMethodCategory = 'qris' | 'va' | 'cash';

const PAID_STATUSES = new Set(['paid', 'settlement', 'capture', 'lunas']);

export function isPaidStatus(status?: string | null): boolean {
  if (!status) return false;
  return PAID_STATUSES.has(String(status).trim().toLowerCase());
}

export function normalizePaymentStatusLabel(status?: string | null): string {
  if (isPaidStatus(status)) return 'Lunas';
  return String(status || '').trim();
}

export function classifyPaymentMethod(raw?: string | null): PaymentMethodCategory {
  const pm = String(raw || '').trim().toLowerCase();
  if (!pm) return 'cash';

  if (pm.includes('qris') || pm.includes('gopay')) {
    return 'qris';
  }

  if (
    pm === 'va' ||
    pm === 'echannel' ||
    pm === 'bank_transfer' ||
    /\bva\b/.test(pm) ||
    pm.includes('va_') ||
    pm.includes('_va') ||
    pm.includes('virtual account') ||
    pm.includes('bank_transfer') ||
    pm.includes('bca_va') ||
    pm.includes('bri_va') ||
    pm.includes('bni_va') ||
    pm.includes('permata_va') ||
    pm.includes('permata') ||
    pm.includes('mandiri') ||
    pm.includes('bank') ||
    pm.includes('transfer')
  ) {
    return 'va';
  }

  return 'cash';
}

export function formatPaymentMethodLabel(
  raw?: string | null
): 'QRIS' | 'Virtual Account' | 'Bayar di Kasir' {
  const category = classifyPaymentMethod(raw);
  if (category === 'qris') return 'QRIS';
  if (category === 'va') return 'Virtual Account';
  return 'Bayar di Kasir';
}
