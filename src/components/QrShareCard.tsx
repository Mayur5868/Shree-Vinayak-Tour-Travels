import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, QrCode } from 'lucide-react';

interface QrShareCardProps {
  title?: string;
  subtitle?: string;
  targetUrl?: string;
}

export const QrShareCard: React.FC<QrShareCardProps> = ({
  title = 'Scan to Open Website on Mobile',
  subtitle = 'Point your phone camera at this QR code to test or share the site.',
  targetUrl,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const resolvedUrl =
    targetUrl ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://ais-pre-pq52nwlgc6ge52hlbzg7kh-805646075268.asia-northeast1.run.app');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(resolvedUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: '#0b1f3a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [resolvedUrl]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row items-center gap-5">
      <div className="w-32 h-32 shrink-0 border border-slate-200 rounded-lg p-1.5 bg-white flex items-center justify-center">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt="Website QR Code"
            className="w-full h-full object-contain"
          />
        ) : (
          <QrCode className="w-10 h-10 text-slate-400" />
        )}
      </div>
      <div className="space-y-2 text-center sm:text-left min-w-0 flex-1">
        <div className="text-sm font-bold text-[#0b1f3a]">{title}</div>
        <p className="text-xs text-slate-600">{subtitle}</p>
        <div className="text-[11px] font-mono text-slate-500 break-all">{resolvedUrl}</div>
        {qrDataUrl && (
          <a
            href={qrDataUrl}
            download="shree-vinayak-website-qr.png"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download QR PNG</span>
          </a>
        )}
      </div>
    </div>
  );
};
