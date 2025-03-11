// src/components/history/HistoryView.tsx
import { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Search, Download, Copy, ExternalLink, Eye, Check, AlertTriangle } from 'lucide-react';
import type { Certificate } from '@/types/certificate';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useContract } from '@/hooks/useContract';
import { useToast } from "@/components/ui/use-toast";
import { CertificatePreview } from "@/components/issue/CertificatePreview";
import { CertificateDetail } from "@/components/shared/CertificateDetail";
import { Badge } from "@/components/ui/badge";
import { CertificateService } from "@/lib/services/certificate-service";

interface HistoryViewProps {
  account: string;
}

export function HistoryView({ account }: HistoryViewProps) {
  const { toast } = useToast();
  const { contractManager } = useContract();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [filteredCertificates, setFilteredCertificates] = useState<Certificate[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [verifyingCertificate, setVerifyingCertificate] = useState(false);
  const [viewingTemplate, setViewingTemplate] = useState<Certificate | null>(null);

  function formatAdditionalDataForDisplay(data?: string): string {
    if (!data) return '';
    
    try {
      const jsonRegex = /(\{.*\})/;
      const jsonMatch = data.match(jsonRegex);
      
      if (jsonMatch) {
        const jsonData = JSON.parse(jsonMatch[0]);
        
        // Criar um resumo mais conciso
        const parts = [];
        
        if (jsonData.courseName) {
          parts.push(`Curso: ${jsonData.courseName}`);
        }
        
        if (jsonData.institutionName) {
          parts.push(`Inst: ${jsonData.institutionName}`);
        }
        
        // Retornar com quebra de linha em vez de pipe
        return parts.join('\n');
      }
    } catch (e) {
      console.error("Erro ao formatar dados adicionais:", e);
    }
    
    // Truncar com quebra de linha se necessário
    if (data.length > 50) {
      return data.substring(0, 50) + '...';
    }
    
    return data;
  }

  function extractTemplateInfo(certificate: any): any {
    const defaultInfo = {
      variation: "1",
      courseName: certificate.certificateType,
      signature: "Emissor Autorizado",
      institutionName: "AvalonCert",
      template: certificate.certificateType?.toLowerCase().includes('diploma') ? 'diploma' :
                certificate.certificateType?.toLowerCase().includes('histórico') ? 'history' :
                certificate.certificateType?.toLowerCase().includes('declaração') ? 'declaration' :
                certificate.certificateType?.toLowerCase().includes('certificado de frequência') ? 'attendance' :
                certificate.certificateType?.toLowerCase().includes('certificado de conclusão') ? 'certificate' :
                certificate.certificateType?.toLowerCase().includes('certificado profissional') ? 'professional' :
                certificate.certificateType?.toLowerCase().includes('treinamento') ? 'training' :
                certificate.certificateType?.toLowerCase().includes('participação') ? 'event' :
                certificate.certificateType?.toLowerCase().includes('laudo') ? 'technical' :
                certificate.certificateType?.toLowerCase().includes('conformidade') ? 'compliance' :
                'certificate',
      suite: certificate.certificateType?.toLowerCase().includes('diploma') ? 'education' :
             certificate.certificateType?.toLowerCase().includes('histórico') ? 'education' :
             certificate.certificateType?.toLowerCase().includes('declaração') ? 'education' :
             certificate.certificateType?.toLowerCase().includes('certificado de frequência') ? 'education' :
             certificate.certificateType?.toLowerCase().includes('certificado de conclusão') ? 'education' :
             'corporation',
      qrPosition: "bottom-right",
      printType: "digital",
      additionalText: "",
      completionDate: certificate.timestamp ? new Date(certificate.timestamp * 1000).toISOString() : new Date().toISOString(),
      logo: null
    };

    if (certificate.additionalData) {
      try {
        const jsonRegex = /(\{.*\})/;
        const jsonMatch = certificate.additionalData.match(jsonRegex);
        if (jsonMatch) {
          try {
            const data = JSON.parse(jsonMatch[0]);
            if (data.completionDate) {
              defaultInfo.completionDate = data.completionDate;
            }
            if (data.logo) {
              defaultInfo.logo = { name: data.logo };
            }
            return { ...defaultInfo, ...data };
          } catch (e) {
            console.error("Erro ao analisar JSON:", e);
          }
        }
      } catch (e) {
        console.error("Erro ao analisar JSON:", e);
      }
      const info = { ...defaultInfo };
      const datePatterns = [
        /data[:\s]+([\d\/\-]+)/i,
        /data de conclusão[:\s]+([\d\/\-]+)/i,
        /(\d{2})\/(\d{2})\/(\d{4})/,
        /(\d{4})-(\d{2})-(\d{2})/
      ];
      for (const pattern of datePatterns) {
        const dateMatch = certificate.additionalData.match(pattern);
        if (dateMatch) {
          try {
            if (dateMatch.length >= 4) {
              if (dateMatch[0].includes('/')) {
                const day = parseInt(dateMatch[1]);
                const month = parseInt(dateMatch[2]) - 1;
                const year = parseInt(dateMatch[3]);
                const dateObj = new Date(year, month, day);
                info.completionDate = dateObj.toISOString();
              }
              else if (dateMatch[0].includes('-')) {
                info.completionDate = dateMatch[0];
              }
            }
            else if (dateMatch[1].includes('/')) {
              const dateParts = dateMatch[1].split('/');
              if (dateParts.length === 3) {
                const dateObj = new Date(
                  parseInt(dateParts[2]),
                  parseInt(dateParts[1]) - 1,
                  parseInt(dateParts[0])
                );
                info.completionDate = dateObj.toISOString();
              }
            }
          } catch (e) {
            console.error("Erro ao converter data:", e);
          }
          break;
        }
      }
      return info;
    }
    return defaultInfo;
  }

  useEffect(() => {
    const fetchCertificates = async () => {
      if (!contractManager || !account) return;
      setLoading(true);
      setError(null);
      try {
        console.log('Buscando certificados...');
        const events = await contractManager.getCertificateEvents(account);
        console.log('Eventos recebidos:', events.length);
        const formattedEvents = events.map(event => ({
          ...event,
          numericId: event.numericId ? event.numericId.toString() : undefined,
          timestamp: event.timestamp || Math.floor(Date.now() / 1000)
        }));
        setCertificates(formattedEvents);
        setFilteredCertificates(formattedEvents);
      } catch (err: any) {
        console.error('Erro ao buscar certificados:', err);
        setError('Erro ao carregar certificados. Por favor, tente novamente.');
      } finally {
        setLoading(false);
      }
    };
    fetchCertificates();
  }, [account, contractManager]);

  useEffect(() => {
    if (search) {
      const searchLower = search.toLowerCase();
      const filtered = certificates.filter(cert => {
        const numericIdStr = cert.numericId?.toString() || '';
        return numericIdStr.includes(searchLower) ||
          cert.alphanumericId.toLowerCase().includes(searchLower) ||
          cert.category.toLowerCase().includes(searchLower) ||
          cert.certificateType.toLowerCase().includes(searchLower);
      });
      setFilteredCertificates(filtered);
    } else {
      setFilteredCertificates(certificates);
    }
  }, [search, certificates]);

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const exportToCSV = () => {
    const headers = [
      'ID Numérico',
      'ID Alfanumérico',
      'Tipo',
      'Nome/Categoria',
      'Dados Extras',
      'Data',
      'Status',
      'Lote',
      'Emissor',
      'Hash da Transação'
    ];
    const csvData = filteredCertificates.map(cert => [
      cert.numericId || '',
      cert.alphanumericId || '',
      cert.certificateType || '',
      cert.category || '',
      formatAdditionalDataForDisplay(cert.additionalData) || '',
      cert.timestamp ? format(new Date(cert.timestamp * 1000), 'dd/MM/yyyy HH:mm') : '',
      cert.isValid ? 'Válido' : 'Inválido',
      cert.batchId || '-',
      cert.issuer ? `${cert.issuer.slice(0, 6)}...${cert.issuer.slice(-4)}` : '-',
      cert.transactionHash || '-'
    ]);
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `certificados_${format(new Date(), 'dd-MM-yyyy')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleVerify = async (cert: Certificate) => {
    if (!cert.numericId) {
      toast({
        title: "Erro",
        description: "ID do certificado não encontrado",
        variant: "destructive"
      });
      return;
    }
    setVerifyingCertificate(true);
    try {
      console.log('Iniciando verificação para:', cert.numericId);
      const result = await contractManager?.verifyCertificate(cert.numericId);
      console.log('Resultado da verificação:', result);
      if (result) {
        setCertificates(prevCerts =>
          prevCerts.map(c =>
            c.numericId === cert.numericId ? { ...c, ...result } : c
          )
        );
        if (selectedCertificate?.numericId === cert.numericId) {
          setSelectedCertificate(prev => ({
            ...prev!,
            ...result
          }));
        }
     }
    } catch (error: any) {
      console.error('Erro na verificação:', error);
      toast({
        title: "Erro na Verificação",
        description: "Não foi possível verificar o certificado. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setVerifyingCertificate(false);
    }
  };

  const handleShowDetails = (cert: Certificate) => {
    setSelectedCertificate(cert);
  };

  const handleViewTemplate = (cert: Certificate) => {
    setViewingTemplate(cert);
  };

  const handleDownloadPdf = async (cert: Certificate) => {
    try {
      await CertificateService.generatePDF(cert, cert.transactionHash);
      toast({
        title: "PDF Gerado",
        description: "O PDF do certificado foi gerado com sucesso",
        variant: "success"
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível gerar o PDF do certificado",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Histórico de Certificados</h2>
          {certificates.length > 0 && (
            <p className="text-sm text-muted-foreground mt-1">
              Total: {certificates.length} certificados emitidos
            </p>
          )}
        </div>
        {certificates.length > 0 && (
          <Button onClick={exportToCSV} className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Exportar CSV
          </Button>
        )}
      </div>
      {error && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-center text-red-500">
              <AlertTriangle className="h-4 w-4 mr-2" />
              {error}
            </div>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por ID numérico, ID alfanumérico, tipo ou nome..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        ) : certificates.length === 0 ? (
          <div className="flex justify-center items-center h-32 text-muted-foreground">
          Nenhum certificado emitido ainda.
        </div>
      ) : (
        <div className="rounded-md border">
          <div className="relative w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID Numérico</TableHead>
                  <TableHead>ID Alfanumérico</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Nome/Categoria</TableHead>
                  <TableHead>Dados Extras</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Lote</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCertificates.map((cert) => {
                  const uniqueKey = `${cert.numericId}-${cert.timestamp}-${cert.batchId}`;
                  return (
                    <TableRow key={uniqueKey}>
                      <TableCell>
  <div className="flex items-center space-x-2">
    <span className="font-mono">{cert.numericId || 'N/A'}</span>
    <Button
      variant="secondary"
      size="sm"
      onClick={() => cert.numericId && copyToClipboard(cert.numericId)}
      className="h-7 w-7 flex items-center justify-center rounded-md bg-gray-100 hover:bg-gray-200"
      title="Copiar ID"
    >
      {copiedId === cert.numericId ?
        <Check className="h-7 w-7 text-green-500" /> :
        <Copy className="h-7 w-7 text-gray-700" />
      }
    </Button>
  </div>
</TableCell>
                      <TableCell>{cert.alphanumericId}</TableCell>
                      <TableCell>{cert.certificateType}</TableCell>
                      <TableCell>{cert.category}</TableCell>
                      <TableCell className="max-w-xs">
                        <div className="truncate whitespace-normal break-words">
                          {formatAdditionalDataForDisplay(cert.additionalData)}
                        </div>
                      </TableCell>
                      <TableCell>
                        {format(new Date(cert.timestamp! * 1000), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                      </TableCell>
                      <TableCell>
                        <Badge variant={cert.isValid ? "success" : "destructive"}>
                          {cert.isValid ? 'Válido' : 'Inválido'}
                        </Badge>
                      </TableCell>
                      <TableCell>{cert.batchId || '-'}</TableCell>
                      <TableCell>
  <div className="flex items-center gap-2">
    <Button
      variant="secondary"
      size="sm"
      onClick={() => handleShowDetails(cert)}
      title="Ver Detalhes"
      className="h-8 w-8 flex items-center justify-center rounded-md bg-gray-100 hover:bg-gray-200"
    >
      <Eye className="h-5 w-5 text-gray-700" />
    </Button>
    <Button
      variant="secondary"
      size="sm"
      onClick={() => handleViewTemplate(cert)}
      title="Ver Template"
      className="h-8 w-8 flex items-center justify-center rounded-md bg-gray-100 hover:bg-gray-200"
    >
      <Search className="h-5 w-5 text-gray-700" />
    </Button>
    {cert.transactionHash && (
      <Button
        variant="secondary"
        size="sm"
        onClick={() => window.open(`https://polygonscan.com/tx/${cert.transactionHash}`, '_blank')}
        title="Ver na Polygon"
        className="h-8 w-8 flex items-center justify-center rounded-md bg-gray-100 hover:bg-gray-200"
      >
        <ExternalLink className="h-5 w-5 text-gray-700" />
      </Button>
    )}
  </div>
</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
      </CardContent>
    </Card>
    
    {/* Modal de detalhes do certificado usando o novo componente CertificateDetail */}
    <Dialog open={!!selectedCertificate} onOpenChange={(open) => !open && setSelectedCertificate(null)}>
      <DialogContent className="max-w-[700px] max-h-[90vh] overflow-y-auto p-6">
        {selectedCertificate && (
          <CertificateDetail
            certificate={selectedCertificate}
            onClose={() => setSelectedCertificate(null)}
            downloadPdf={() => handleDownloadPdf(selectedCertificate)}
            onViewTemplate={() => {
              setSelectedCertificate(null);
              handleViewTemplate(selectedCertificate);
            }}
          />
        )}
      </DialogContent>
    </Dialog>

    {/* Diálogo para mostrar o template */}
    <Dialog
      open={!!viewingTemplate}
      onOpenChange={(open) => !open && setViewingTemplate(null)}
    >
      <DialogContent className="max-w-[90vw] p-4">
        {viewingTemplate && (
          <CertificatePreview
            templateData={{
              ...extractTemplateInfo(viewingTemplate),
              numericId: viewingTemplate.numericId,
              alphanumericId: viewingTemplate.alphanumericId,
              category: viewingTemplate.category,
              certificateType: viewingTemplate.certificateType,
              timestamp: viewingTemplate.timestamp,
              issuer: viewingTemplate.issuer,
              walletAddress: viewingTemplate.issuer,
              isValid: viewingTemplate.isValid === undefined ? true : viewingTemplate.isValid,
              additionalData: viewingTemplate.additionalData
            }}
            onClose={() => setViewingTemplate(null)}
            onSave={() => {}}
            readOnly={true}
          />
        )}
      </DialogContent>
    </Dialog>
  </div>
);
}

