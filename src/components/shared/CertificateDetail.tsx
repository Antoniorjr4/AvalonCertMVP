// src/components/shared/CertificateDetail.tsx
import React, { useState } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Button } from "@/components/ui/button";
import { Check, Copy, Download, ExternalLink, AlertTriangle, Shield, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { QRCodeSection } from './QRCodeSection';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "../ui/badge"; // Caminho relativo para evitar problemas de importação

interface CertificateDetailProps {
  certificate: {
    numericId?: string;
    alphanumericId: string;
    certificateType: string;
    category: string;
    additionalData?: string;
    timestamp?: number;
    isValid?: boolean;
    issuer?: string;
    batchId?: number;
    transactionHash?: string;
  };
  onClose?: () => void;
  onVerify?: () => void;
  isVerifying?: boolean;
  downloadPdf?: () => void;
  onViewTemplate?: () => void;
}

export function CertificateDetail({ 
  certificate, 
  onClose, 
  downloadPdf,
  onViewTemplate
}: CertificateDetailProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  // const { toast } = useToast(); // Descomente se estiver disponível

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Function to parse and format additionalData for better display
  const parseAdditionalData = (data?: string) => {
    if (!data) return { rawData: '', parsedData: null };
    
    try {
      // Try to find a JSON object in the string
      const jsonRegex = /(\{.*\})/;
      const jsonMatch = data.match(jsonRegex);
      
      if (jsonMatch) {
        const jsonData = JSON.parse(jsonMatch[0]);
        
        // Extract the most relevant fields for display
        const relevantFields = {
          courseName: jsonData.courseName,
          institutionName: jsonData.institutionName,
          completionDate: jsonData.completionDate ? new Date(jsonData.completionDate).toLocaleDateString('pt-BR') : undefined,
          signature: jsonData.signature,
          additionalText: jsonData.additionalText,
          templateInfo: `${jsonData.suite || ''} ${jsonData.template || ''} (var. ${jsonData.variation || '1'})`
        };
        
        return { 
          rawData: data,
          parsedData: relevantFields
        };
      }
    } catch (e) {
      console.error("Error parsing additional data:", e);
    }
    
    // If no JSON or parsing error, return as is but truncated if too long
    return { 
      rawData: data,
      parsedData: null
    };
  };
  
  const { rawData, parsedData } = parseAdditionalData(certificate.additionalData);

  // Function to get human-readable completion date from timestamp
  const getFormattedDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return format(new Date(timestamp * 1000), 'dd/MM/yyyy HH:mm', { locale: ptBR });
  };

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>Detalhes do Certificado</CardTitle>
        {certificate.isValid !== undefined && (
          <Badge variant={certificate.isValid ? "success" : "destructive"}>
            {certificate.isValid ? 'Válido' : 'Inválido'}
          </Badge>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {/* QR Code Section */}
        {certificate.numericId && (
          <div className="flex justify-center">
            <QRCodeSection
              numericId={certificate.numericId}
              certificateType={certificate.certificateType}
              timestamp={certificate.timestamp || 0}
            />
          </div>
        )}

        {/* Basic Certificate Information */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm text-gray-500">ID Numérico</Label>
            <div className="flex items-center mt-1">
              <p className="text-sm font-mono">{certificate.numericId || 'N/A'}</p>
              {certificate.numericId && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(certificate.numericId!)}
                  className="h-6 w-6 p-0 ml-2"
                >
                  {copiedId === certificate.numericId ? 
                    <Check className="h-3 w-3 text-green-500" /> : 
                    <Copy className="h-3 w-3" />
                  }
                </Button>
              )}
            </div>
          </div>
          
          <div>
            <Label className="text-sm text-gray-500">ID Alfanumérico</Label>
            <p className="text-sm mt-1">{certificate.alphanumericId}</p>
          </div>
          
          <div>
            <Label className="text-sm text-gray-500">Tipo</Label>
            <p className="text-sm mt-1">{certificate.certificateType}</p>
          </div>
          
          <div>
            <Label className="text-sm text-gray-500">Nome/Categoria</Label>
            <p className="text-sm mt-1">{certificate.category}</p>
          </div>
          
          <div>
            <Label className="text-sm text-gray-500">Data de Emissão</Label>
            <p className="text-sm mt-1">{getFormattedDate(certificate.timestamp)}</p>
          </div>
          
          <div>
            <Label className="text-sm text-gray-500">Lote</Label>
            <p className="text-sm mt-1">{certificate.batchId || 'N/A'}</p>
          </div>
          
          {certificate.issuer && (
            <div>
              <Label className="text-sm text-gray-500">Emissor</Label>
              <p className="text-sm font-mono mt-1">
                {`${certificate.issuer.slice(0, 6)}...${certificate.issuer.slice(-4)}`}
              </p>
            </div>
          )}
        </div>

        {/* Structured Additional Data Section */}
        {parsedData ? (
          <div className="space-y-3 border rounded-md p-3 bg-gray-50">
            <Label className="text-sm text-gray-500">Dados Adicionais</Label>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {parsedData.courseName && (
                <div>
                  <span className="font-medium">Curso/Certificação:</span> {parsedData.courseName}
                </div>
              )}
              {parsedData.institutionName && (
                <div>
                  <span className="font-medium">Instituição:</span> {parsedData.institutionName}
                </div>
              )}
              {parsedData.completionDate && (
                <div>
                  <span className="font-medium">Data de Conclusão:</span> {parsedData.completionDate}
                </div>
              )}
              {parsedData.signature && (
                <div>
                  <span className="font-medium">Assinatura:</span> {parsedData.signature}
                </div>
              )}
              {parsedData.templateInfo && (
                <div>
                  <span className="font-medium">Modelo:</span> {parsedData.templateInfo}
                </div>
              )}
              {parsedData.additionalText && (
                <div className="col-span-2">
                  <span className="font-medium">Texto Adicional:</span> {parsedData.additionalText}
                </div>
              )}
            </div>
            
            {/* Dropdown to view raw data if needed */}
            <details className="text-xs">
              <summary className="cursor-pointer text-gray-500 hover:text-gray-700">Ver dados completos</summary>
              <pre className="mt-2 p-2 bg-gray-100 rounded border text-xs overflow-x-auto whitespace-pre-wrap max-h-24">
                {rawData}
              </pre>
            </details>
          </div>
        ) : certificate.additionalData ? (
          <div>
            <Label className="text-sm text-gray-500">Dados Extras</Label>
            <p className="text-sm mt-1 break-words">{certificate.additionalData}</p>
          </div>
        ) : null}

        {/* Transaction Hash */}
        {certificate.transactionHash && (
          <div>
            <Label className="text-sm text-gray-500">Hash da Transação</Label>
            <div className="flex items-center mt-1">
              <p className="text-sm font-mono text-ellipsis overflow-hidden">
                {certificate.transactionHash}
              </p>
              <div className="flex-shrink-0 ml-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(certificate.transactionHash!)}
                  className="h-6 w-6 p-0"
                >
                  {copiedId === certificate.transactionHash ? 
                    <Check className="h-3 w-3 text-green-500" /> : 
                    <Copy className="h-3 w-3" />
                  }
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open(`https://polygonscan.com/tx/${certificate.transactionHash}`, '_blank')}
                  className="h-6 w-6 p-0"
                >
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {/* Action Buttons */}
<div className="flex flex-wrap justify-center gap-3 pt-2">
  {downloadPdf && (
    <Button 
      variant="outline" 
      onClick={downloadPdf}
      className="flex items-center gap-2"
    >
      <Download className="h-4 w-4" />
      Download PDF
    </Button>
  )}
  
  {onViewTemplate && (
    <Button 
      variant="outline" 
      onClick={onViewTemplate}
      className="flex items-center gap-2"
    >
      <AlertTriangle className="h-4 w-4" />
      Visualizar Template
    </Button>
  )}
  
  {onClose && (
    <Button 
      variant="ghost" 
      onClick={onClose}
    >
      Fechar
    </Button>
  )}
</div>
      </CardContent>
    </Card>
  );
}