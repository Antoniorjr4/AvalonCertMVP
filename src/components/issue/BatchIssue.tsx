// src/components/issue/BatchIssue.tsx
import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import * as XLSX from 'xlsx';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useContract } from '@/hooks/useContract';
import { verifyDataIntegrity } from '@/lib/ai/gemini-service';
import { 
  Loader2, 
  AlertTriangle, 
  Check, 
  Copy, 
  ExternalLink, 
  FileSpreadsheet 
} from 'lucide-react';

// Interfaces de Eventos
interface EventArgs {
  numericId: string;
  alphanumericId: string;
  certificateType: string;
  category: string;
  issuer: string;
  timestamp: number;
  batchId: number;
}

interface BatchEventArgs {
  batchId: number;
  issuer: string;
  numericIds: string[];
  alphanumericIds: string[];
  certificateType: string;
  category: string;
  timestamp: number;
}

interface ContractEvent<T = EventArgs | BatchEventArgs> {
  event: string;
  args?: T;
}

interface BatchCertificate {
  alphanumericId: string;
  certificateType: string;
  category: string;
  additionalData: string;
}

interface ValidationResult {
  [key: number]: string[];
}

interface EmissionLog {
  type: 'individual' | 'batch';
  numericId?: string;
  alphanumericId?: string;
  certificateType: string;
  category: string;
  issuer: string;
  timestamp: number;
  batchId?: number;
  transactionHash: string;
  numericIds?: string[];
  alphanumericIds?: string[];
}

