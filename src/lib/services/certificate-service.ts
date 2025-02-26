// src/lib/services/certificate-service.ts
import { Certificate } from "@/types/certificate";
import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export class CertificateService {
  private static async generateQRCodeImage(certificate: Certificate): Promise<string> {
    const qrData = JSON.stringify({
      numericId: certificate.numericId,
      type: certificate.certificateType,
      timestamp: certificate.timestamp
    });
    
    return await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: 'H',
      margin: 1,
      width: 200,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    });
  }

  static async generatePDF(certificate: Certificate, transactionHash?: string): Promise<void> {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Configurações de página
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      const labelX = margin;
      const valueX = margin + 45;
      
      // Configurações de fonte
      doc.setFont("helvetica");
      
      // Título
      doc.setFontSize(24);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text('Certificado Digital', pageWidth / 2, 30, { align: 'center' });

      // QR Code
      const qrCodeImage = await this.generateQRCodeImage(certificate);
      doc.addImage(qrCodeImage, 'PNG', (pageWidth - 50) / 2, 40, 50, 50);
      doc.setFontSize(10);
      doc.text(certificate.numericId || '', pageWidth / 2, 95, { align: 'center' });

      // Informações do Certificado
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);

      let currentY = 110;
      const lineHeight = 10;

      // Função helper para adicionar campos com quebra de texto
      const addField = (label: string, value: string | undefined | null) => {
        if (value) {
          doc.setFont("helvetica", "bold");
          doc.text(`${label}:`, labelX, currentY);
          doc.setFont("helvetica", "normal");

          // Calcula o espaço disponível para o valor
          const availableWidth = pageWidth - valueX - margin;
          
          // Divide o texto em linhas se necessário
          const splitValue = doc.splitTextToSize(value, availableWidth);
          
          // Adiciona cada linha
          splitValue.forEach((line: string, index: number) => {
            if (index === 0) {
              doc.text(line, valueX, currentY);
            } else {
              currentY += lineHeight;
              doc.text(line, valueX, currentY);
            }
          });
          
          currentY += lineHeight;
        }
      };

      // Campos do certificado
      addField('ID Numérico', certificate.numericId);
      addField('ID Alfanumérico', certificate.alphanumericId);
      addField('Tipo', certificate.certificateType);
      addField('Nome/Categoria', certificate.category);
      
      if (certificate.additionalData && certificate.additionalData.trim() !== '') {
        addField('Dados Extras', certificate.additionalData);
      }

      if (certificate.timestamp) {
        const formattedDate = format(
          new Date(certificate.timestamp * 1000),
          "dd 'de' MMMM 'de' yyyy 'às' HH:mm",
          { locale: ptBR }
        );
        addField('Data de Emissão', formattedDate);
      }

      addField('Emissor', certificate.issuer);
      addField('Lote', certificate.batchId ? `#${certificate.batchId}` : '#0');

      // Dados da Blockchain
      if (transactionHash) {
        currentY += lineHeight/2;
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text('Dados da Blockchain', labelX, currentY);
        currentY += lineHeight;

        doc.setFontSize(12);
        addField('Hash da Transação', transactionHash);

        // QR Code do PolygonScan
        const polygonscanUrl = `https://polygonscan.com/tx/${transactionHash}`;
        const polygonscanQR = await QRCode.toDataURL(polygonscanUrl, {
          errorCorrectionLevel: 'M',
          margin: 1,
          width: 150
        });
        
        doc.addImage(polygonscanQR, 'PNG', labelX, currentY, 30, 30);
        doc.setFontSize(8);
        doc.text('Escaneie para ver na Polygon', labelX, currentY + 35);
      }

      // Rodapé
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139); // slate-500
      
      // Determina a posição Y do rodapé (5mm do final da página)
      const footerY = pageHeight - 5;
      
      const footerText = 'Este certificado foi emitido e registrado na blockchain Polygon.\n' +
                        'Para verificar sua autenticidade, acesse https://avaloncert.com.br e utilize o ID numérico ou QR Code.';
      
      // Centraliza o texto do rodapé
      doc.text(footerText, pageWidth / 2, footerY, {
        align: 'center',
        maxWidth: pageWidth - (margin * 2)
      });

      // Salva o PDF
      doc.save(`certificado_${certificate.alphanumericId}.pdf`);

    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      throw new Error('Não foi possível gerar o PDF do certificado');
    }
  }

  static async share(certificate: Certificate): Promise<void> {
    try {
      let shareText = `Certificado Digital AvalonCert
Tipo: ${certificate.certificateType}
ID: ${certificate.numericId}
Nome: ${certificate.category}`;

      if (certificate.additionalData && certificate.additionalData.trim() !== '') {
        shareText += `\nDados Extras: ${certificate.additionalData}`;
      }

      shareText += `\nVerifique em: https://avaloncert.com.br/verify/${certificate.numericId}`;

      if (navigator.share) {
        await navigator.share({
          title: 'Certificado Digital AvalonCert',
          text: shareText,
          url: `https://avaloncert.com.br/verify/${certificate.numericId}`
        });
      } else {
        await navigator.clipboard.writeText(shareText);
        // Aqui você pode integrar com um sistema de toast para notificar o usuário
        console.log('Link copiado para a área de transferência');
      }
    } catch (error) {
      console.error('Erro ao compartilhar:', error);
      throw new Error('Não foi possível compartilhar o certificado');
    }
  }
}