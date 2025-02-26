import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { validateCertificateData } from '@/lib/ai/mistral-service';
import { useContract } from '@/hooks/useContract';
import { CertificateSuccess } from '../shared/CertificateSuccess';
import { TemplateSelector } from './TemplateSelector';
import { CertificatePreview } from './CertificatePreview';
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { Certificate } from '@/types/certificate';

export function IndividualIssue() {
  const { contractManager, isConnected, account } = useContract();
  const [useTemplate, setUseTemplate] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isEmitting, setIsEmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<Certificate | null>(null);
  const [validationResult, setValidationResult] = useState<{
    isValid: boolean;
    errors: string[];
    suggestions: string[];
  } | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [templateData, setTemplateData] = useState<any>(null);

  const [formData, setFormData] = useState<Certificate>({
    alphanumericId: '',
    certificateType: '',
    category: '',
    additionalData: '',
  });

  const handleValidate = async () => {
    if (!isConnected || !account) {
      setError('Carteira não conectada. Por favor, conecte sua carteira primeiro.');
      return false;
    }
    setIsValidating(true);
    setValidationResult(null);
    setError(null);
    try {
      if (!formData.alphanumericId || !formData.certificateType || !formData.category) {
        setError('Preencha todos os campos obrigatórios');
        return false;
      }
      const result = await validateCertificateData(formData);
      setValidationResult(result);
      return result.isValid;
    } catch (error: any) {
      console.error('Erro na validação:', error);
      setError(error.message || 'Erro ao validar dados');
      return false;
    } finally {
      setIsValidating(false);
    }
  };

  const handlePreview = (templateData: any) => {
    setTemplateData(templateData);
    setShowPreview(true);
  };

  const handleClosePreview = () => {
    setShowPreview(false);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    // Se estamos usando template, validamos os dados do template
    if (useTemplate && !templateData) {
      setError('Por favor, previsualize o certificado antes de emitir');
      return;
    }

    // Validamos os dados do formulário
    if (!useTemplate) {
      const isValid = await handleValidate();
      if (!isValid) return;
    }

    setIsEmitting(true);
    try {
      if (!contractManager) {
        throw new Error('Carteira não conectada');
      }

      const tx = await contractManager.issueSingleCertificate(formData);
      const receipt = await tx.wait();

      // Encontrar o evento de emissão do certificado
      const event = receipt.events?.find(e => e.event === 'CertificateIssued');
      if (event && event.args) {
        const certificateData: Certificate = {
          numericId: event.args.numericId.toString(),
          alphanumericId: event.args.alphanumericId,
          certificateType: event.args.certificateType,
          category: event.args.category,
          additionalData: event.args.additionalData,
          timestamp: Number(event.args.timestamp),
          issuer: event.args.issuer
        };

        setSuccessData(certificateData);
        setFormData({
          alphanumericId: '',
          certificateType: '',
          category: '',
          additionalData: '',
        });
        setValidationResult(null);
        setTemplateData(null);
        setShowPreview(false);
      }

    } catch (error: any) {
      console.error('Erro ao emitir certificado:', error);
      setValidationResult({
        isValid: false,
        errors: [error.message || 'Erro ao emitir certificado'],
        suggestions: []
      });
    } finally {
      setIsEmitting(false);
    }
  };

  const renderValidationResults = () => {
    if (!validationResult) return null;
    return (
      <div className="space-y-4 mt-4">
        {validationResult.errors.length > 0 && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <div className="ml-2">
                <p className="font-medium">Erros encontrados:</p>
                <ul className="list-disc list-inside mt-2">
                  {validationResult.errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            </AlertDescription>
          </Alert>
        )}
        {validationResult.suggestions.length > 0 && (
          <Alert>
            <CheckCircle2 className="h-4 w-4" />
            <AlertDescription>
              <div className="ml-2">
                <p className="font-medium">Sugestões de melhoria:</p>
                <ul className="list-disc list-inside mt-2">
                  {validationResult.suggestions.map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            </AlertDescription>
          </Alert>
        )}
      </div>
    );
  };

  // Se temos dados de sucesso, mostramos o componente CertificateSuccess
  if (successData) {
    return (
      <div className="space-y-4">
        <CertificateSuccess
          certificate={successData}
          // Remover as props que estão causando erros ou adaptar conforme a interface real
          // Verificar quais props o CertificateSuccess realmente aceita
          transactionHash="0x..."  // Se disponível/necessário
        />
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => setSuccessData(null)}
          >
            Emitir Novo Certificado
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => handleSubmit(e)} className="space-y-6">
      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-2">
          <Label htmlFor="alphanumericId">
            ID/Matrícula/Registro do funcionário/Nº do documento *
          </Label>
          <Input
            id="alphanumericId"
            name="alphanumericId"
            placeholder="Ex: CERT2025001"
            value={formData.alphanumericId}
            onChange={(e) => setFormData({ ...formData, alphanumericId: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="certificateType">Tipo de certificação *</Label>
          <Select onValueChange={(value) => setFormData({ ...formData, certificateType: value })}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecione o tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Graduação">Graduação</SelectItem>
              <SelectItem value="Declaração">Declaração</SelectItem>
              <SelectItem value="Laudo">Laudo</SelectItem>
              <SelectItem value="Treinamento">Treinamento</SelectItem>
              <SelectItem value="Curso">Curso</SelectItem>
              <SelectItem value="Procedimento">Procedimento</SelectItem>
              <SelectItem value="Autenticação">Autenticação</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">
            Nome do aluno/funcionário/paciente/documento *
          </Label>
          <Input
            id="category"
            name="category"
            placeholder="Ex: João da Silva"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="additionalData">Dados extras</Label>
          <Input
            id="additionalData"
            name="additionalData"
            placeholder="Informações adicionais"
            value={formData.additionalData}
            onChange={(e) => setFormData({ ...formData, additionalData: e.target.value })}
          />
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <Checkbox
          id="useTemplate"
          checked={useTemplate}
          onCheckedChange={(checked) => setUseTemplate(checked as boolean)}
        />
        <Label htmlFor="useTemplate">Usar template pré-definido?</Label>
      </div>
      
      {useTemplate && (
        <TemplateSelector
          alphanumericId={formData.alphanumericId}
          category={formData.category}
          walletAddress={account || ''}
          onPreview={handlePreview}
        />
      )}
      
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      {!useTemplate && renderValidationResults()}
      
      <div className="flex justify-end space-x-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setFormData({
              alphanumericId: '',
              certificateType: '',
              category: '',
              additionalData: '',
            });
            setValidationResult(null);
            setError(null);
            setShowPreview(false);
            setTemplateData(null);
          }}
        >
          Limpar
        </Button>
        
        {!useTemplate && (
          <Button
            type="button"
            variant="secondary"
            onClick={handleValidate}
            disabled={isValidating || isEmitting}
          >
            {isValidating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Validando...
              </>
            ) : (
              "Validar Dados"
            )}
          </Button>
        )}
        
        <Button type="submit" disabled={isEmitting || isValidating || (useTemplate && !templateData)}>
          {isEmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Emitindo...
            </>
          ) : (
            "Emitir Certificado"
          )}
        </Button>
      </div>

      {/* Diálogo de Pré-Visualização */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
  <DialogContent className="max-w-6xl">
    {templateData && (
      <CertificatePreview
        templateData={{
          ...templateData,
          // Garanta que todos os campos necessários estão presentes
          numericId: '', // Será preenchido quando emitido
          courseName: templateData.courseName || templateData.additionalData || "Curso/Treinamento",
          qrPosition: templateData.qrPosition || 'center',
          printType: 'digital',
        }}
        onClose={handleClosePreview}
        onSave={handleSubmit}
        readOnly={false} // Importante: na emissão não é readonly
      />
    )}
  </DialogContent>
</Dialog>
    </form>
  );
}