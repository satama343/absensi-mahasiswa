export type QRPayload = {
  token: string;
  mataKuliah: string;
  pertemuan: number;
  createdAt: number;
};

const QR_PREFIX = 'ABSEN:';

export function buildQRPayload(payload: QRPayload): string {
  return `${QR_PREFIX}${JSON.stringify(payload)}`;
}

export function parseQRPayload(value: string): QRPayload | null {
  if (!value.startsWith(QR_PREFIX)) return null;

  try {
    const parsed = JSON.parse(value.slice(QR_PREFIX.length)) as Partial<QRPayload>;
    if (
      typeof parsed.token !== 'string' ||
      typeof parsed.mataKuliah !== 'string' ||
      typeof parsed.pertemuan !== 'number' ||
      typeof parsed.createdAt !== 'number'
    ) {
      return null;
    }

    return {
      token: parsed.token,
      mataKuliah: parsed.mataKuliah,
      pertemuan: parsed.pertemuan,
      createdAt: parsed.createdAt,
    };
  } catch {
    return null;
  }
}