export function BatchIssue() {
  const { contractManager } = useContract();
  const [batchSize, setBatchSize] = useState<number>(0);
  const [logType, setLogType] = useState<'individual' | 'batch'>('individual');
  const [certificates, setCertificates] = useState<BatchCertificate[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [isEmitting, setIsEmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationResults, setValidationResults] = useState<ValidationResult>({});
  const [logs, setLogs] = useState<EmissionLog[]>([]);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [isUserInitiated, setIsUserInitiated] = useState(false);

  const handleCopyToClipboard = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleOpenPolygonScan = (hash: string) => {
    window.open(`https://polygonscan.com/tx/${hash}`, '_blank');
  };

  const handleBatchSizeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (batchSize > 0 && batchSize <= 50) {
      const emptyCertificates = Array(batchSize).fill({
        alphanumericId: '',
        certificateType: '',
        category: '',
        additionalData: ''
      });
      setCertificates(emptyCertificates);
    } else {
      setError('A quantidade deve ser entre 1 e 50 certificados');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsReadingFile(true);
      try {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data);
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json<any>(worksheet);

        if (jsonData.length > 50) {
          throw new Error('O arquivo contém mais de 50 certificados');
        }

        const formattedData = jsonData.map((row): BatchCertificate => ({
          alphanumericId: row.alphanumericId?.toString() || '',
          certificateType: row.certificateType?.toString() || '',
          category: row.category?.toString() || '',
          additionalData: row.additionalData?.toString() || ''
        }));

        setCertificates(formattedData);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Erro ao processar arquivo');
        setCertificates([]);
      } finally {
        setIsReadingFile(false);
      }
    }
  };

  const downloadTemplate = () => {
    const template = [
      {
        alphanumericId: 'CERT2025001',
        certificateType: 'Graduação',
        category: 'Nome do Aluno',
        additionalData: 'Dados Adicionais'
      }
    ];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'template_certificados.xlsx');
  };

  const handleCertificateChange = (index: number, field: keyof BatchCertificate, value: string) => {
    const newCertificates = [...certificates];
    newCertificates[index] = {
      ...newCertificates[index],
      [field]: value
    };
    setCertificates(newCertificates);
  };

  const validateBatch = async () => {
    setIsValidating(true);
    setValidationResults({});
    const newValidationResults: ValidationResult = {};
    
    try {
      for (let i = 0; i < certificates.length; i++) {
        const cert = certificates[i];
        const validation = await validateCertificateData(cert);
        if (!validation.isValid) {
          newValidationResults[i] = validation.errors;
        }
      }
      
      setValidationResults(newValidationResults);
      return Object.keys(newValidationResults).length === 0;
    } catch (error) {
      setError('Erro na validação do lote');
      return false;
    } finally {
      setIsValidating(false);
    }
  };

  const handleBatchSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    // Verificação de segurança para garantir que essa função está sendo chamada intencionalmente
    if (!e && !isUserInitiated) {
      console.warn('Tentativa de submissão não iniciada pelo usuário foi bloqueada');
      return;
    }
    
    // Resetar o flag depois de usar
    setIsUserInitiated(false);
    
    if (!contractManager) {
      setError('Carteira não conectada');
      return;
    }

    setIsEmitting(true);
    setError(null);

    try {
      const isValid = await validateBatch();
      if (!isValid) {
        throw new Error('Existem certificados inválidos no lote');
      }

      // Chamada corrigida com assinatura correta
      const tx = await contractManager.issueBatchCertificates(
        certificates, // Agora passando o array de objetos Certificate
        logType === 'individual'
      );

      const receipt = await tx.wait();
      const newLogs: EmissionLog[] = [];

      // Type guards com verificações rigorosas
      const isIndividualEvent = (e: any): e is ContractEvent<EventArgs> => {
        return e.event === 'CertificateIssued' && 
               e.args !== undefined &&
               typeof e.args.numericId !== 'undefined';
      };

      const isBatchEvent = (e: any): e is ContractEvent<BatchEventArgs> => {
        return e.event === 'CertificatesBatchIssued' && 
               e.args !== undefined &&
               Array.isArray(e.args.numericIds);
      };

      if (logType === 'individual') {
        const individualEvents = (receipt.events || [])
          .filter(isIndividualEvent);

        individualEvents.forEach((event) => {
          if (event.args) {
            newLogs.push({
              type: 'individual',
              numericId: event.args.numericId.toString(),
              alphanumericId: event.args.alphanumericId,
              certificateType: event.args.certificateType,
              category: event.args.category,
              issuer: event.args.issuer,
              timestamp: Number(event.args.timestamp),
              batchId: Number(event.args.batchId),
              transactionHash: tx.hash
            });
          }
        });
      } else {
        const batchEvent = (receipt.events || [])
          .find(isBatchEvent);

        if (batchEvent?.args) {
          newLogs.push({
            type: 'batch',
            batchId: Number(batchEvent.args.batchId),
            issuer: batchEvent.args.issuer,
            numericIds: batchEvent.args.numericIds.map((id: string) => id.toString()),
            alphanumericIds: batchEvent.args.alphanumericIds,
            certificateType: batchEvent.args.certificateType,
            category: batchEvent.args.category,
            timestamp: Number(batchEvent.args.timestamp),
            transactionHash: tx.hash
          });
        }
      }

      setLogs(prev => [...newLogs, ...prev]);
      setCertificates([]);
      setBatchSize(0);
    } catch (err: any) {
      console.error('Erro ao emitir lote:', err);
      setError(err.message || 'Erro ao emitir certificados');
    } finally {
      setIsEmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="manual" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="manual">Preenchimento Manual</TabsTrigger>
          <TabsTrigger value="excel">Importar Excel</TabsTrigger>
        </TabsList>

        <TabsContent value="manual">
          <Card>
            <CardContent className="pt-6">
              {certificates.length === 0 ? (
                <form onSubmit={handleBatchSizeSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="batchSize">Quantidade de Certificados (máx. 50)</Label>
                    <Input
                      id="batchSize"
                      type="number"
                      min="1"
                      max="50"
                      value={batchSize}
                      onChange={(e) => setBatchSize(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Tipo de Log</Label>
                    <div className="flex space-x-4">
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="individual"
                          value="individual"
                          checked={logType === 'individual'}
                          onChange={(e) => setLogType(e.target.value as 'individual' | 'batch')}
                        />
                        <Label htmlFor="individual">Log Individual</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="batch"
                          value="batch"
                          checked={logType === 'batch'}
                          onChange={(e) => setLogType(e.target.value as 'individual' | 'batch')}
                        />
                        <Label htmlFor="batch">Log em Massa</Label>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {logType === 'individual' 
                        ? 'Log individual: Gera eventos separados para cada certificado (mais detalhado, mais gas)' 
                        : 'Log em massa: Gera um único evento para todo o lote (mais econômico, menos detalhado)'}
                    </p>
                  </div>
                  <Button type="submit">Continuar</Button>
                </form>
              ) : (
                <form onSubmit={(e) => {
                  setIsUserInitiated(true);
                  handleBatchSubmit(e);
                }} className="space-y-4">
                  <div className="grid gap-4">
                    {certificates.map((cert, index) => (
                      <Card key={index}>
                        <CardHeader>
                          <CardTitle>Certificado {index + 1}</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>ID/Matrícula *</Label>
                              <Input
                                value={cert.alphanumericId}
                                onChange={(e) => handleCertificateChange(index, 'alphanumericId', e.target.value)}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Tipo *</Label>
                              <Input
                                value={cert.certificateType}
                                onChange={(e) => handleCertificateChange(index, 'certificateType', e.target.value)}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Nome/Categoria *</Label>
                              <Input
                                value={cert.category}
                                onChange={(e) => handleCertificateChange(index, 'category', e.target.value)}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Dados Extras</Label>
                              <Input
                                value={cert.additionalData}
                                onChange={(e) => handleCertificateChange(index, 'additionalData', e.target.value)}
                              />
                            </div>
                          </div>
                          {validationResults[index] && (
                            <Alert variant="destructive">
                              <AlertTriangle className="h-4 w-4" />
                              <AlertDescription>
                                <ul className="list-disc list-inside">
                                  {validationResults[index].map((error, i) => (
                                    <li key={i}>{error}</li>
                                  ))}
                                </ul>
                              </AlertDescription>
                            </Alert>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <div className="flex justify-end space-x-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => {
                        setCertificates([]);
                        setValidationResults({});
                      }}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={validateBatch}
                      disabled={isValidating}
                    >
                      {isValidating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Validando...
                        </>
                      ) : (
                        "Validar Lote"
                      )}
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={isEmitting || isValidating}>
                      {isEmitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Emitindo...
                        </>
                      ) : (
                        "Emitir Lote"
                      )}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="excel">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="space-y-1">
                      <h3 className="font-medium">Template Excel</h3>
                      <p className="text-sm text-muted-foreground">
                        Baixe o template e preencha com seus dados
                      </p>
                    </div>
                    <Button onClick={downloadTemplate} variant="outline">
                      <FileSpreadsheet className="mr-2 h-4 w-4" />
                      Baixar Template
                    </Button>
                  </div>

                  <Input
                    id="file"
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileUpload}
                    disabled={isReadingFile}
                  />                  

                  <div className="space-y-2">
                    <Label>Tipo de Log</Label>
                    <div className="flex space-x-4">
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="individual-excel"
                          value="individual"
                          checked={logType === 'individual'}
                          onChange={(e) => setLogType(e.target.value as 'individual' | 'batch')}
                        />
                        <Label htmlFor="individual-excel">Log Individual</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="batch-excel"
                          value="batch"
                          checked={logType === 'batch'}
                          onChange={(e) => setLogType(e.target.value as 'individual' | 'batch')}
                        />
                        <Label htmlFor="batch-excel">Log em Massa</Label>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {logType === 'individual' 
                        ? 'Log individual: Gera eventos separados para cada certificado (mais detalhado, mais gas)' 
                        : 'Log em massa: Gera um único evento para todo o lote (mais econômico, menos detalhado)'}
                    </p>
                  </div>

                  <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="file">Arquivo Excel</Label>
                    <Input
                      id="file"
                      type="file"
                      accept=".xlsx,.xls"
                      onChange={handleFileUpload}
                    />
                    <p className="text-sm text-muted-foreground">
                      Máximo de 50 certificados por lote
                    </p>
                  </div>

                  {certificates.length > 0 && (
                    <div className="mt-6 space-y-4">
                      <h3 className="font-medium">Preview dos Dados ({certificates.length} certificados)</h3>
                      <div className="overflow-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="bg-muted">
                              <th className="px-4 py-2 text-left">ID/Matrícula</th>
                              <th className="px-4 py-2 text-left">Tipo</th>
                              <th className="px-4 py-2 text-left">Nome/Categoria</th>
                              <th className="px-4 py-2 text-left">Dados Extras</th>
                            </tr>
                          </thead>
                          <tbody>
                            {certificates.slice(0, 5).map((cert, index) => (
                              <tr key={index} className="border-t">
                                <td className="px-4 py-2">{cert.alphanumericId}</td>
                                <td className="px-4 py-2">{cert.certificateType}</td>
                                <td className="px-4 py-2">{cert.category}</td>
                                <td className="px-4 py-2">{cert.additionalData}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {certificates.length > 5 && (
                          <p className="text-sm text-muted-foreground mt-2 text-center">
                            Mostrando 5 de {certificates.length} certificados
                          </p>
                        )}
                      </div>

                      <div className="flex justify-end space-x-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setCertificates([]);
                            setValidationResults({});
                          }}
                        >
                          Cancelar
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={validateBatch}
                          disabled={isValidating}
                        >
                          {isValidating ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Validando...
                            </>
                          ) : (
                            "Validar Lote"
                          )}
                        </Button>
                        <Button
                          type="button"
                          onClick={() => {
                            setIsUserInitiated(true);
                            handleBatchSubmit();
                          }}
                          disabled={isEmitting || isValidating}
                        >
                          {isEmitting ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Emitindo...
                            </>
                          ) : (
                            "Emitir Lote"
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {error && (
        <Alert variant="destructive" className="mt-4">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {logs.length > 0 && (
        <div className="mt-6">
          <h3 className="text-xl font-semibold mb-4">Logs de Emissão</h3>
          <div className="space-y-4">
            {logs.map((log, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg">
                    {log.type === 'batch' ? (
                      `Lote #${log.batchId}`
                    ) : (
                      `Certificado Individual #${log.numericId}`
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {log.type === 'batch' ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Tipo de Certificado</Label>
                          <p className="text-sm text-muted-foreground">{log.certificateType}</p>
                        </div>
                        <div>
                          <Label>Quantidade</Label>
                          <p className="text-sm text-muted-foreground">
                            {log.alphanumericIds?.length || 0} certificados
                          </p>
                        </div>
                      </div>
                      <div>
                        <Label>IDs no Lote</Label>
                        <div className="mt-2 space-y-2">
                          {log.alphanumericIds?.map((id, i) => (
                            <div key={i} className="flex justify-between items-center bg-muted p-2 rounded">
                              <span className="text-sm">{id}</span>
                              <span className="text-sm text-muted-foreground">
                                #{log.numericIds?.[i]}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>ID Alfanumérico</Label>
                        <p className="text-sm text-muted-foreground">{log.alphanumericId}</p>
                      </div>
                      <div>
                        <Label>ID Numérico</Label>
                        <p className="text-sm text-muted-foreground">#{log.numericId}</p>
                      </div>
                      <div>
                        <Label>Tipo</Label>
                        <p className="text-sm text-muted-foreground">{log.certificateType}</p>
                      </div>
                      <div>
                        <Label>Nome/Categoria</Label>
                        <p className="text-sm text-muted-foreground">{log.category}</p>
                      </div>
                    </div>
                  )}
                  <div className="mt-4 pt-4 border-t flex justify-between items-center">
                    <div className="text-sm text-muted-foreground">
                      Emitido em: {format(log.timestamp * 1000, 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopyToClipboard(log.transactionHash)}
                      >
                        {copiedHash === log.transactionHash ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenPolygonScan(log.transactionHash)}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}