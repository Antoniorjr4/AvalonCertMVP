import React, { useRef, useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Download, Copy, Check } from 'lucide-react';
import html2canvas from 'html2canvas';
import QRCode from 'qrcode';

interface QRCodeSectionProps {
  numericId: string;
  certificateType: string;
  timestamp: number;
  size?: number;
}

export function QRCodeSection({ 
  numericId,
  certificateType,
  timestamp 
}: QRCodeSectionProps) {
  const qrSectionRef = useRef<HTMLDivElement>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    const generateQR = async () => {
      const qrData = JSON.stringify({
        numericId,
        type: certificateType,
        timestamp
      });
      
      try {
        const url = await QRCode.toDataURL(qrData, {
          errorCorrectionLevel: 'H',
          margin: 1,
          width: 200,
          color: {
            dark: '#000000',
            light: '#ffffff'
          }
        });
        setQrCodeUrl(url);
      } catch (error) {
        console.error('Error generating QR code:', error);
      }
    };

    generateQR();
  }, [numericId, certificateType, timestamp]);

  const captureAndDownload = async () => {
    if (!qrSectionRef.current) return;

    try {
      const canvas = await html2canvas(qrSectionRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
        width: qrSectionRef.current.offsetWidth,
        height: qrSectionRef.current.offsetHeight,
        windowWidth: qrSectionRef.current.offsetWidth,
        windowHeight: qrSectionRef.current.offsetHeight
      });
      
      const link = document.createElement('a');
      link.download = `qrcode-${numericId}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Error exporting QR Code:', error);
    }
  };

  const copyToClipboard = async () => {
    if (!qrSectionRef.current) return;

    try {
      const canvas = await html2canvas(qrSectionRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
        width: qrSectionRef.current.offsetWidth,
        height: qrSectionRef.current.offsetHeight,
        windowWidth: qrSectionRef.current.offsetWidth,
        windowHeight: qrSectionRef.current.offsetHeight
      });
      
      canvas.toBlob(async (blob) => {
        if (blob) {
          try {
            await navigator.clipboard.write([
              new ClipboardItem({
                'image/png': blob
              })
            ]);
            
            // Feedback de cópia
            setIsCopied(true);
            
            // Reverter o estado após 2 segundos
            setTimeout(() => {
              setIsCopied(false);
            }, 2000);

            console.log('QR Code copiado!');
          } catch (err) {
            console.error('Erro ao copiar para área de transferência:', err);
          }
        }
      }, 'image/png');
    } catch (error) {
      console.error('Erro ao copiar QR Code:', error);
    }
  };

  return (
    <div className="space-y-4">
      {/* QR Code Container com padding mínimo */}
      <div
        ref={qrSectionRef}
        className="inline-block bg-white p-4 rounded-lg"
        style={{ maxWidth: 'fit-content' }}
      >
        <div className="flex flex-col items-center gap-2">
          {qrCodeUrl && (
            <img
              src={qrCodeUrl}
              alt="QR Code"
              className="w-[200px] h-[200px]"
            />
          )}
          <p className="text-sm text-gray-600 font-mono">{numericId}</p>
        </div>
      </div>
      
      <div className="flex justify-center space-x-2">
        <Button
          variant={isCopied ? "default" : "outline"}
          size="sm"
          onClick={copyToClipboard}
          className="flex items-center"
        >
          {isCopied ? (
            <>
              <Check className="h-4 w-4 mr-2" />
              Copiado!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 mr-2" />
              Copiar QR Code
            </>
          )}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={captureAndDownload}
          className="flex items-center"
        >
          <Download className="h-4 w-4 mr-2" />
          Baixar QR Code
        </Button>
      </div>
    </div>
  );
}