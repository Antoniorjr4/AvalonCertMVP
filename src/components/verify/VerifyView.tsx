// src/components/verify/VerifyView.tsx
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { QrScanner } from './QrScanner';
import { PhotoVerification } from './PhotoVerification';
import { ManualComparison } from './ManualComparison';
import { ContractManager } from '@/lib/blockchain/contract-manager';
import { verifyDataIntegrity } from '@/lib/ai/mistral-service';
import { ethers } from 'ethers';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Loader2, AlertTriangle, CheckCircle2, Shield } from 'lucide-react';
import { SocialShare } from "@/components/shared/SocialShare";

interface VerificationResult {
  alphanumericId: string;
  certificateType: string;
  category: string;
  additionalData: string;
  timestamp: number;
  isValid: boolean;
  issuer: string;
  batchId: number;
  numericId: string;
}

interface IntegrityCheck {
  dataMatches: boolean;
  differences: string[];
}

export function VerifyView() {
  const [certificateId, setCertificateId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [integrityCheck, setIntegrityCheck] = useState<IntegrityCheck | null>(null);

  const handleManualVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certificateId) return;

    setIsLoading(true);
    setError(null);
    setResult(null);
    setIntegrityCheck(null);

    try {
      const provider = new ethers.providers.JsonRpcProvider('https://polygon-rpc.com');
      const signer = provider.getSigner();
      const contractManager = new ContractManager(provider, signer);
      
      const data = await contractManager.verifyCertificate(certificateId);
      const verificationResult = {
        ...data,
        numericId: certificateId
      };
      setResult(verificationResult);

      const integrityResult = await verifyDataIntegrity(
        verificationResult,
        { category: verificationResult.category }
      );

      setIntegrityCheck({
        dataMatches: integrityResult.integrityCheck?.dataMatches || false,
        differences: integrityResult.integrityCheck?.differences || []
      });

    } catch (err: any) {
      console.error('Erro ao verificar certificado:', err);
      setError('Certificado não encontrado ou ID inválido');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQrCodeScan = async (decodedText: string) => {
    try {
      const data = JSON.parse(decodedText);
      if (!data.numericId) {
        throw new Error('QR Code inválido: ID numérico não encontrado');
      }
      setCertificateId(data.numericId.toString());
      handleManualVerify(new Event('submit') as any);
    } catch (err) {
      setError('QR Code inválido ou mal formatado');
    }
  };

  const renderVerificationResult = () => {
    if (!result) return null;

    return (
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            {result.isValid ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <span className="text-green-600">Certificado Válido</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-5 w-5 text-red-500" />
                <span className="text-red-600">Certificado Inválido</span>
              </>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {integrityCheck && (
            <div className="bg-gray-50 p-4 rounded-lg border">
              <div className="flex items-center space-x-2 mb-2">
                <Shield className={integrityCheck.dataMatches ? "text-green-500" : "text-amber-500"} />
                <h4 className="font-medium">Verificação de Integridade</h4>
              </div>
              {integrityCheck.differences.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-sm text-amber-600">Diferenças encontradas:</p>
                  <ul className="list-disc list-inside text-sm">
                    {integrityCheck.differences.map((diff, index) => (
                      <li key={index} className="text-gray-600">{diff}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-sm text-green-600">Dados verificados com sucesso. Nenhuma inconsistência encontrada.</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium">ID Numérico</h4>
              <p className="text-sm text-muted-foreground">{result.numericId}</p>
            </div>
            <div>
              <h4 className="font-medium">ID/Matrícula</h4>
              <p className="text-sm text-muted-foreground">{result.alphanumericId}</p>
            </div>
            <div>
              <h4 className="font-medium">Tipo</h4>
              <p className="text-sm text-muted-foreground">{result.certificateType}</p>
            </div>
            <div>
              <h4 className="font-medium">Nome/Categoria</h4>
              <p className="text-sm text-muted-foreground">{result.category}</p>
            </div>
            <div>
              <h4 className="font-medium">Data de Emissão</h4>
              <p className="text-sm text-muted-foreground">
                {format(new Date(result.timestamp * 1000), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
              </p>
            </div>
            <div>
              <h4 className="font-medium">Emissor</h4>
              <p className="text-sm text-muted-foreground">
                {`${result.issuer.slice(0, 6)}...${result.issuer.slice(-4)}`}
              </p>
            </div>
            <div>
              <h4 className="font-medium">Lote</h4>
              <p className="text-sm text-muted-foreground">
                {result.batchId || 'N/A'}
              </p>
            </div>
            {result.additionalData && (
              <div className="col-span-2">
                <h4 className="font-medium">Dados Adicionais</h4>
                <p className="text-sm text-muted-foreground">{result.additionalData}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">Verificar Certificado</h2>

      <Tabs defaultValue="manual" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="manual">Verificação Manual</TabsTrigger>
          <TabsTrigger value="qr">Ler QR Code</TabsTrigger>
          <TabsTrigger value="photo">Verificação por Foto</TabsTrigger>
        </TabsList>
       
        <TabsContent value="manual">
          <Card>
            <CardContent className="pt-6">
              <form onSubmit={handleManualVerify} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="certificateId">ID Numérico do Certificado</Label>
                  <Input
                    id="certificateId"
                    placeholder="Digite o ID numérico do certificado (ex: 1000000000001)"
                    value={certificateId}
                    onChange={(e) => setCertificateId(e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">
                    Este é o ID numérico gerado pelo contrato, não o ID alfanumérico do documento
                  </p>
                </div>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    "Verificar"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="qr">
          <Card>
            <CardContent className="pt-6">
              <QrScanner onResult={handleQrCodeScan} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="photo">
          <Card>
            <CardContent className="pt-6">
              <PhotoVerification
                onPhotoSelect={async (photo) => {
                  if (result && photo) {
                    setIsLoading(true);
                    try {
                      const base64Photo = await new Promise<string>((resolve) => {
                        const reader = new FileReader();
                        reader.onloadend = () => resolve(reader.result as string);
                        reader.readAsDataURL(photo);
                      });

                      const photoValidation = await verifyDataIntegrity(
                        result,
                        { 
                          category: result.category,
                          photo: base64Photo 
                        }
                      );

                      setIntegrityCheck({
                        dataMatches: photoValidation.integrityCheck?.dataMatches || false,
                        differences: photoValidation.integrityCheck?.differences || []
                      });
                    } catch (error) {
                      console.error('Erro na verificação por foto:', error);
                      setError('Erro ao verificar foto. Tente novamente.');
                    } finally {
                      setIsLoading(false);
                    }
                  } else {
                    setError('Por favor, verifique um certificado antes de enviar a foto.');
                  }
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {renderVerificationResult()}

      {result && (
        <>
          <div className="mt-6">
            <h3 className="text-lg font-medium mb-2">Comparação Manual</h3>
            <ManualComparison blockchainData={result} />
          </div>
          
          <div className="mt-4">
            <h3 className="text-lg font-medium mb-2">Compartilhar Certificado</h3>
            <SocialShare certificate={result} />
          </div>
        </>
      )}
    </div>
  );
}