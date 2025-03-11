import React from 'react';
import { CertificateTemplateWrapper, QRCodeWithLogo, templateStyles, renderBadge } from './TemplateUtils';

interface TemplateData {
  template: string;
  variation: string;
  numericId?: string;
  alphanumericId: string;
  category: string;
  certificateType: string;
  additionalData?: string;
  courseName?: string;
  timestamp?: number;
  issuer?: string;
  walletAddress?: string;
  institutionName?: string;
  qrPosition?: string;
  printType?: string;
  isValid?: boolean;
  completionDate?: string;
  signature?: string;
  logo?: any;
  additionalText?: string;
}

export const CorporationTemplate: React.FC<{ data: TemplateData }> = ({ data }) => {
  const variation = data.variation || '1';
  const style = templateStyles.corporation[variation as keyof typeof templateStyles.corporation];
  
  // Formatar a data de conclusão
  const formattedDate = data.completionDate 
    ? new Date(data.completionDate).toLocaleDateString('pt-BR') 
    : (data.timestamp ? new Date(data.timestamp * 1000).toLocaleDateString('pt-BR') : '');
  
  // Diferentes layouts baseados na variação
  return (
    <CertificateTemplateWrapper style={style}>
      {renderTemplate(data, style, formattedDate)}
    </CertificateTemplateWrapper>
  );
};

// Renderiza o template específico baseado na variação
const renderTemplate = (data: TemplateData, style: any, formattedDate: string) => {
  switch (style.layoutType) {
    case 'centered': 
      return renderCenteredTemplate(data, style, formattedDate);
    case 'formal': 
      return renderFormalTemplate(data, style, formattedDate);
    case 'classic': 
      return renderClassicTemplate(data, style, formattedDate);
    case 'vintage': 
      return renderVintageTemplate(data, style, formattedDate);
    case 'modern':
      return renderModernTemplate(data, style, formattedDate);
    default:
      return renderCenteredTemplate(data, style, formattedDate);
  }
};

// Função para obter o texto específico com base no tipo de certificado
const getCertificateTypeText = (certificateType: string): string => {
  const typeTexts: Record<string, string> = {
    'professional': 'CONCLUIU COM ÊXITO O CURSO DE',
    'training': 'PARTICIPOU COM ASSIDUIDADE DO TREINAMENTO DE',
    'event': 'ESTEVE PRESENTE NO EVENTO',
    'technical': 'FOI ELABORADO POR ESTA EMPRESA, QUE ATESTA SEU INTEIRO TEOR',
    'compliance': 'ESTÁ EM CONFORMIDADE',
    'Certificado Profissional': 'CONCLUIU COM ÊXITO O CURSO DE',
    'Treinamento': 'PARTICIPOU COM ASSIDUIDADE DO TREINAMENTO DE',
    'Participação em Evento': 'ESTEVE PRESENTE NO EVENTO',
    'Laudo Técnico': 'FOI ELABORADO POR ESTA EMPRESA, QUE ATESTA SEU INTEIRO TEOR',
    'Certificado de Conformidade': 'ESTÁ EM CONFORMIDADE'
  };
  
  return typeTexts[certificateType] || 'CONCLUIU COM ÊXITO O CURSO DE';
};

