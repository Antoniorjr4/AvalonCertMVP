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
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, Download, Copy, ExternalLink, Eye, Check, AlertTriangle } from "lucide-react";
import type { Certificate } from '@/types/certificate';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useContract } from '@/hooks/useContract';
import { useToast } from "@/components/ui/use-toast";
import { CertificateSuccess } from "@/components/shared/CertificateSuccess";
import { CertificatePreview } from "@/components/issue/CertificatePreview";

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
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [verifyingCertificate, setVerifyingCertificate] = useState(false);
  const [viewingTemplate, setViewingTemplate] = useState<Certificate | null>(null);

  useEffect(() => {
    const fetchCertificates = async () => {
      if (!contractManager || !account) return;
      setLoading(true);
      setError(null);
      try {
        console.log('Buscando certificados...');
        const events = await contractManager.getCertificateEvents(account);
        console.log('Eventos recebidos:', events);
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
      cert.additionalData || '',
      cert.timestamp ? format(new Date(cert.timestamp * 1000), 'dd/MM/yyyy HH:mm') : '',
      cert.isValid ? 'Válido' : 'Inválido',
      cert.batchId || '-',
      cert.issuer || '-',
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
        toast({
          title: "Certificado Verificado",
          description: result.isValid
            ? "O certificado é válido e autêntico"
            : "Atenção: Este certificado foi invalidado",
          variant: result.isValid ? "success" : "warning"
        });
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
    <div className="relative w-full">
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
                  <div className="flex items-center">
                    <span className="font-mono">{cert.numericId || 'N/A'}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => cert.numericId && copyToClipboard(cert.numericId)}
                      className="ml-2"
                    >
                      {copiedId === cert.numericId ?
                        <Check className="h-4 w-4 text-green-500" /> :
                        <Copy className="h-4 w-4" />
                      }
                    </Button>
                  </div>
                </TableCell>
                <TableCell>{cert.alphanumericId}</TableCell>
                <TableCell>{cert.certificateType}</TableCell>
                <TableCell>{cert.category}</TableCell>
                <TableCell>{cert.additionalData}</TableCell>
                <TableCell>
                  {format(new Date(cert.timestamp! * 1000), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                </TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    cert.isValid
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {cert.isValid ? 'Válido' : 'Inválido'}
                  </span>
                </TableCell>
                <TableCell>{cert.batchId || '-'}</TableCell>
                <TableCell>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleShowDetails(cert)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleViewTemplate(cert)}
                    >
                      <Search className="h-4 w-4" />
                    </Button>
                    {cert.transactionHash && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(`https://polygonscan.com/tx/${cert.transactionHash}`, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4" />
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
      {/* Modal de detalhes do certificado */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Detalhes do Certificado</DialogTitle>
          </DialogHeader>
          {selectedCertificate && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>ID Numérico</Label>
                  <p className="text-sm font-mono">{selectedCertificate.numericId || 'N/A'}</p>
                </div>
                <div>
                  <Label>ID Alfanumérico</Label>
                  <p className="text-sm font-mono">{selectedCertificate.alphanumericId}</p>
                </div>
                <div>
                  <Label>Tipo</Label>
                  <p className="text-sm">{selectedCertificate.certificateType}</p>
                </div>
                <div>
                  <Label>Nome/Categoria</Label>
                  <p className="text-sm">{selectedCertificate.category}</p>
                </div>
                {selectedCertificate.additionalData && (
                  <div className="col-span-2">
                    <Label>Dados Extras</Label>
                    <p className="text-sm">{selectedCertificate.additionalData}</p>
                  </div>
                )}
                <div>
                  <Label>Data de Emissão</Label>
                  <p className="text-sm">
                  {format(new Date(selectedCertificate.timestamp! * 1000), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                  </p>
                </div>
                <div>
                  <Label>Status</Label>
                  <p className="text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      selectedCertificate.isValid
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {selectedCertificate.isValid ? 'Válido' : 'Inválido'}
                    </span>
                  </p>
                </div>
                <div>
                  <Label>Emissor</Label>
                  <p className="text-sm font-mono">
                    {selectedCertificate.issuer ?
                      `${selectedCertificate.issuer.slice(0, 6)}...${selectedCertificate.issuer.slice(-4)}` :
                      'N/A'
                    }
                  </p>
                </div>
                <div>
                  <Label>Lote</Label>
                  <p className="text-sm">{selectedCertificate.batchId || '-'}</p>
                </div>
                {selectedCertificate.transactionHash && (
                  <div className="col-span-2">
                    <Label>Hash da Transação</Label>
                    <div className="flex items-center space-x-2">
                      <p className="text-sm font-mono overflow-hidden text-ellipsis">
                        {selectedCertificate.transactionHash}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(selectedCertificate.transactionHash!)}
                      >
                        {copiedId === selectedCertificate.transactionHash ?
                          <Check className="h-4 w-4 text-green-500" /> :
                          <Copy className="h-4 w-4" />
                        }
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(`https://polygonscan.com/tx/${selectedCertificate.transactionHash}`, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex justify-end space-x-2 mt-4">
                <Button variant="outline" onClick={() => setShowDetailsModal(false)}>
                  Fechar
                </Button>
                <Button
                  onClick={() => handleVerify(selectedCertificate)}
                  disabled={verifyingCertificate || !selectedCertificate.numericId}
                >
                  {verifyingCertificate ? 'Verificando...' : 'Verificar'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Diálogo do CertificateSuccess */}
      <Dialog 
        open={!!selectedCertificate} 
        onOpenChange={() => setSelectedCertificate(null)}
      >
        <DialogContent className="max-w-4xl">
          {selectedCertificate && (
            <CertificateSuccess
              certificate={selectedCertificate}
              transactionHash={selectedCertificate.transactionHash}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Diálogo para mostrar o template */}
      <Dialog 
        open={!!viewingTemplate} 
        onOpenChange={() => setViewingTemplate(null)}
      >
        <DialogContent className="max-w-6xl">
        // Em HistoryView.tsx
{viewingTemplate && (
  <div 
    className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
    onClick={() => setViewingTemplate(null)}
  >
    <div 
      className="bg-white rounded-lg p-4 max-w-6xl w-full mx-auto"
      onClick={e => e.stopPropagation()}
    >
      <CertificatePreview
        templateData={{
          // Dados do template
        }}
        onClose={() => setViewingTemplate(null)}
        onSave={() => {}}
        readOnly={true}
      />
    </div>
  </div>
)}
        </DialogContent>
      </Dialog>
    </div>
  );
}
