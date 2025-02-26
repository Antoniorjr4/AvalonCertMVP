import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Printer, Save, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface CertificatePreviewProps {
  templateData: any;
  onClose: () => void;
  onSave: () => void;
  readOnly?: boolean;
}

// Função que gera o código QR com o logo da AvalonCert
const QRCodeWithLogo = ({ data, position }: { data: string, position: string }) => {
  const qrPositionStyles = {
    'top-right': 'absolute top-4 right-4',
    'bottom-right': 'absolute bottom-4 right-4',
    'bottom-left': 'absolute bottom-4 left-4',
    'top-left': 'absolute top-4 left-4',
    'center': 'absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2'
  };

  return (
    <div className={qrPositionStyles[position as keyof typeof qrPositionStyles]}>
      <div className="flex flex-col items-center">
        <QRCodeSVG
          value={data}
          size={100}
          imageSettings={{
            src: "/logo.png",
            x: undefined,
            y: undefined,
            height: 20,
            width: 20,
            excavate: true,
          }}
        />
        <p className="text-xs mt-1 text-center font-mono">{data.split('/').pop()}</p>
      </div>
    </div>
  );
};

// Templates para diferentes tipos de certificados
const EducationTemplate = ({ data }: { data: any }) => {
  console.log('EducationTemplate data:', data);
  return (
    <div style={{
      position: 'relative',
      width: '840px', // Largura fixa aproximada de A4 paisagem
      height: '594px', // Altura fixa aproximada de A4 paisagem
      backgroundColor: data.printType === 'digital' ? 
        'linear-gradient(to bottom right, #f0f4ff, #e0e7ff)' : 
        '#ffffff',
      padding: '32px',
      borderRadius: '8px',
      boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
      margin: '0 auto'
    }}>
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          {data.logo && (
            <img
              src={URL.createObjectURL(data.logo)}
              alt="Logo"
              className="h-16 w-auto"
            />
          )}
          <h1 className="text-2xl font-bold text-indigo-900">{data.institutionName || "Nome da Instituição"}</h1>
        </div>
        <div className="text-sm text-gray-500">
          <p>Registrado na blockchain</p>
          <p className="font-mono">{data.walletAddress ? `${data.walletAddress.slice(0, 6)}...${data.walletAddress.slice(-4)}` : '0x0000...0000'}</p>
        </div>
      </div>
      {/* Título */}
      <div className="text-center mt-10">
        <h2 className="text-3xl font-bold text-indigo-700 mb-2">
          {data.template === 'diploma' && 'DIPLOMA'}
          {data.template === 'certificate' && 'CERTIFICADO DE CONCLUSÃO'}
          {data.template === 'history' && 'HISTÓRICO ESCOLAR'}
          {data.template === 'declaration' && 'DECLARAÇÃO'}
          {data.template === 'attendance' && 'CERTIFICADO DE FREQUÊNCIA'}
        </h2>
        <div className="w-24 h-1 mx-auto bg-indigo-500 mb-6"></div>
      </div>
      {/* Conteúdo */}
      <div className="text-center mt-8">
        <p className="text-lg mb-8">Certifica-se que</p>
        <p className="text-2xl font-bold mb-8">{data.category}</p>
        {data.courseName && (
          <p className="text-lg mb-6">
            {data.template === 'diploma' && 'concluiu com êxito o curso de'}
            {data.template === 'certificate' && 'concluiu com êxito o curso de'}
            {data.template === 'history' && 'cursou as seguintes disciplinas em'}
            {data.template === 'declaration' && 'está regularmente matriculado(a) em'}
            {data.template === 'attendance' && 'participou com assiduidade do curso de'}
            <br />
            <span className="font-bold text-xl mt-2 block">{data.courseName}</span>
          </p>
        )}
        {data.completionDate && (
          <p className="text-lg mt-6">
            concluído em <span className="font-semibold">{new Date(data.completionDate).toLocaleDateString('pt-BR')}</span>
          </p>
        )}
      </div>
      {/* Texto adicional */}
      {data.additionalText && (
        <div className="mt-8 text-center">
          <p className="text-sm">{data.additionalText}</p>
        </div>
      )}
      {/* Assinatura */}
      {data.signature && (
        <div className="mt-10 flex flex-col items-center">
          <div className="w-48 border-t border-gray-400"></div>
          <p className="mt-2 text-sm font-semibold">{data.signature}</p>
        </div>
      )}
      {/* ID Alfanumérico */}
      <div className="absolute bottom-6 left-6 text-xs text-gray-500">
        ID: {data.numericId || data.alphanumericId}
      </div>
      {/* QR Code */}
      <QRCodeWithLogo
        data={`https://avaloncert.com.br/verify/${data.numericId || data.alphanumericId}`}
        position={data.qrPosition}
      />
    </div>
  );
};