// Modelo de certificado centralizado com estilo floral
const renderCenteredTemplate = (data: TemplateData, style: any, formattedDate: string) => {
  const title = determineTitleText(data);
  const typeSpecificText = getCertificateTypeText(data.certificateType);
  
  return (
    <>
      {/* Logo da instituição (se fornecido) */}
      {data.logo && (
        <div className="absolute top-12 right-12 h-16 w-auto">
          <img
            src={typeof data.logo === 'string' ? data.logo : URL.createObjectURL(data.logo)}
            alt="Logo da Instituição"
            className="h-full w-auto object-contain"
          />
        </div>
      )}
      
      {/* Cabeçalho */}
      <div className="text-center mb-4">
        <h1 className="mb-1" style={{
          fontFamily: style.titleFont,
          fontSize: style.titleSize,
          color: style.titleColor,
          fontWeight: 'bold',
          letterSpacing: '1px',
          textTransform: 'uppercase'
        }}>
          {title}
        </h1>
        
        {/* Nome da instituição movido para depois do título */}
        {data.institutionName && (
          <h3 style={{
            fontFamily: style.fontFamily,
            fontSize: '22px',
            color: style.subtitleColor,
            fontWeight: 'normal',
            marginTop: '4px'
          }}>
            {data.institutionName}
          </h3>
        )}
      </div>
      
      {/* Texto introdutório */}
      <div className="text-center">
        <p style={{ color: style.subtitleColor, fontSize: '18px', marginBottom: '10px' }}>
          CERTIFICA, PARA DEVIDOS FINS QUE
        </p>
      </div>
      
      {/* Nome do aluno/categoria */}
      <div className="text-center mb-4">
        <h2 style={{
          fontSize: '32px',
          fontWeight: 'bold',
          margin: '20px 0',
          color: style.textColor
        }}>
          {data.category}
        </h2>
        <p className="text-sm text-muted-foreground" style={{ color: style.secondaryColor }}>
          {data.alphanumericId}
        </p>
      </div>
      
      {/* Descrição do certificado com texto específico para o tipo */}
      <div className="text-center mt-4 mb-4">
        <p style={{ color: style.subtitleColor, fontSize: '16px', margin: '10px 0' }}>
          {typeSpecificText}
        </p>
        <p style={{ 
          fontSize: '22px',
          fontWeight: 'bold',
          margin: '12px 0',
          color: style.titleColor
        }}>
          {data.courseName || data.certificateType}
        </p>
        
        {/* Dados adicionais, se fornecidos */}
        {data.additionalText && (
          <p style={{ color: style.textColor, fontSize: '14px', margin: '16px 0', maxWidth: '80%', marginLeft: 'auto', marginRight: 'auto' }}>
            {data.additionalText}
          </p>
        )}
        
        {/* Data de conclusão */}
        {formattedDate && (
          <p style={{ color: style.textColor, fontSize: '16px', margin: '16px 0' }}>
            NA DATA DE {formattedDate}
          </p>
        )}
      </div>
      
      {/* Assinaturas */}
      <div className="flex justify-between mt-8 px-16">
        <div className="text-center">
          <div className="w-48 border-t border-slate-400"></div>
          <p className="mt-2 text-sm">{data.signature || "Emissor"}</p>
          {/* Removido o texto "ASSINATURA DIGITAL" */}
        </div>
        
        <div className="text-center">
          <div className="w-48 border-t border-slate-400"></div>
          <p className="mt-2 text-sm">{data.category}</p>
          {/* Removido o texto "CATEGORY" */}
        </div>
      </div>
      
      {/* ID e QR Code */}
      <div className="absolute bottom-3 left-4 text-xs" style={{ color: style.secondaryColor }}>
        ID: {data.numericId || data.alphanumericId}
      </div>
      
      <QRCodeWithLogo
        data={`https://avaloncert.org/verify/${data.numericId || data.alphanumericId}`}
        position={data.qrPosition || 'bottom-right'}
      />
    </>
  );
};

