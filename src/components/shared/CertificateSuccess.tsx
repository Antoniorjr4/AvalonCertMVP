// src/components/shared/CertificateSuccess.tsx
import { Certificate } from "@/types/certificate";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Share2, Copy } from 'lucide-react';
import { CertificateService } from "@/lib/services/certificate-service";
import { QRCodeSection } from './QRCodeSection';

interface CertificateSuccessProps {
    certificate: Certificate;
    transactionHash?: string;
}
  
export function CertificateSuccess({ 
    certificate,
    transactionHash 
}: CertificateSuccessProps) {
    const copyToClipboard = async () => {
      try {
        if (certificate.numericId) {
          await navigator.clipboard.writeText(certificate.numericId);
        }
      } catch (err) {
        console.error('Erro ao copiar:', err);
      }
    };
  
    const handleDownload = async () => {
      try {
        await CertificateService.generatePDF(certificate, transactionHash);
      } catch (error) {
        console.error('Erro ao gerar PDF:', error);
      }
    };
  
    const handleShare = async () => {
      try {
        await CertificateService.share(certificate);
      } catch (error) {
        console.error('Erro ao compartilhar:', error);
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
          <QRCodeSection 
            numericId={certificate.numericId || ''} 
            certificateType={certificate.certificateType} 
            timestamp={certificate.timestamp || 0} 
          />
  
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
            {certificate.additionalData && (
              <div className="col-span-2">
                <p className="font-medium">Dados Extras</p>
                <p className="text-gray-600">{certificate.additionalData}</p>
              </div>
            )}
            {certificate.timestamp && (
              <div>
                <p className="font-medium">Data de Emissão</p>
                <p className="text-gray-600">
                  {new Date(certificate.timestamp * 1000).toLocaleDateString('pt-BR')}
                </p>
              </div>
            )}
            {certificate.issuer && (
              <div>
                <p className="font-medium">Emissor</p>
                <p className="text-gray-600 font-mono">
                  {certificate.issuer.slice(0, 6)}...{certificate.issuer.slice(-4)}
                </p>
              </div>
            )}
          </div>
  
          {transactionHash && (
            <div className="text-sm">
              <p className="font-medium">Hash da Transação</p>
              <p className="text-gray-600 font-mono break-all">{transactionHash}</p>
            </div>
          )}
  
          <div className="flex justify-center space-x-4 pt-4">
            <Button onClick={handleDownload} className="flex items-center">
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
            <Button onClick={handleShare} variant="outline" className="flex items-center">
              <Share2 className="w-4 h-4 mr-2" />
              Compartilhar
            </Button>
          </div>
  
          <div className="text-center text-sm text-gray-500 mt-4">
            <p>Para verificar este certificado posteriormente, utilize o QR Code ou o ID numérico.</p>
          </div>
        </CardContent>
      </Card>
    );
}