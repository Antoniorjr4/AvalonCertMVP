// src/components/verify/PhotoVerification.tsx
import { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, Upload, RefreshCw, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { verifyDataIntegrity } from '@/lib/ai/gemini-service';

interface PhotoVerificationProps {
  onPhotoSelect: (photo: File) => void;
  blockchainData: {
    alphanumericId: string;
    certificateType: string;
    category: string;
    additionalData?: string;
  };
  className?: string;
}

export function PhotoVerification({ onPhotoSelect, blockchainData, className = "" }: PhotoVerificationProps) {
  const [mode, setMode] = useState<'upload' | 'camera'>('upload');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        setPhotoPreview(base64);
        await verifyPhoto(file, base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const verifyPhoto = async (file: File, base64: string) => {
    setIsVerifying(true);
    try {
      onPhotoSelect(file);
      const result = await verifyDataIntegrity(blockchainData, {
        category: blockchainData.category,
        photo: base64
      });
      setVerificationResult(result);
    } catch (error) {
      console.error("Erro na verificação da foto:", error);
      setVerificationResult({
        isValid: false,
        errors: ["Ocorreu um erro durante a verificação da foto."],
        suggestions: ["Por favor, tente novamente ou entre em contato com o suporte."]
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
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
          const base64 = canvas.toDataURL('image/jpeg');
          setPhotoPreview(base64);
          verifyPhoto(file, base64);
        }
      }, 'image/jpeg');
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    }
  };

  const resetPhoto = () => {
    setPhotoPreview(null);
    setVerificationResult(null);
    if (mode === 'camera') {
      startCamera();
    }
  };

  const renderVerificationResult = () => {
    if (!verificationResult) return null;

    return (
      <Alert variant={verificationResult.isValid ? "default" : "destructive"} className="mt-4">
        <AlertTitle className="flex items-center font-medium">
          {verificationResult.isValid ? (
            <CheckCircle className="h-4 w-4 mr-2" />
          ) : (
            <AlertTriangle className="h-4 w-4 mr-2" />
          )}
          {verificationResult.isValid ? "Verificação Bem-Sucedida" : "Verificação Falhou"}
        </AlertTitle>
        <AlertDescription className="mt-2">
          {verificationResult.isValid ? (
            <p className="text-green-700">O certificado foi verificado com sucesso e parece autêntico.</p>
          ) : (
            <div className="space-y-2">
              <p className="text-red-700">Foram detectados os seguintes problemas:</p>
              <ul className="list-disc pl-5 mt-2 text-sm">
                {verificationResult.errors.map((error: string, index: number) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          )}
          {verificationResult.integrityCheck && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="font-medium text-gray-700">Verificação de Integridade:</p>
              <p className="text-sm mt-1">
                {verificationResult.integrityCheck.dataMatches 
                  ? "Os dados correspondem ao registrado na blockchain." 
                  : "Há discrepâncias entre os dados da foto e o registro na blockchain."}
              </p>
              {verificationResult.integrityCheck.differences.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm font-medium">Diferenças encontradas:</p>
                  <ul className="list-disc pl-5 mt-1 text-sm">
                    {verificationResult.integrityCheck.differences.map((diff: string, index: number) => (
                      <li key={index}>{diff}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
          {verificationResult.fraudDetection && verificationResult.fraudDetection.signsOfFraud.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="font-medium text-amber-700">Sinais de possível fraude:</p>
              <ul className="list-disc pl-5 mt-1 text-sm">
                {verificationResult.fraudDetection.signsOfFraud.map((sign: string, index: number) => (
                  <li key={index}>{sign}</li>
                ))}
              </ul>
              <p className="text-xs mt-2 text-gray-500">
                Nível de confiança da análise: {Math.round(verificationResult.fraudDetection.confidenceLevel * 100)}%
              </p>
            </div>
          )}
        </AlertDescription>
      </Alert>
    );
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Verificação por Foto</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="flex gap-2 mb-4">
            <Button
              variant={mode === 'upload' ? 'default' : 'outline'}
              onClick={() => setMode('upload')}
              className="flex-1"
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
              className="flex-1"
            >
              <Camera className="h-4 w-4 mr-2" />
              Câmera
            </Button>
          </div>
          
          <div className="relative aspect-video bg-gray-50 rounded-lg overflow-hidden border">
            {mode === 'upload' && !photoPreview && (
              <div 
                className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer"
                onClick={triggerFileInput}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Upload className="h-12 w-12 text-gray-400 mb-4" />
                <span className="text-gray-500 text-center px-4">
                  Clique para fazer upload de uma foto do certificado
                </span>
                <p className="text-xs text-gray-400 mt-2">
                  Formatos aceitos: JPG, PNG, HEIC
                </p>
              </div>
            )}
            
            {mode === 'camera' && !photoPreview && (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                  <Button 
                    onClick={takePhoto}
                    size="sm"
                    className="bg-white text-black hover:bg-gray-100 border"
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    Capturar
                  </Button>
                </div>
              </>
            )}
            
            {photoPreview && (
              <div className="relative">
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="w-full h-full object-contain"
                />
                {isVerifying && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                    <div className="bg-white p-4 rounded-lg flex flex-col items-center">
                      <Loader2 className="h-8 w-8 text-blue-500 animate-spin mb-2" />
                      <span className="text-sm font-medium">Analisando imagem...</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          
          {isVerifying && (
            <div className="text-center text-sm text-gray-500">
              Verificando foto do certificado...
            </div>
          )}
          
          {verificationResult && renderVerificationResult()}
          
          <div className="flex justify-end gap-2">
            {photoPreview ? (
              <Button onClick={resetPhoto} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Nova Verificação
              </Button>
            ) : null}
          </div>
          
          <div className="text-xs text-gray-500 border-t pt-4 mt-2">
            <p>
              <strong>Nota:</strong> A verificação por foto utiliza inteligência artificial para detectar 
              possíveis fraudes ou inconsistências. Para um resultado mais preciso, use uma foto 
              com boa iluminação e sem reflexos.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}