import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

// Função que gera o código QR com o logo da AvalonCert
export const QRCodeWithLogo = ({ data, position }: { data: string, position: string }) => {
  const qrPositionStyles = {
    'top-right': 'absolute top-4 right-4',
    'bottom-right': 'absolute bottom-4 right-4',
    'bottom-left': 'absolute bottom-4 left-4',
    'top-left': 'absolute top-4 left-4',
    'center': 'absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2'
  };

  return (
    <div className={qrPositionStyles[position as keyof typeof qrPositionStyles] || 'absolute bottom-4 right-4'}>
      <div className="flex flex-col items-center">
        <QRCodeSVG
          value={data}
          size={100}
          level="H"
        />
        <p className="text-xs mt-1 text-center font-mono">{data.split('/').pop()}</p>
      </div>
    </div>
  );
};

// Estilos para os diferentes templates inspirados nos exemplos
export const templateStyles = {
  education: {
    // Estilo de diploma verde elegante (imagem 1)
    '1': {
      border: `20px double #1d7e4e`,
      background: 'white',
      titleColor: '#1d7e4e',
      titleFont: 'Old English, serif',
      titleSize: '36px',
      textColor: '#333',
      subtitleColor: '#c89c43', // Dourado
      accentColor: '#1d7e4e',
      secondaryColor: '#c89c43',
      fontFamily: 'Georgia, serif',
      cornerStyle: 'floral',
      layoutType: 'centered',
      badgeType: 'seal',
      badgeColor: '#c89c43',
    },
    
    // Estilo de diploma azul elegante (imagem 2)
    '2': {
      border: 'none',
      decorationColor: '#1e3a8a',
      background: 'white',
      titleColor: '#1e3a8a',
      titleFont: 'Cambria, serif',
      titleSize: '32px',
      textColor: '#1e3a8a',
      subtitleColor: '#1e3a8a',
      accentColor: '#1e3a8a',
      secondaryColor: '#1e3a8a',
      fontFamily: 'Cambria, serif',
      cornerStyle: 'ornate',
      layoutType: 'formal',
      badgeType: 'university',
      badgeColor: '#1e3a8a',
    },
    
    // Estilo dourado vintage (imagem 3)
    '3': {
      border: '1px solid #c8b273',
      decorationColor: '#c8b273',
      background: '#fffaee',
      titleColor: '#9a7d28',
      titleFont: 'Cormorant Garamond, serif',
      titleSize: '34px',
      textColor: '#9a7d28',
      subtitleColor: '#9a7d28',
      accentColor: '#9a7d28',
      secondaryColor: '#9a7d28',
      fontFamily: 'Cormorant Garamond, serif',
      cornerStyle: 'elegant',
      layoutType: 'classic',
      badgeType: 'none',
      badgeColor: '#9a7d28',
    },
    
    // Estilo vintage pergaminho (imagem 4)
    '4': {
      border: 'none',
      decorationColor: '#5a5a42',
      background: '#f5f5dc', // Fallback para papel envelhecido
      titleColor: '#5a5a42',
      titleFont: 'Courier New, monospace',
      titleSize: '28px',
      textColor: '#5a5a42',
      subtitleColor: '#5a5a42',
      accentColor: '#5a5a42',
      secondaryColor: '#5a5a42',
      fontFamily: 'Courier New, monospace',
      cornerStyle: 'simple',
      layoutType: 'vintage',
      badgeType: 'ribbon',
      badgeColor: '#5a5a42',
    },
    
    // Estilo moderno minimalista
    '5': {
      border: '1px solid #e0e0e0',
      decorationColor: '#3b82f6',
      background: 'white',
      titleColor: '#3b82f6',
      titleFont: 'Helvetica, sans-serif',
      titleSize: '28px',
      textColor: '#333',
      subtitleColor: '#64748b',
      accentColor: '#3b82f6',
      secondaryColor: '#64748b',
      fontFamily: 'Helvetica, sans-serif',
      cornerStyle: 'none',
      layoutType: 'modern',
      badgeType: 'modern',
      badgeColor: '#3b82f6',
    },
  },
  
  corporation: {
    // Estilo de certificado verde elegante (variante da imagem 1)
    '1': {
      border: `20px double #1d7e4e`,
      background: 'white',
      titleColor: '#1d7e4e',
      titleFont: 'Georgia, serif',
      titleSize: '32px',
      textColor: '#333',
      subtitleColor: '#c89c43', // Dourado
      accentColor: '#1d7e4e',
      secondaryColor: '#c89c43',
      fontFamily: 'Georgia, serif',
      cornerStyle: 'floral',
      layoutType: 'centered',
      badgeType: 'seal',
      badgeColor: '#c89c43',
    },
    
    // Estilo de certificado azul corporativo (variante da imagem 2)
    '2': {
      border: 'none',
      decorationColor: '#0f172a',
      background: 'white',
      titleColor: '#0f172a',
      titleFont: 'Arial, sans-serif',
      titleSize: '30px',
      textColor: '#0f172a',
      subtitleColor: '#0f172a',
      accentColor: '#0f172a',
      secondaryColor: '#0f172a',
      fontFamily: 'Arial, sans-serif',
      cornerStyle: 'ornate',
      layoutType: 'formal',
      badgeType: 'corporate',
      badgeColor: '#0f172a',
    },
    
    // Estilo dourado vintage corporativo (variante da imagem 3)
    '3': {
      border: '1px solid #c8b273',
      decorationColor: '#c8b273',
      background: '#fffaee',
      titleColor: '#9a7d28',
      titleFont: 'Times New Roman, serif',
      titleSize: '30px',
      textColor: '#9a7d28',
      subtitleColor: '#9a7d28',
      accentColor: '#9a7d28',
      secondaryColor: '#9a7d28',
      fontFamily: 'Times New Roman, serif',
      cornerStyle: 'elegant',
      layoutType: 'classic',
      badgeType: 'none',
      badgeColor: '#9a7d28',
    },
    
    // Estilo vintage pergaminho corporativo (variante da imagem 4)
    '4': {
      border: 'none',
      decorationColor: '#5a5a42',
      background: '#f5f5dc', // Fallback para papel envelhecido
      titleColor: '#5a5a42',
      titleFont: 'Courier New, monospace',
      titleSize: '26px',
      textColor: '#5a5a42',
      subtitleColor: '#5a5a42',
      accentColor: '#5a5a42',
      secondaryColor: '#5a5a42',
      fontFamily: 'Courier New, monospace',
      cornerStyle: 'simple',
      layoutType: 'vintage',
      badgeType: 'ribbon',
      badgeColor: '#5a5a42',
    },
    
    // Estilo moderno corporativo
    '5': {
      border: '2px solid #e0e0e0',
      decorationColor: '#475569',
      background: 'white',
      titleColor: '#475569',
      titleFont: 'Helvetica, sans-serif',
      titleSize: '26px',
      textColor: '#1e293b',
      subtitleColor: '#64748b',
      accentColor: '#475569',
      secondaryColor: '#64748b',
      fontFamily: 'Helvetica, sans-serif',
      cornerStyle: 'none',
      layoutType: 'modern',
      badgeType: 'modern',
      badgeColor: '#475569',
    },
  }
};