// Modelo de certificado formal azul
const renderFormalTemplate = (data: TemplateData, style: any, formattedDate: string) => {
  const title = determineTitleText(data);
  const typeSpecificText = getCertificateTypeText(data.certificateType);
  
  return (
    <>
      {/* Header com logotipo */}
      <div className="flex justify-between items-center mb-6">
        <div className="text-center">
          <h4 style={{ 
            fontFamily: style.fontFamily, 
            color: style.titleColor,
            fontSize: '14px',
            fontWeight: 'bold',
            textTransform: 'uppercase'
          }}>
            CERTIFICADO<br/>
            DIGITAL
          </h4>
        </div>
        
        <div className="w-32 h-px bg-blue-800"></div>
        
        <div className="text-center">
          <h4 style={{ 
            fontFamily: style.fontFamily, 
            color: style.titleColor,
            fontSize: '14px',
            fontWeight: 'bold',
            textTransform: 'uppercase'
          }}>
            {data.institutionName || "AVALON"}<br/>
            CERTIFICAÇÃO
          </h4>
        </div>
      </div>
      
      {/* Logo da instituição (se fornecido) */}
      {data.logo && (
        <div className="absolute top-12 right-12 h-16 w-auto">
          <img
            src={typeof data.logo === 'string' ? data.logo : URL.createObjectURL(data.logo)}
            alt="Logo da Instituição"
            className="h-full w-auto object-contain"
          />
        </div>
      )}
      
     {/* Título */}
      <div className="text-center mb-6">
        <h1 style={{
          fontFamily: style.titleFont,
          fontSize: style.titleSize,
          color: style.titleColor,
          fontWeight: 'bold',
          letterSpacing: '1px',
          textTransform: 'uppercase'
        }}>
          {title}
        </h1>
        
        {/* Nome da instituição movido para depois do título */}
        {data.institutionName && (
          <h3 style={{
            fontFamily: style.fontFamily,
            fontSize: '18px',
            color: style.subtitleColor,
            fontWeight: 'normal',
            marginTop: '4px'
          }}>
            {data.institutionName}
          </h3>
        )}
      </div>
      
      {/* Texto introdutório */}
      <div className="text-center">
        <p style={{ color: style.textColor, fontSize: '16px', marginBottom: '10px' }}>
          CERTIFICA, PARA DEVIDOS FINS QUE
        </p>
      </div>
      
      {/* Nome do aluno/categoria */}
      <div className="text-center mb-4">
        <h2 style={{
          fontSize: '28px',
          fontWeight: 'bold',
          margin: '16px 0',
          color: style.titleColor,
          textTransform: 'uppercase'
        }}>
          {data.category}
        </h2>
        <p className="text-sm" style={{ color: style.secondaryColor }}>
          {data.alphanumericId}
        </p>
      </div>
      
      {/* Descrição do certificado com texto específico para o tipo */}
      <div className="text-center mt-4 mb-4">
        <p style={{ color: style.textColor, fontSize: '14px', margin: '10px 0' }}>
          {typeSpecificText}
        </p>
        <p style={{ 
          fontSize: '20px',
          fontWeight: 'bold',
          margin: '12px 0',
          color: style.titleColor
        }}>
          {data.courseName || data.certificateType}
        </p>
        
        {/* Dados adicionais, se fornecidos */}
        {data.additionalText && (
          <p style={{ color: style.textColor, fontSize: '14px', margin: '14px 0', maxWidth: '80%', marginLeft: 'auto', marginRight: 'auto' }}>
            {data.additionalText}
          </p>
        )}
        
        {/* Data de conclusão */}
        {formattedDate && (
          <p style={{ color: style.textColor, fontSize: '14px', margin: '14px 0' }}>
            NA DATA DE {formattedDate}
          </p>
        )}
        
        <p style={{ color: style.textColor, fontSize: '12px', margin: '16px 0' }}>
          Este certificado é verificável através da blockchain.
        </p>
      </div>
      
      {/* Assinaturas */}
      <div className="flex justify-between mt-8 px-12">
        <div className="text-center">
          <div className="w-40 border-t border-slate-400"></div>
          <p className="mt-2 text-sm">{data.signature || "Emissor"}</p>
        </div>
        
        {renderBadge(style, 'bottom')}
        
        <div className="text-center">
          <div className="w-40 border-t border-slate-400"></div>
          <p className="mt-2 text-sm">{data.category}</p>
        </div>
      </div>
      
      <QRCodeWithLogo
        data={`https://avaloncert.org/verify/${data.numericId || data.alphanumericId}`}
        position={data.qrPosition || 'bottom-right'}
      />
    </>
  );
};

