// src/components/verify/VerifyView.tsx
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { QrScanner } from './QrScanner';
import { PhotoVerification } from './PhotoVerification';
import { ManualComparison } from './ManualComparison';
import { IntegrityVerdict } from './IntegrityVerdict'; // Novo componente
import { FraudDetection } from './FraudDetection'; // Novo componente
import { ContractManager } from '@/lib/blockchain/contract-manager';
import { verifyDataIntegrity } from '@/lib/ai/gemini-service';
import { ethers } from 'ethers';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CertificateService } from "@/lib/services/certificate-service";
import { CertificatePdfGenerator } from "@/components/shared/CertificatePdfGenerator";
import { 
  Loader2, 
  AlertTriangle, 
  CheckCircle2, 
  Shield, 
  Copy, 
  ExternalLink, 
  QrCode, 
  Download 
} from 'lucide-react';
import { SocialShare } from "@/components/shared/SocialShare";
import { Badge } from "@/components/ui/badge";
import { QRCodeSection as CertificateQRCode } from "@/components/shared/QRCodeSection";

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
  transactionHash?: string;
  fraudDetection?: {
    signsOfFraud: string[];
    confidenceLevel: number;
  };
}

export function VerifyView() {
  const [certificateId, setCertificateId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [integrityCheck, setIntegrityCheck] = useState<any | null>(null);
  const [selectedTab, setSelectedTab] = useState('manual');
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
      
      // NOVA PARTE - Buscar eventos para encontrar o hash da transação
      const events = await contractManager.getCertificateEvents(data.issuer);
      let transactionHash = '';
      
      // Buscar o evento que corresponde a este certificado
      for (const event of events) {
        if (event.numericId === certificateId) {
          transactionHash = event.transactionHash || '';
          break;
        }
      }
      
      const verificationResult = {
        ...data,
        numericId: certificateId,
        transactionHash // Adicionar o hash da transação aqui
      };
      
      // Execute a verificação de integridade básica
      const integrityResult = await verifyDataIntegrity(
        verificationResult,
        { category: verificationResult.category }
      );
      
      // Atualiza o resultado com os dados da detecção de fraude
      setResult({
        ...verificationResult,
        fraudDetection: integrityResult.fraudDetection
      });
      
      // Armazena apenas o integrity check
      setIntegrityCheck(integrityResult.integrityCheck);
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

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Função auxiliar para formatar dados adicionais
  const formatAdditionalData = (data?: string) => {
    if (!data) return null;
    
    try {
      // Tentando encontrar JSON no texto
      const jsonRegex = /(\{.*\})/;
      const jsonMatch = data.match(jsonRegex);
      
      if (jsonMatch) {
        const parsedData = JSON.parse(jsonMatch[0]);
        
        return (
          <div className="space-y-2">
            {parsedData.courseName && (
              <div>
                <span className="font-medium">Curso/Certificação:</span> {parsedData.courseName}
              </div>
            )}
            {parsedData.institutionName && (
              <div>
                <span className="font-medium">Instituição:</span> {parsedData.institutionName}
              </div>
            )}
            {parsedData.completionDate && (
              <div>
                <span className="font-medium">Data de Conclusão:</span> {
                  new Date(parsedData.completionDate).toLocaleDateString('pt-BR')
                }
              </div>
            )}
            {parsedData.additionalText && (
              <div>
                <span className="font-medium">Informações Adicionais:</span> {parsedData.additionalText}
              </div>
            )}
          </div>
        );
      }
    } catch (e) {
      console.error("Erro ao analisar dados adicionais:", e);
    }
    
    // Se não for JSON ou se houver erro, mostrar o texto como está
    return (
      <div className="whitespace-pre-wrap break-words">
        {data}
      </div>
    );
  };

  const renderVerificationResult = () => {
    if (!result) return null;
    
    return (
      <Card className="mt-6 overflow-hidden">
        <CardHeader className={`${result.isValid ? 'bg-green-50' : 'bg-red-50'} pb-4`}>
          <CardTitle className="flex items-center space-x-3">
            {result.isValid ? (
              <>
                <CheckCircle2 className="h-6 w-6 text-green-500" />
                <span className="text-green-700">Certificado Válido</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-6 w-6 text-red-500" />
                <span className="text-red-700">Certificado Inválido</span>
              </>
            )}
            
            <div className="ml-auto">
              <Badge variant={result.isValid ? "success" : "destructive"}>
                {result.isValid ? 'Autêntico' : 'Inválido'}
              </Badge>
            </div>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="p-6 space-y-6">
          {/* QR Code e detalhes de identificação */}
          <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
            <div className="flex-shrink-0">
              <CertificateQRCode
                numericId={result.numericId}
                certificateType={result.certificateType}
                timestamp={result.timestamp}
                size={150}
              />
            </div>
            
            <div className="flex-grow space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-gray-500">ID Numérico</h3>
                  <div className="flex items-center space-x-2">
                    <p className="font-mono text-base">{result.numericId}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(result.numericId)}
                      className="h-6 w-6 p-0"
                    >
                      {copiedId === result.numericId ? 
                        <CheckCircle2 className="h-4 w-4 text-green-500" /> : 
                        <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-gray-500">ID Alfanumérico</h3>
                  <p className="font-mono text-base">{result.alphanumericId}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-gray-500">Tipo de Certificado</h3>
                  <p className="text-base">{result.certificateType}</p>
                </div>
                
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-gray-500">Nome/Categoria</h3>
                  <p className="text-base font-medium">{result.category}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-gray-500">Data de Emissão</h3>
                  <p className="text-base">
                    {format(new Date(result.timestamp * 1000), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                  </p>
                </div>
                
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-gray-500">Emissor</h3>
                  <div className="flex items-center space-x-2">
                    <p className="font-mono text-base">
                      {`${result.issuer.slice(0, 6)}...${result.issuer.slice(-4)}`}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(result.issuer)}
                      className="h-6 w-6 p-0"
                    >
                      {copiedId === result.issuer ? 
                        <CheckCircle2 className="h-4 w-4 text-green-500" /> : 
                        <Copy className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(`https://polygonscan.com/address/${result.issuer}`, '_blank')}
                      className="h-6 w-6 p-0"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Verificação de Integridade */}
          {integrityCheck && (
            <IntegrityVerdict 
              verdict={integrityCheck.verdict || "Verificação concluída."}
              severity={integrityCheck.severityLevel || 'none'}
              differences={integrityCheck.differences}
            />
          )}
          
          {/* Componente de detecção de fraude */}
          {result.fraudDetection && result.fraudDetection.signsOfFraud.length > 0 && (
            <FraudDetection 
              signsOfFraud={result.fraudDetection.signsOfFraud} 
              confidenceLevel={result.fraudDetection.confidenceLevel} 
            />
          )}
          
          {/* Dados Adicionais */}
          {result.additionalData && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-gray-500">Dados Adicionais</h3>
              <div className="bg-gray-50 p-4 rounded-lg border text-sm">
                {formatAdditionalData(result.additionalData)}
              </div>
            </div>
          )}
        </CardContent>
        
        <CardFooter className="p-4 bg-gray-50 border-t gap-4 flex flex-wrap">
          {result.transactionHash && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(`https://polygonscan.com/tx/${result.transactionHash}`, '_blank')}
              className="flex items-center"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Ver na Polygon
            </Button>
          )}
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              // Função para gerar QR code e compartilhar
              if (navigator.share) {
                navigator.share({
                  title: 'Certificado Digital',
                  text: `Verificar certificado: ${result.certificateType} para ${result.category}`,
                  url: `https://app.avaloncert.com.br/verify/${result.numericId}`
                });
              }
            }}
            className="flex items-center"
          >
            <QrCode className="h-4 w-4 mr-2" />
            Compartilhar
          </Button>
          
          <Button
  variant="outline"
  size="sm"
  onClick={() => {
    if (result) {
      // Exatamente o mesmo método usado no HistoryView
      CertificateService.generatePDF(result, result.transactionHash);
    }
  }}
  className="flex items-center"
