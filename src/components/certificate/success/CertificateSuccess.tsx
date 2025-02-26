import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Share2, Copy } from 'lucide-react';
import { CertificateQRCode } from './CertificateQRCode';

interface CertificateData {
  numericId: string;
  alphanumericId: string;
  certificateType: string;
  category: string;
  timestamp: number;
  issuer: string;
}

interface CertificateSuccessProps {
  certificate: CertificateData;
  onDownload?: () => void;
  onShare?: () => void;
}

export function CertificateSuccess({ 
  certificate,
  onDownload,
  onShare 
}: CertificateSuccessProps) {
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(certificate.numericId);
      // Aqui podemos integrar com o sistema de toast existente
    } catch (err) {
      console.error('Erro ao copiar:', err);
    }
  };

  return (
    <Card className="w-full max-w-xl mx-auto">
      <CardHeader>
        <CardTitle className="text-center text-green-600">
          Certificado Emitido com Sucesso!
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* QR Code */}
        <div className="flex justify-center">
          <CertificateQRCode
            numericId={certificate.numericId}
            certificateType={certificate.certificateType}
            timestamp={certificate.timestamp}
          />
        </div>

        {/* Informações do Certificado */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="font-medium">ID Numérico</p>
            <div className="flex items-center gap-2">
              <p className="text-gray-600 font-mono">{certificate.numericId}</p>
              <button 
                onClick={copyToClipboard}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <Copy className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          </div>
          <div>
            <p className="font-medium">ID Alfanumérico</p>
            <p className="text-gray-600">{certificate.alphanumericId}</p>
          </div>
          <div>
            <p className="font-medium">Tipo</p>
            <p className="text-gray-600">{certificate.certificateType}</p>
          </div>
          <div>
            <p className="font-medium">Nome/Categoria</p>
            <p className="text-gray-600">{certificate.category}</p>
          </div>
          <div>
            <p className="font-medium">Data de Emissão</p>
            <p className="text-gray-600">
              {new Date(certificate.timestamp * 1000).toLocaleDateString()}
            </p>
          </div>
          <div>
            <p className="font-medium">Emissor</p>
            <p className="text-gray-600 font-mono">
              {certificate.issuer.slice(0, 6)}...{certificate.issuer.slice(-4)}
            </p>
          </div>
        </div>

        {/* Ações */}
        <div className="flex justify-center space-x-4 pt-4">
          <Button onClick={onDownload} className="flex items-center">
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
          <Button onClick={onShare} variant="outline" className="flex items-center">
            <Share2 className="w-4 h-4 mr-2" />
            Compartilhar
          </Button>
        </div>

        {/* Instruções */}
        <div className="text-center text-sm text-gray-500 mt-4">
          <p>Para verificar este certificado posteriormente, utilize o QR Code ou o ID numérico.</p>
        </div>
      </CardContent>
    </Card>
  );
}