// Modelo de certificado clássico dourado
const renderClassicTemplate = (data: TemplateData, style: any, formattedDate: string) => {
  const title = determineTitleText(data);
  const typeSpecificText = getCertificateTypeText(data.certificateType);
  
  return (
    <>
      {/* Decoração superior */}
      <div className="text-center mb-2">
        <div className="mx-auto" style={{
          backgroundImage: 'url("/decorations/ornament-gold.png")',
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          height: '40px',
          filter: 'sepia(1) hue-rotate(330deg)',
          opacity: 0.8
        }}></div>
      </div>
      
      {/* Logo da instituição (se fornecido) */}
      {data.logo && (
        <div className="absolute top-12 right-12 h-16 w-auto">
          <img
            src={typeof data.logo === 'string' ? data.logo : URL.createObjectURL(data.logo)}
            alt="Logo da Instituição"
            className="h-full w-auto object-contain"
          />
        </div>
      )}
      
      {/* Título */}
      <div className="text-center mb-4">
        <h1 style={{
          fontFamily: style.titleFont,
          fontSize: style.titleSize,
          color: style.titleColor,
          fontWeight: 'bold',
          letterSpacing: '1px',
          textTransform: 'uppercase'
        }}>
          {title}
        </h1>
        
        {/* Nome da instituição em vez de AVALONCERT fixo */}
        <h3 style={{
          fontFamily: style.fontFamily,
          fontSize: '22px',
          color: style.subtitleColor,
          fontWeight: 'normal',
          marginTop: '4px'
        }}>
          {data.institutionName || ""}
        </h3>
      </div>
      
      {/* Texto introdutório */}
      <div className="text-center mb-4">
        <p style={{ color: style.textColor, fontSize: '16px', marginBottom: '12px' }}>
          CERTIFICA, PARA DEVIDOS FINS QUE
        </p>
      </div>
      
      {/* Nome do aluno/categoria */}
      <div className="text-center mb-4">
        <h2 style={{
          fontSize: '36px',
          fontFamily: 'Brush Script MT, cursive',
          margin: '20px 0',
          color: style.textColor
        }}>
          {data.category}
        </h2>
        <p className="text-sm" style={{ color: style.secondaryColor }}>
          {data.alphanumericId}
        </p>
      </div>
      
      <div style={{ width: '50%', height: '1px', backgroundColor: style.accentColor, margin: '10px auto' }}></div>
      
      {/* Descrição do certificado com texto específico para o tipo */}
      <div className="text-center my-6">
        <p style={{ color: style.textColor, fontSize: '16px', margin: '10px 0' }}>
          {typeSpecificText}
        </p>
        <p style={{ 
          fontSize: '24px',
          fontWeight: 'bold',
          margin: '12px 0',
          color: style.titleColor
        }}>
          {data.courseName || data.certificateType}
        </p>
        
        {/* Dados adicionais, se fornecidos */}
        {data.additionalText && (
          <p style={{ color: style.textColor, fontSize: '16px', margin: '12px 0', maxWidth: '70%', marginLeft: 'auto', marginRight: 'auto' }}>
            {data.additionalText}
          </p>
        )}
        
        {/* Data de conclusão */}
        {formattedDate && (
          <p style={{ color: style.textColor, fontSize: '16px', margin: '12px 0' }}>
            NA DATA DE {formattedDate}
          </p>
        )}
      </div>
      
      {/* Assinaturas */}
      <div className="flex justify-around mt-8 px-16">
        <div className="text-center">
          <div className="w-40 border-t border-slate-400"></div>
          <p className="mt-2 text-sm">{data.signature || "Emissor"}</p>
          <p className="text-xs" style={{ color: style.secondaryColor }}></p>
        </div>
        
        <div className="text-center">
          <div className="w-40 border-t border-slate-400"></div>
          <p className="mt-2 text-sm">{data.category}</p>
          <p className="text-xs" style={{ color: style.secondaryColor }}></p>
        </div>
      </div>
      
      {/* Decoração inferior */}
      <div className="absolute bottom-8 left-0 right-0 text-center">
        <div className="mx-auto" style={{
          backgroundImage: 'url("/decorations/ornament-gold.png")',
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          height: '30px',
          filter: 'sepia(1) hue-rotate(330deg)',
          opacity: 0.8,
          transform: 'rotate(180deg)'
        }}></div>
      </div>
      
      <QRCodeWithLogo
        data={`https://avaloncert.com.br/verify/${data.numericId || data.alphanumericId}`}
        position={data.qrPosition || 'bottom-right'}
      />
    </>
  );
};

