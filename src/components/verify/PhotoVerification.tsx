// src/components/verify/PhotoVerification.tsx
import { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, Upload, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";

interface PhotoVerificationProps {
  onPhotoSelect: (photo: File) => void;
  className?: string;
}

export function PhotoVerification({ onPhotoSelect, className = "" }: PhotoVerificationProps) {
  const [mode, setMode] = useState<'upload' | 'camera'>('upload');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      onPhotoSelect(file);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
    } catch (err) {
      console.error('Erro ao acessar câmera:', err);
    }
  };

  const takePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], 'photo.jpg', { type: 'image/jpeg' });
          setPhotoPreview(canvas.toDataURL('image/jpeg'));
          onPhotoSelect(file);
        }
      }, 'image/jpeg');

      // Para a câmera
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    }
  };

  const resetPhoto = () => {
    setPhotoPreview(null);
    if (mode === 'camera') {
      startCamera();
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Verificação por Foto</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Seleção de modo */}
          <div className="flex gap-2">
            <Button
              variant={mode === 'upload' ? 'default' : 'outline'}
              onClick={() => setMode('upload')}
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>
            <Button
              variant={mode === 'camera' ? 'default' : 'outline'}
              onClick={() => {
                setMode('camera');
                startCamera();
              }}
            >
              <Camera className="h-4 w-4 mr-2" />
              Câmera
            </Button>
          </div>

          {/* Área de foto */}
          <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
            {mode === 'upload' && !photoPreview && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <Upload className="h-8 w-8 text-muted-foreground" />
              </div>
            )}

            {mode === 'camera' && !photoPreview && (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
            )}

            {photoPreview && (
              <img
                src={photoPreview}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {/* Botões de ação */}
          <div className="flex justify-end gap-2">
            {photoPreview ? (
              <Button onClick={resetPhoto} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Nova Foto
              </Button>
            ) : mode === 'camera' && (
              <Button onClick={takePhoto}>
                <Camera className="h-4 w-4 mr-2" />
                Capturar
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}