>
  <Download className="h-4 w-4 mr-2" />
  Download PDF
</Button>
        </CardFooter>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">Verificar Certificado</h2>
      <Tabs defaultValue="manual" value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="manual">Verificação Manual</TabsTrigger>
          <TabsTrigger value="qr">Ler QR Code</TabsTrigger>
          <TabsTrigger value="photo">Verificação por Foto</TabsTrigger>
        </TabsList>
        <TabsContent value="manual">
          <Card>
            <CardHeader>
              <CardTitle>Verificação por ID</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleManualVerify} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="certificateId">ID Numérico do Certificado</Label>
                  <div className="flex gap-2">
                    <Input
                      id="certificateId"
                      placeholder="Digite o ID numérico do certificado (ex: 1000000000001)"
                      value={certificateId}
                      onChange={(e) => setCertificateId(e.target.value)}
                      className="flex-grow"
                    />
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
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Este é o ID numérico gerado pelo contrato, não o ID alfanumérico do documento
                </p>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="qr">
          <Card>
            <CardHeader>
              <CardTitle>Leitura de QR Code</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-6">
                <div className="bg-gray-50 p-6 rounded-lg border border-dashed">
                  <p className="text-sm text-gray-600 mb-4">
                    Posicione o QR Code do certificado na frente da câmera para verificação automática
                  </p>
                  <QrScanner onResult={handleQrCodeScan} />
                </div>
                <p className="text-sm text-muted-foreground">
                  Certifique-se de ter permissão de câmera habilitada no seu navegador
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="photo">
          <Card>
            <CardHeader>
              <CardTitle>Verificação por Foto</CardTitle>
            </CardHeader>
            <CardContent>
              {result ? (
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
                        
                        // Atualiza o integrity check
                        setIntegrityCheck(photoValidation.integrityCheck);
                        
                        // Atualiza também o fraudDetection no resultado
                        setResult(prev => {
                          if (!prev) return prev;
                          return {
                            ...prev,
                            fraudDetection: photoValidation.fraudDetection
                          };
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
                  blockchainData={result}
                />
              ) : (
                <div className="text-center p-6">
                  <div className="bg-gray-50 p-8 rounded-lg border border-dashed mb-4">
                    <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-3" />
                    <h3 className="text-lg font-medium mb-2">Certificado não verificado</h3>
                    <p className="text-gray-600">
                      Por favor, verifique um certificado primeiro utilizando o ID numérico ou QR Code 
                      antes de usar a verificação por foto.
                    </p>
                  </div>
                  <Button 
                    onClick={() => setSelectedTab('manual')}
                    variant="outline"
                  >
                    Ir para Verificação Manual
                  </Button>
                </div>
              )}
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
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Comparação Manual</CardTitle>
              </CardHeader>
              <CardContent>
                <ManualComparison blockchainData={result} />
              </CardContent>
            </Card>
          </div>
          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Compartilhar Certificado</CardTitle>
              </CardHeader>
              <CardContent>
                <SocialShare certificate={result} />
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}