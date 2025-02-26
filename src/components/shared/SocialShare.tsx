// src/components/shared/SocialShare.tsx
import { Button } from "@/components/ui/button";
import { Linkedin, Twitter, Facebook, Link2 } from "lucide-react";
import { useState } from "react";

interface SocialShareProps {
  certificate: {
    alphanumericId: string;
    certificateType: string;
    category: string;
    timestamp: number;
  };
  className?: string;
}

export function SocialShare({ certificate, className = "" }: SocialShareProps) {
  const [copied, setCopied] = useState(false);

  // Criar URL de verificação
  const verificationUrl = `${window.location.origin}/verify/${certificate.alphanumericId}`;
  
  // Texto para compartilhamento
  const shareText = `Confira meu certificado de ${certificate.certificateType} emitido pela AvalonCert! 🎓`;
  
  // URLs de compartilhamento
  const shareUrls = {
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(verificationUrl)}&summary=${encodeURIComponent(shareText)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(verificationUrl)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(verificationUrl)}&quote=${encodeURIComponent(shareText)}`
  };

  const handleShare = (platform: keyof typeof shareUrls) => {
    window.open(shareUrls[platform], '_blank', 'width=600,height=600');
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(verificationUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Erro ao copiar:', err);
    }
  };

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => handleShare('linkedin')}
        className="flex items-center gap-2"
      >
        <Linkedin className="h-4 w-4" />
        LinkedIn
      </Button>

      <Button
        variant="secondary"
        size="sm"
        onClick={() => handleShare('twitter')}
        className="flex items-center gap-2"
      >
        <Twitter className="h-4 w-4" />
        Twitter
      </Button>

      <Button
        variant="secondary"
        size="sm"
        onClick={() => handleShare('facebook')}
        className="flex items-center gap-2"
      >
        <Facebook className="h-4 w-4" />
        Facebook
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={copyToClipboard}
        className="flex items-center gap-2"
      >
        <Link2 className="h-4 w-4" />
        {copied ? 'Copiado!' : 'Copiar Link'}
      </Button>
    </div>
  );
}