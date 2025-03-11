import React, { useMemo, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Save, X, Download, Printer } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { EducationTemplate } from './templates/EducationTemplates';
import { CorporationTemplate } from './templates/CorporationTemplates';

export interface CertificatePreviewProps {
  templateData: any;
  onClose: () => void;
  onSave: () => void;
  readOnly?: boolean;
}

export function CertificatePreview({ templateData, onClose, onSave, readOnly = false }: CertificatePreviewProps) {
  console.log('CertificatePreview props:', { templateData, readOnly });

  // Referência para o container do certificado
  const certificateRef = useRef<HTMLDivElement>(null);

  // Seleciona o template baseado na suíte escolhida
  const CertificateTemplate = useMemo(() => {
    if (templateData.suite === 'education') {
      return <EducationTemplate data={templateData} />;
    } else {
      return <CorporationTemplate data={templateData} />;
    }
  }, [templateData]);

  // Função para imprimir o certificado
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const certificateHtml = certificateRef.current?.innerHTML || '';
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Imprimir Certificado</title>
          <style>
            @page {
              size: landscape;
              margin: 0;
            }
            body {
              margin: 0;
              padding: 0;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
            }
            .certificate-container {
              width: 29.7cm;
              height: 21cm;
            }
          </style>
        </head>
        <body>
          <div class="certificate-container">
            ${certificateHtml}
          </div>
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
                window.close();
              }, 250);
            };
          </script>
        </body>
      </html>
    `);
    
    printWindow.document.close();
  };

  // Função para fazer download do certificado como PDF
  const handleDownloadPDF = async () => {
    if (!certificateRef.current) return;
    
    try {
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2, // Qualidade maior
        useCORS: true,
        logging: false,
        backgroundColor: null
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, 297, 210);
      pdf.save(`certificado_${templateData.alphanumericId || 'download'}.pdf`);
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
    }
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Pré-visualização do Certificado</h2>
        <Button 
          variant="ghost" 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }} 
          className="h-8 w-8 p-0"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="certificate-container" style={{
        width: '100%',
        maxWidth: '100%',
        overflowX: 'auto',
        backgroundColor: '#f5f5f5',
        padding: '16px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <div ref={certificateRef}>
          {CertificateTemplate}
        </div>
      </div>
      
      {/* Botões - com diferentes opções baseadas no modo */}
      <div className="mt-6 flex justify-end space-x-2">
        {readOnly ? (
          <>
            <Button 
              variant="outline" 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handlePrint();
              }}
            >
              <Printer className="h-4 w-4 mr-2" />
              Imprimir
            </Button>
            <Button 
              variant="outline" 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleDownloadPDF();
              }}
            >
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          </>
        ) : (
          <>
            <Button 
              onClick={(e) => {
                // Impedir propagação e comportamento padrão
                e.preventDefault();
                e.stopPropagation();
                onSave();
              }}
            >
              <Save className="h-4 w-4 mr-2" />
              Emitir Certificado
            </Button>
            <Button 
              variant="outline" 
              onClick={(e) => {
                // Impedir propagação e comportamento padrão
                e.preventDefault();
                e.stopPropagation();
                onClose();
              }}
            >
              Voltar para Edição
            </Button>
          </>
        )}
      </div>
    </div>
  );
}