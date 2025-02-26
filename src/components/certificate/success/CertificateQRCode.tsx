import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Card } from "@/components/ui/card";

interface CertificateQRCodeProps {
  numericId: string;
  certificateType: string;
  timestamp: number;
  size?: number;
}

export function CertificateQRCode({
  numericId,
  certificateType,
  timestamp,
  size = 200
}: CertificateQRCodeProps) {
  const qrData = JSON.stringify({
    numericId,
    type: certificateType,
    timestamp
  });

  return (
    <Card className="p-4 bg-white inline-block">
      <QRCodeSVG
        value={qrData}
        size={size}
        level="H"
        includeMargin
        className="mx-auto"
      />
      <p className="mt-2 text-center text-xs font-mono text-gray-500 break-all">
        {numericId}
      </p>
    </Card>
  );
}