const CorporationTemplate = ({ data }: { data: any }) => {
  console.log('CorporationTemplate data:', data);
  return (
    <div style={{
      position: 'relative',
      width: '840px', // Largura fixa aproximada de A4 paisagem
      height: '594px', // Altura fixa aproximada de A4 paisagem
      backgroundColor: data.printType === 'digital' ? 
        'linear-gradient(to bottom right, #f8fafc, #f1f5f9)' : 
        '#ffffff',
      padding: '32px',
      borderRadius: '8px',
      boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
      margin: '0 auto'
    }}>
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          {data.logo && (
            <img
              src={URL.createObjectURL(data.logo)}
              alt="Logo"
              className="h-16 w-auto"
            />
          )}
          <h1 className="text-2xl font-bold text-gray-800">{data.institutionName || "Nome da Empresa"}</h1>
        </div>
        <div className="text-sm text-gray-500">
          <p>Registrado na blockchain</p>
          <p className="font-mono">{data.walletAddress ? `${data.walletAddress.slice(0, 6)}...${data.walletAddress.slice(-4)}` : '0x0000...0000'}</p>
        </div>
      </div>
      {/* Título */}
      <div className="text-center mt-10">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          {data.template === 'professional' && 'CERTIFICADO PROFISSIONAL'}
          {data.template === 'training' && 'CERTIFICADO DE TREINAMENTO'}
          {data.template === 'event' && 'CERTIFICADO DE PARTICIPAÇÃO'}
          {data.template === 'technical' && 'LAUDO TÉCNICO'}
          {data.template === 'compliance' && 'CERTIFICADO DE CONFORMIDADE'}
        </h2>
        <div className="w-24 h-1 mx-auto bg-gray-500 mb-6"></div>
      </div>
      {/* Conteúdo */}
      <div className="text-center mt-8">
        <p className="text-lg mb-8">
          {data.template === 'technical' ? 'Documento referente a' : 'Certificamos que'}
        </p>
        <p className="text-2xl font-bold mb-8">{data.category}</p>
        {data.courseName && (
          <p className="text-lg mb-6">
            {data.template === 'professional' && 'obteve aprovação no programa de certificação'}
            {data.template === 'training' && 'participou e concluiu com êxito o treinamento'}
            {data.template === 'event' && 'participou do evento'}
            {data.template === 'technical' && 'foi submetido a avaliação técnica de'}
            {data.template === 'compliance' && 'está em conformidade com os requisitos de'}
            <br />
            <span className="font-bold text-xl mt-2 block">{data.courseName}</span>
          </p>
        )}
        {data.completionDate && (
          <p className="text-lg mt-6">
            {data.template === 'technical' ? 'realizado' : 'concluído'} em <span className="font-semibold">{new Date(data.completionDate).toLocaleDateString('pt-BR')}</span>
          </p>
        )}
      </div>
      {/* Texto adicional */}
      {data.additionalText && (
        <div className="mt-8 text-center">
          <p className="text-sm">{data.additionalText}</p>
        </div>
      )}
     {/* Assinaturas */}
      <div className="mt-10 flex justify-between">
        {/* Assinatura do signatário */}
        <div className="flex flex-col items-center">
          <div className="w-40 border-t border-gray-400"></div>
          <p className="mt-2 text-sm font-semibold">{data.signature}</p>
          <p className="text-xs text-gray-500">Emissor</p>
        </div>
        {/* Assinatura do aluno */}
        <div className="flex flex-col items-center">
          <div className="w-40 border-t border-gray-400"></div>
          <p className="mt-2 text-sm font-semibold">{data.category}</p>
          <p className="text-xs text-gray-500">Aluno</p>
        </div>
      </div>
      {/* ID Alfanumérico */}
      <div className="absolute bottom-6 left-6 text-xs text-gray-500">
        ID: {data.numericId || data.alphanumericId}
      </div>
      {/* QR Code */}
      <QRCodeWithLogo
        data={`https://avaloncert.com.br/verify/${data.numericId || data.alphanumericId}`}
        position={data.qrPosition}
      />
    </div>
  );
};

export function CertificatePreview({ templateData, onClose, onSave, readOnly = false }: CertificatePreviewProps) {
  console.log('CertificatePreview props:', { templateData, readOnly });

  // Seleciona o template baseado na suíte escolhida
  const CertificateTemplate = useMemo(() => {
    if (templateData.suite === 'education') {
      return <EducationTemplate data={templateData} />;
    } else {
      return <CorporationTemplate data={templateData} />;
    }
  }, [templateData]);

  return (
    <Card className="w-full max-w-5xl mx-auto">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Pré-visualização do Certificado</CardTitle>
        <Button variant="ghost" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="preview-container" style={{
          width: '100%',
          height: 'auto',
          minHeight: '600px',
          backgroundColor: '#f5f5f5',
          padding: '16px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden'
        }}>
          {CertificateTemplate}
        </div>
        
        {/* Botões simplificados */}
        <div className="mt-6 flex justify-end space-x-2">
          {!readOnly && (
            <Button variant="outline" onClick={onClose}>
              Voltar para Edição
            </Button>
          )}
          <Button variant="outline">
            <Printer className="h-4 w-4 mr-2" />
            Imprimir
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
          {!readOnly && (
            <Button onClick={onSave}>
              <Save className="h-4 w-4 mr-2" />
              Emitir Certificado
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
