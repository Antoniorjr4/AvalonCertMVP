// src/components/shared/CertificatePdfGenerator.tsx
import React, { useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import type { Certificate } from '@/types/certificate';

interface CertificatePdfGeneratorProps {
  certificate: Certificate;
  transactionHash?: string;
  buttonText?: string;
  variant?: "default" | "outline" | "ghost";
  showIcon?: boolean;
}

export const CertificatePdfGenerator: React.FC<CertificatePdfGeneratorProps> = ({
  certificate,
  transactionHash,
  buttonText = "Download PDF",
  variant = "default",
  showIcon = true
}) => {
  // Function to parse and extract useful information from additionalData
  const parseAdditionalData = (additionalData?: string) => {
    if (!additionalData) return null;
    
    try {
      // Try to find a JSON object in the string
      const jsonRegex = /(\{.*\})/;
      const jsonMatch = additionalData.match(jsonRegex);
      
      if (jsonMatch) {
        const jsonData = JSON.parse(jsonMatch[0]);
        
        return {
          courseName: jsonData.courseName,
          institutionName: jsonData.institutionName,
          signature: jsonData.signature,
          completionDate: jsonData.completionDate,
          additionalText: jsonData.additionalText,
          templateType: jsonData.template,
          variation: jsonData.variation
        };
      }
    } catch (e) {
      console.error("Error parsing additional data:", e);
    }
    
    return null;
  };

  const formatTimestamp = (timestamp?: number) => {
    if (!timestamp) return '';
    const date = new Date(timestamp * 1000);
    return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const handleDownload = async () => {
    try {
      // Extract data
      const parsedData = parseAdditionalData(certificate.additionalData);
      
      // Create PDF
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      // Page setup
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      
      // Title
      doc.setFont("helvetica", "bold");
      doc.setFontSize(24);
      doc.setTextColor(0, 0, 0);
      doc.text('Certificado Digital', pageWidth / 2, 30, { align: 'center' });
      
      // Generate QR Code
      const qrData = JSON.stringify({
        numericId: certificate.numericId,
        type: certificate.certificateType,
        timestamp: certificate.timestamp
      });
      
      const qrCodeImage = await QRCode.toDataURL(qrData, {
        errorCorrectionLevel: 'H',
        margin: 1,
        width: 200
      });
      
      // Add QR code
      const qrSize = 50;
      doc.addImage(qrCodeImage, 'PNG', (pageWidth - qrSize) / 2, 40, qrSize, qrSize);
      doc.setFontSize(10);
      doc.text(certificate.numericId || '', pageWidth / 2, 95, { align: 'center' });
      
      // Add certificate data
      let currentY = 110;
      const lineHeight = 10;
      
      // Helper function for adding field-value pairs
      const addField = (label: string, value: string | undefined | null) => {
        if (!value) return;
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text(`${label}:`, margin, currentY);
        
        doc.setFont("helvetica", "normal");
        
        // Calculate available width for the value
        const labelWidth = 45;
        const valueX = margin + labelWidth;
        const availableWidth = pageWidth - valueX - margin;
        
        // Handle text wrapping
        const splitValue = doc.splitTextToSize(value, availableWidth);
        splitValue.forEach((line: string, index: number) => {
          if (index === 0) {
            doc.text(line, valueX, currentY);
          } else {
            currentY += lineHeight;
            doc.text(line, valueX, currentY);
          }
        });
        
        currentY += lineHeight + 2; // Add extra space between fields
      };
      
      // Certificate data - in a cleaner format
      addField('ID Numérico', certificate.numericId);
      addField('ID Alfanumérico', certificate.alphanumericId);
      addField('Tipo', certificate.certificateType);
      addField('Nome/Categoria', certificate.category);
      
      // Add formatted parsed data if available
      if (parsedData) {
        if (parsedData.courseName && parsedData.courseName !== certificate.certificateType) {
          addField('Curso/Certificação', parsedData.courseName);
        }
        
        if (parsedData.institutionName) {
          addField('Instituição', parsedData.institutionName);
        }
        
        if (parsedData.additionalText) {
          addField('Texto Adicional', parsedData.additionalText);
        }
        
        // Format completion date if available
        if (parsedData.completionDate) {
          try {
            const date = new Date(parsedData.completionDate);
            const formattedDate = `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
            addField('Data de Conclusão', formattedDate);
          } catch (e) {
            addField('Data de Conclusão', parsedData.completionDate);
          }
        }
      } 
      // If no parsed data, add the raw additionalData if it exists
      else if (certificate.additionalData) {
        // Limit to a reasonable size
        const limitedData = certificate.additionalData.length > 200 
          ? certificate.additionalData.substring(0, 200) + '...'
          : certificate.additionalData;
          
        addField('Dados Extras', limitedData);
      }
      
      // Always add emission timestamp
      if (certificate.timestamp) {
        addField('Data de Emissão', formatTimestamp(certificate.timestamp));
      }
      
      // Status
      addField('Status', certificate.isValid === false ? 'Inválido' : 'Válido');
      
      // Issuer and batch
      if (certificate.issuer) {
        addField('Emissor', certificate.issuer);
      }
      
      addField('Lote', certificate.batchId ? `#${certificate.batchId}` : '#0');
      
      // Transaction data section
      if (transactionHash) {
        // Add section title
        currentY += 5;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text('Dados da Blockchain', margin, currentY);
        currentY += lineHeight;
        
        // Add transaction hash
        doc.setFontSize(12);
        addField('Hash da Transação', transactionHash);
        
        // Add Polygonscan QR code
        const polygonscanUrl = `https://polygonscan.com/tx/${transactionHash}`;
        const polygonscanQR = await QRCode.toDataURL(polygonscanUrl, {
          errorCorrectionLevel: 'M',
          margin: 1,
          width: 150
        });
        
        doc.addImage(polygonscanQR, 'PNG', margin, currentY, 30, 30);
        doc.setFontSize(8);
        doc.text('Escaneie para ver na Polygon', margin, currentY + 35);
      }
      
      // Footer
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139); // slate-500
      const footerY = pageHeight - 5;
      
      const footerText = 'Este certificado foi emitido e registrado na blockchain Polygon.\n' +
                        'Para verificar sua autenticidade, acesse https://avaloncert.com.br e utilize o ID numérico ou QR Code.';
      
      doc.text(footerText, pageWidth / 2, footerY, {
        align: 'center',
        maxWidth: pageWidth - (margin * 2)
      });
      
      // Save the PDF
      doc.save(`certificado_${certificate.alphanumericId || certificate.numericId}.pdf`);
      
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Não foi possível gerar o PDF do certificado. Por favor, tente novamente.');
    }
  };
  
  return (
    <Button 
      onClick={handleDownload} 
      variant={variant}
      className="flex items-center gap-2"
    >
      {showIcon && <Download className="h-4 w-4" />}
      {buttonText}
    </Button>
  );
};