// Modelo de certificado vintage
const renderVintageTemplate = (data: TemplateData, style: any, formattedDate: string) => {
  const title = determineTitleText(data);
  const typeSpecificText = getCertificateTypeText(data.certificateType);
  
  return (
    <>
      {/* Decoração Superior */}
      <div className="flex justify-between">
        <div style={{
          width: '60px',
          height: '30px',
          backgroundImage: 'url("/decorations/vintage-ornament.png")',
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          filter: 'sepia(1) brightness(0.8)'
        }}></div>
        
        <div style={{
          width: '60px',
          height: '30px',
          backgroundImage: 'url("/decorations/vintage-ornament.png")',
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          transform: 'scaleX(-1)',
          filter: 'sepia(1) brightness(0.8)'
        }}></div>
      </div>
      
      {/* Logo da instituição (se fornecido) */}
      {data.logo && (
        <div className="absolute top-12 left-12 h-16 w-auto">
          <img
            src={typeof data.logo === 'string' ? data.logo : URL.createObjectURL(data.logo)}
            alt="Logo da Instituição"
            className="h-full w-auto object-contain"
          />
        </div>
      )}
      
      {/* Título */}
      <div className="text-center mb-4">
        <h1 style={{
          fontFamily: style.titleFont,
          fontSize: style.titleSize,
          color: style.titleColor,
          fontWeight: 'bold',
          letterSpacing: '1px',
          textTransform: 'uppercase'
        }}>
          {title}
        </h1>
        
        {/* Nome da instituição em vez de AVALONCERT fixo */}
        <h3 style={{
          fontFamily: style.fontFamily,
          fontSize: '22px',
          color: style.subtitleColor,
          fontWeight: 'normal',
          marginTop: '4px'
        }}>
          {data.institutionName || ""}
        </h3>
      </div>
      
      {/* Selo/Emblema */}
      <div className="text-center mb-4">
        {renderBadge(style, 'bottom')}
      </div>
      
      {/* Texto introdutório */}
      <div className="text-center mb-2">
        <p style={{ color: style.textColor, fontSize: '14px', marginBottom: '10px', textTransform: 'uppercase' }}>
          CERTIFICA, PARA DEVIDOS FINS QUE
        </p>
      </div>
      
      {/* Nome do aluno/categoria */}
      <div className="text-center mb-3">
        <h2 style={{
          fontSize: '36px',
          fontFamily: 'Brush Script MT, cursive',
          margin: '16px 0 8px 0',
          color: style.titleColor
        }}>
          {data.category}
        </h2>
        <p className="text-xs" style={{ color: style.secondaryColor, fontFamily: 'Courier New, monospace' }}>
          {data.alphanumericId}
        </p>
      </div>
      
      {/* Descrição do certificado específica para o tipo */}
      <div className="text-center my-4">
        <p style={{ color: style.textColor, fontSize: '14px', marginBottom: '8px', textTransform: 'uppercase' }}>
          {typeSpecificText}
        </p>
        <p style={{ 
          fontSize: '20px',
          fontWeight: 'bold',
          margin: '8px 0',
          color: style.titleColor,
          fontFamily: 'Courier New, monospace'
        }}>
          {data.courseName || data.certificateType}
        </p>
        
        {/* Dados adicionais, se fornecidos */}
        {data.additionalText && (
          <div style={{
            margin: '10px auto',
            maxWidth: '80%',
            textAlign: 'center',
            fontSize: '14px',
            color: style.textColor,
            fontFamily: 'Courier New, monospace'
          }}>
            {data.additionalText}
          </div>
        )}
        
        {/* Data de conclusão */}
        {formattedDate && (
          <p style={{ 
            color: style.textColor, 
            fontSize: '14px', 
            margin: '10px 0',
            fontFamily: 'Courier New, monospace' 
          }}>
            NA DATA DE {formattedDate}
          </p>
        )}
      </div>
      
      {/* Assinaturas */}
      <div className="flex justify-around mt-6 px-16">
        <div className="text-center">
          <div className="w-32 border-t border-slate-400"></div>
          <p className="mt-2 text-xs" style={{ color: style.secondaryColor, textTransform: 'uppercase' }}>
          </p>
          <p className="text-sm">{data.signature || "Emissor"}</p>
        </div>
        
        <div className="text-center">
          <div className="w-32 border-t border-slate-400"></div>
          <p className="mt-2 text-xs" style={{ color: style.secondaryColor, textTransform: 'uppercase' }}>
          </p>
          <p className="text-sm">{data.category}</p>
        </div>
      </div>
      
      {/* Decoração Inferior */}
      <div className="flex justify-between absolute bottom-4 left-8 right-8">
        <div style={{
          width: '60px',
          height: '30px',
          backgroundImage: 'url("/decorations/vintage-ornament.png")',
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          transform: 'rotate(180deg)',
          filter: 'sepia(1) brightness(0.8)'
        }}></div>
        
        <div style={{
          width: '60px',
          height: '30px',
          backgroundImage: 'url("/decorations/vintage-ornament.png")',
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          transform: 'rotate(180deg) scaleX(-1)',
          filter: 'sepia(1) brightness(0.8)'
        }}></div>
      </div>
      
      <QRCodeWithLogo
        data={`https://avaloncert.com.br/verify/${data.numericId || data.alphanumericId}`}
        position={data.qrPosition || 'bottom-right'}
      />
    </>
  );
};

