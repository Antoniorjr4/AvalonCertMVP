// src/components/verify/QrScanner.tsx
import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Button } from '../ui/button';

interface QrScannerProps {
  onResult: (decodedText: string) => void;
}

export function QrScanner({ onResult }: QrScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear();
      }
    };
  }, []);

  const startScanner = () => {
    scannerRef.current = new Html5QrcodeScanner(
      "qr-reader",
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
      },
      false
    );

    scannerRef.current.render(
      (decodedText) => {
        if (scannerRef.current) {
          scannerRef.current.clear();
          setIsScanning(false);
        }
        onResult(decodedText);
      },
      (error) => {
        // Silently ignore errors
      }
    );

    setIsScanning(true);
  };

  const stopScanner = () => {
    if (scannerRef.current) {
      scannerRef.current.clear();
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-4">
      {!isScanning ? (
        <Button onClick={startScanner}>Iniciar Scanner</Button>
      ) : (
        <Button variant="outline" onClick={stopScanner}>
          Parar Scanner
        </Button>
      )}
      <div id="qr-reader" className="w-full max-w-sm mx-auto" />
    </div>
  );
}