// Diferentes decorações de cantos para os certificados
export const renderCorners = (style: any) => {
  switch (style.cornerStyle) {
    case 'floral':
      return (
        <>
          <div className="absolute top-0 left-0 w-24 h-24" style={{
            backgroundImage: `url("/decorations/floral-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(0deg)',
            opacity: 0.8,
            filter: `hue-rotate(${style.accentColor === '#1d7e4e' ? '0deg' : '180deg'})`,
          }}></div>
          <div className="absolute top-0 right-0 w-24 h-24" style={{
            backgroundImage: `url("/decorations/floral-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(90deg)',
            opacity: 0.8,
            filter: `hue-rotate(${style.accentColor === '#1d7e4e' ? '0deg' : '180deg'})`,
          }}></div>
          <div className="absolute bottom-0 left-0 w-24 h-24" style={{
            backgroundImage: `url("/decorations/floral-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(270deg)',
            opacity: 0.8,
            filter: `hue-rotate(${style.accentColor === '#1d7e4e' ? '0deg' : '180deg'})`,
          }}></div>
          <div className="absolute bottom-0 right-0 w-24 h-24" style={{
            backgroundImage: `url("/decorations/floral-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(180deg)',
            opacity: 0.8,
            filter: `hue-rotate(${style.accentColor === '#1d7e4e' ? '0deg' : '180deg'})`,
          }}></div>
        </>
      );
    case 'ornate':
      return (
        <>
          <div className="absolute top-0 left-0 w-32 h-32" style={{
            backgroundImage: `url("/decorations/ornate-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(0deg)',
            opacity: 0.6,
            filter: `hue-rotate(${style.accentColor === '#1e3a8a' ? '0deg' : '180deg'})`,
          }}></div>
          <div className="absolute top-0 right-0 w-32 h-32" style={{
            backgroundImage: `url("/decorations/ornate-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(90deg)',
            opacity: 0.6,
            filter: `hue-rotate(${style.accentColor === '#1e3a8a' ? '0deg' : '180deg'})`,
          }}></div>
          <div className="absolute bottom-0 left-0 w-32 h-32" style={{
            backgroundImage: `url("/decorations/ornate-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(270deg)',
            opacity: 0.6,
            filter: `hue-rotate(${style.accentColor === '#1e3a8a' ? '0deg' : '180deg'})`,
          }}></div>
          <div className="absolute bottom-0 right-0 w-32 h-32" style={{
            backgroundImage: `url("/decorations/ornate-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(180deg)',
            opacity: 0.6,
            filter: `hue-rotate(${style.accentColor === '#1e3a8a' ? '0deg' : '180deg'})`,
          }}></div>
        </>
      );
    case 'elegant':
      return (
        <>
          <div className="absolute top-0 left-0 w-24 h-24" style={{
            backgroundImage: `url("/decorations/elegant-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(0deg)',
            opacity: 0.7,
            filter: `sepia(1) hue-rotate(${style.accentColor === '#9a7d28' ? '0deg' : '180deg'})`,
          }}></div>
          <div className="absolute top-0 right-0 w-24 h-24" style={{
            backgroundImage: `url("/decorations/elegant-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(90deg)',
            opacity: 0.7,
            filter: `sepia(1) hue-rotate(${style.accentColor === '#9a7d28' ? '0deg' : '180deg'})`,
          }}></div>
          <div className="absolute bottom-0 left-0 w-24 h-24" style={{
            backgroundImage: `url("/decorations/elegant-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(270deg)',
            opacity: 0.7,
            filter: `sepia(1) hue-rotate(${style.accentColor === '#9a7d28' ? '0deg' : '180deg'})`,
          }}></div>
          <div className="absolute bottom-0 right-0 w-24 h-24" style={{
            backgroundImage: `url("/decorations/elegant-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(180deg)',
            opacity: 0.7,
            filter: `sepia(1) hue-rotate(${style.accentColor === '#9a7d28' ? '0deg' : '180deg'})`,
          }}></div>
        </>
      );
    case 'simple':
      return (
        <>
          <div className="absolute top-0 left-0 w-20 h-20" style={{
            backgroundImage: `url("/decorations/simple-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(0deg)',
            opacity: 0.7,
            filter: `sepia(1) hue-rotate(${style.accentColor === '#5a5a42' ? '0deg' : '180deg'})`,
          }}></div>
          <div className="absolute top-0 right-0 w-20 h-20" style={{
            backgroundImage: `url("/decorations/simple-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(90deg)',
            opacity: 0.7,
            filter: `sepia(1) hue-rotate(${style.accentColor === '#5a5a42' ? '0deg' : '180deg'})`,
          }}></div>
          <div className="absolute bottom-0 left-0 w-20 h-20" style={{
            backgroundImage: `url("/decorations/simple-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(270deg)',
            opacity: 0.7,
            filter: `sepia(1) hue-rotate(${style.accentColor === '#5a5a42' ? '0deg' : '180deg'})`,
          }}></div>
          <div className="absolute bottom-0 right-0 w-20 h-20" style={{
            backgroundImage: `url("/decorations/simple-corner.png")`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            transform: 'rotate(180deg)',
            opacity: 0.7,
            filter: `sepia(1) hue-rotate(${style.accentColor === '#5a5a42' ? '0deg' : '180deg'})`,
          }}></div>
        </>
      );
    default:
      return null;
  }
};

// Renderizar diferentes tipos de selo/emblema
export const renderBadge = (style: any, position = 'center') => {
  switch (style.badgeType) {
    case 'seal':
      return (
        <div className={`
          ${position === 'center' ? 'absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2' : ''}
          ${position === 'bottom' ? 'mx-auto my-4' : ''}
        `}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            border: `2px solid ${style.badgeColor}`,
            backgroundColor: style.badgeColor,
            opacity: 0.8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <div style={{
              width: '70px',
              height: '70px',
              borderRadius: '50%',
              border: `1px solid white`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '8px',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              textAlign: 'center',
            }}>
              Certificado<br/>Oficial
            </div>
          </div>
        </div>
      );
    case 'university':
      return (
        <div className={`
          ${position === 'center' ? 'absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2' : ''}
          ${position === 'bottom' ? 'mx-auto my-4' : ''}
        `}>
          <div style={{
            width: '80px',
            height: '80px',
            backgroundImage: 'url("/decorations/university-seal.png")',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            filter: `sepia(1) hue-rotate(${style.accentColor === '#1e3a8a' ? '0deg' : '180deg'})`,
          }}></div>
        </div>
      );
    case 'ribbon':
      return (
        <div className={`
          ${position === 'left' ? 'absolute top-24 left-[-20px]' : ''}
          ${position === 'right' ? 'absolute top-24 right-[-20px]' : ''}
          ${position === 'bottom' ? 'mx-auto my-4' : ''}
        `}>
          <div style={{
            width: '60px',
            height: '80px',
            backgroundImage: 'url("/decorations/ribbon.png")',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            filter: `sepia(1) hue-rotate(${style.accentColor === '#5a5a42' ? '0deg' : '180deg'})`,
          }}></div>
        </div>
      );
    case 'modern':
      return (
        <div className={`
          ${position === 'center' ? 'absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2' : ''}
          ${position === 'bottom' ? 'mx-auto my-4' : ''}
        `}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '10px',
            backgroundColor: style.badgeColor,
            opacity: 0.9,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: 'rotate(45deg)',
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '1px solid white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '16px',
              transform: 'rotate(-45deg)',
            }}>
              A
            </div>
          </div>
        </div>
      );
    case 'corporate':
      return (
        <div className={`
          ${position === 'center' ? 'absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2' : ''}
          ${position === 'bottom' ? 'mx-auto my-4' : ''}
        `}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '10%',
            border: `2px solid ${style.badgeColor}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '5px',
          }}>
            <div style={{
              width: '100%',
              height: '100%',
              border: `1px solid ${style.badgeColor}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: style.badgeColor,
              fontSize: '16px',
              fontWeight: 'bold',
            }}>
              AC
            </div>
          </div>
        </div>
      );
    default:
      return null;
  }
};

// Template comum para ambos os tipos
export const CertificateTemplateWrapper = ({ children, style }: { children: React.ReactNode, style: any }) => (
  <div className="certificate-a4-landscape" style={{
    position: 'relative',
    width: '29.7cm', // Largura A4 paisagem
    height: '21cm', // Altura A4 paisagem
    backgroundColor: 'white',
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
    overflow: 'hidden',
    padding: style.border.includes('double') ? '8px' : '1.5cm',
    border: style.border,
    backgroundImage: style.background.includes('url') ? style.background : 'none',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundColor: style.background,
    fontFamily: style.fontFamily,
    color: style.textColor,
  }}>
    {renderCorners(style)}
    <div className="certificate-content" style={{
      position: 'relative',
      height: '100%',
      padding: style.border.includes('double') ? '1.2cm' : '0',
    }}>
      {children}
    </div>
  </div>
);