// Modelo de certificado moderno
const renderModernTemplate = (data: TemplateData, style: any, formattedDate: string) => {
  const title = determineTitleText(data);
  const typeSpecificText = getCertificateTypeText(data.certificateType);
  
  return (
    <>
      {/* Cabeçalho Moderno */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          {data.logo && (
            <img
              src={typeof data.logo === 'string' ? data.logo : URL.createObjectURL(data.logo)}
              alt="Logo"
              className="h-12 w-auto mr-4"
            />
          )}
          <h3 style={{ 
            color: style.titleColor,
            fontSize: '16px',
            fontWeight: 'bold'
          }}>
            {data.institutionName || "AvalonCert"}
          </h3>
        </div>
        
        <div className="text-sm" style={{ color: style.secondaryColor }}>
          <p>Verificado na blockchain</p>
          <p className="font-mono text-xs">{data.walletAddress || '0x0000...0000'}</p>
        </div>
      </div>
      
      {/* Título com acento de cor */}
      <div className="text-center mt-6 mb-6">
        <div style={{ 
          width: '40px', 
          height: '6px', 
          backgroundColor: style.accentColor,
          margin: '0 auto 12px auto' 
        }}></div>
        
        <h1 style={{
          fontFamily: style.titleFont,
          fontSize: style.titleSize,
          color: style.titleColor,
          fontWeight: 'bold',
          textTransform: 'uppercase'
        }}>
          {title}
        </h1>
        
        {/* Nome da instituição movido para depois do título */}
        {data.institutionName && (
          <h3 style={{
            fontFamily: style.fontFamily,
            fontSize: '18px',
            color: style.subtitleColor,
            fontWeight: 'normal',
            marginTop: '8px'
          }}>
            {data.institutionName}
          </h3>
        )}
      </div>
      
      {/* Texto introdutório */}
      <div className="text-center mb-4">
        <p style={{ color: style.secondaryColor, fontSize: '16px' }}>
          CERTIFICA, PARA DEVIDOS FINS QUE
        </p>
      </div>
      
      {/* Nome do aluno/categoria */}
      <div className="text-center mb-4">
        <h2 style={{
          fontSize: '32px',
          fontWeight: 'bold',
          margin: '16px 0',
          color: style.textColor
        }}>
          {data.category}
        </h2>
        <p className="text-sm" style={{ color: style.secondaryColor }}>
          {data.alphanumericId}
        </p>
      </div>
      
      <div style={{ 
        width: '100%', 
        height: '1px', 
        background: `linear-gradient(90deg, transparent, ${style.accentColor} 50%, transparent)`,
        margin: '20px auto' 
      }}></div>
      
      {/* Descrição do certificado específica para o tipo */}
      <div className="text-center my-4">
        <p style={{ color: style.textColor, fontSize: '16px', marginBottom: '12px' }}>
          {typeSpecificText}
        </p>
        <p style={{ 
          fontSize: '24px',
          fontWeight: 'bold',
          margin: '12px 0',
          color: style.titleColor
          }}>
          {data.courseName || data.certificateType}
          </p>
          
          {/* Dados adicionais, se fornecidos */}
          {data.additionalText && (
            <p style={{ color: style.textColor, fontSize: '16px', margin: '12px 0' }}>
              {data.additionalText}
            </p>
          )}
          
          {/* Data de conclusão */}
          {formattedDate && (
            <p style={{ color: style.secondaryColor, fontSize: '14px', marginTop: '16px' }}>
              NA DATA DE {formattedDate}
            </p>
          )}
          </div>
          
          {/* Assinaturas com estilo moderno */}
          <div className="flex justify-around mt-10 px-12">
            <div className="text-center">
              <div style={{ 
                width: '120px', 
                height: '1px', 
                background: `linear-gradient(90deg, transparent, ${style.accentColor})`,
                margin: '0 auto 8px auto' 
              }}></div>
              <p className="text-sm">{data.signature || "Emissor"}</p>
            </div>
            
            <div className="text-center">
              <div style={{ 
                width: '120px', 
                height: '1px', 
                background: `linear-gradient(90deg, ${style.accentColor}, transparent)`,
                margin: '0 auto 8px auto' 
              }}></div>
              <p className="text-sm">{data.category}</p>
            </div>
          </div>
          
          {/* Rodapé moderno */}
          <div className="absolute bottom-8 left-0 right-0 text-center">
            <div style={{ 
              width: '40px', 
              height: '4px', 
              backgroundColor: style.accentColor,
              margin: '0 auto 10px auto' 
            }}></div>
            
            <p className="text-xs" style={{ color: style.secondaryColor }}>
              Verificável em avaloncert.org usando o ID: {data.numericId || data.alphanumericId}
            </p>
          </div>
          
          <QRCodeWithLogo
            data={`https://avaloncert.com.br/verify/${data.numericId || data.alphanumericId}`}
            position={data.qrPosition || 'bottom-right'}
          />
          </>
          );
          };
          
          // Função para determinar o texto do título com base no tipo de certificado
          const determineTitleText = (data: TemplateData) => {
            const typeMap: Record<string, string> = {
              'professional': 'Certificado Profissional',
              'training': 'Certificado de Treinamento',
              'event': 'Certificado de Participação',
              'technical': 'Relatório Técnico',
              'compliance': 'Certificado de Conformidade',
              'Certificado Profissional': 'Certificado Profissional',
              'Treinamento': 'Certificado de Treinamento',
              'Participação em Evento': 'Certificado de Participação',
              'Laudo Técnico': 'Relatório Técnico',
              'Certificado de Conformidade': 'Certificado de Conformidade'
            };
            
            if (data.certificateType && typeMap[data.certificateType]) {
              return typeMap[data.certificateType];
            }
            
            if (data.template && typeMap[data.template]) {
              return typeMap[data.template];
            }
            
            return data.certificateType || 'Certificado';
          };