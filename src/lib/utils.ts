export const BUSINESS_PHONE = '+91 9099455155';
export const BUSINESS_WHATSAPP_DIGITS = '919099455155';
export const BUSINESS_EMAIL = 'Vinayaktour.75@gmail.com';

export function formatINR(amount: number | undefined | null): string {
  const val = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val);
}

export function generateReferenceId(prefix: string): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${datePart}-${randPart}`;
}

export function buildWhatsAppUrl(message: string, phoneDigits = BUSINESS_WHATSAPP_DIGITS): string {
  const cleaned = phoneDigits.replace(/[^0-9]/g, '') || BUSINESS_WHATSAPP_DIGITS;
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export function setPageSeo(title: string, description: string): void {
  if (typeof document === 'undefined') return;
  document.title = title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', description);
  }
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) {
    ogTitle.setAttribute('content', title);
  }
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) {
    ogDesc.setAttribute('content', description);
  }
}

export function formatDateReadable(dateStr?: string): string {
  if (!dateStr) return 'Flexible';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function downloadCsv(filename: string, rows: Record<string, unknown>[]): void {
  if (!rows.length) return;
  const headers = Array.from(
    rows.reduce((set, row) => {
      Object.keys(row).forEach((k) => set.add(k));
      return set;
    }, new Set<string>())
  );
  const escapeCsv = (val: unknown) => {
    let raw = String(val ?? '');
    if (/^[=@\t\r]/.test(raw) || (/^[+\-]/.test(raw) && !/^\+91[\s0-9-]+$/.test(raw) && !/^-?\d+(\.\d+)?$/.test(raw))) {
      raw = `'${raw}`;
    }
    const str = raw.replace(/"/g, '""');
    return `"${str}"`;
  };
  const csvContent = [
    headers.map(escapeCsv).join(','),
    ...rows.map((row) => headers.map((h) => escapeCsv(row[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
