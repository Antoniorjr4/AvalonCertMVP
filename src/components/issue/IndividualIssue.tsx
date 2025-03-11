import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { validateCertificateData, verifyDataIntegrity } from '@/lib/ai/gemini-service';
import { useContract } from '@/hooks/useContract';
import { CertificateSuccess } from '../shared/CertificateSuccess';
import { TemplateSelector } from './TemplateSelector';
import { CertificatePreview } from './CertificatePreview';
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { CertificateTypeSelector } from './CertificateTypeSelector';
import type { Certificate } from '@/types/certificate';
import { AISuggestions } from './AISuggestions';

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
  const [isCustomType, setIsCustomType] = useState(false);
  const [customType, setCustomType] = useState('');
  const [isUserInitiated, setIsUserInitiated] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<Certificate>({
    alphanumericId: '',
    certificateType: '',
    category: '',
    additionalData: '',
  });

  useEffect(() => {
    if (isCustomType) {
      setUseTemplate(false);
    }
  }, [isCustomType]);

  const handleCustomTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomType(e.target.value);
    setFormData({ ...formData, certificateType: e.target.value });
  };

 // src/components/issue/IndividualIssue.tsx
// Modifique a função handleValidate

const handleValidate = async () => {
  if (!isConnected || !account) {
    setError('Carteira não conectada. Por favor, conecte sua carteira primeiro.');
    return false;
  }
  setIsValidating(true);
  setValidationResult(null);
  setError(null);
  try {
    // Verificar campos obrigatórios básicos
    if (!formData.alphanumericId || !formData.certificateType || !formData.category) {
      setError('Preencha todos os campos obrigatórios');
      return false;
    }
    
    // Se estiver usando template, construir dados combinados para validação
    let dataToValidate = { ...formData };
    
    if (useTemplate && templateData) {
      // Combinar dados do formulário com dados do template
      dataToValidate = {
        alphanumericId: templateData.alphanumericId || formData.alphanumericId,
        certificateType: templateData.certificateType || formData.certificateType,
        category: templateData.category || formData.category,
        // Extrair informações relevantes do template para adicionar ao additionalData
        additionalData: JSON.stringify({
          courseName: templateData.courseName,
          institutionName: templateData.institutionName,
          signature: templateData.signature,
          completionDate: templateData.completionDate,
          additionalText: templateData.additionalText,
          template: templateData.template,
          suite: templateData.suite
        })
      };
    }
    
    // Validar os dados com a IA
    const result = await validateCertificateData(dataToValidate);
    setValidationResult(result);
    
    // Não bloquear a emissão mesmo se a IA não gostar dos dados
    // Apenas mostrar as sugestões e continuar
    return true;
  } catch (error: any) {
    console.error('Erro na validação:', error);
    setError(error.message || 'Erro ao validar dados');
    return false;
  } finally {
    setIsValidating(false);
  }
};

  const handlePreview = (templateData: any) => {
    console.log('Recebendo dados para pré-visualização:', templateData);
    if (!templateData) {
      console.warn('Dados de template vazios');
      return;
    }
    setIsSubmitting(false);
    setError(null);
    setTemplateData(templateData);
    setShowPreview(true);
  };

  const handleClosePreview = () => {
    setShowPreview(false);
  };

  const handleSubmit = async (e?: React.FormEvent, forceSubmit = false) => {
    console.log("handleSubmit chamado", {
      event: e ? "FormEvent" : "Programmatic",
      forceSubmit,
      isSubmitting,
      isUserInitiated
    });
    if (isSubmitting) {
      console.log("Submissão já em andamento - ignorando");
      return;
    }
    if (e) {
      e.preventDefault();
      e.stopPropagation();
      setIsUserInitiated(true);
    }
    if (!forceSubmit && !isUserInitiated) {
      console.warn('Tentativa de submissão não iniciada pelo usuário foi bloqueada');
      return;
    }
    
    // Não bloqueamos mais com base no template aqui
    // Remova a condição que verificava useTemplate && !templateData
    
    // Validar mesmo que não bloqueie a emissão
    if (!useTemplate) {
      await handleValidate();
      // Note que não verificamos mais o retorno para decidir continuar ou não
    }
    
    setIsSubmitting(true);
    setError(null);
    try {
      if (!contractManager) {
        throw new Error('Carteira não conectada');
      }
      
      // Preparar os dados para submissão
      let dataToSubmit = useTemplate && templateData
        ? {
            alphanumericId: templateData.alphanumericId || formData.alphanumericId,
            certificateType: templateData.certificateType || formData.certificateType,
            category: templateData.category || formData.category,
            additionalData: formData.additionalData || ''
          }
        : formData;
  
      // MODIFICAÇÃO: Salvar informações completas do template no additionalData
      if (useTemplate && templateData) {
        // Extrair dados importantes do template
        const templateInfo = {
          variation: templateData.variation,
          courseName: templateData.courseName,
          signature: templateData.signature,
          institutionName: templateData.institutionName,
          template: templateData.template,
          suite: templateData.suite,
          qrPosition: templateData.qrPosition,
          printType: templateData.printType,
          // Adicionando mais campos importantes
          completionDate: templateData.completionDate,
          formattedCompletionDate: templateData.completionDate ? new Date(templateData.completionDate).toLocaleDateString('pt-BR') : '',
          additionalText: templateData.additionalText,  // Adicionar texto adicional
          // Outras informações úteis
          logo: templateData.logo ? templateData.logo.name : null
        };
        
        // Converter para string JSON e adicionar ao additionalData
        const templateInfoStr = JSON.stringify(templateInfo);
        
        // Adicionar ao additionalData
        dataToSubmit.additionalData = dataToSubmit.additionalData
          ? `${dataToSubmit.additionalData} ${templateInfoStr}`
          : templateInfoStr;
          
        console.log("Informações do template adicionadas:", templateInfoStr);
        console.log("Dados finais para emissão:", dataToSubmit);
      }
      
      console.log("Enviando transação com dados:", dataToSubmit);
      const tx = await contractManager.issueSingleCertificate(dataToSubmit);
      const receipt = await tx.wait();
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
        setCustomType('');
        setIsCustomType(false);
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
      setIsSubmitting(false);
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

  if (successData) {
    return (
      <div className="space-y-4">
        <CertificateSuccess
          certificate={successData}
          transactionHash="0x..."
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
          <CertificateTypeSelector
            value={formData.certificateType}
            onChange={(value) => {
              if (value === "Outro") {
                setIsCustomType(true);
                setFormData({ ...formData, certificateType: customType });
              } else {
                setIsCustomType(false);
                setFormData({ ...formData, certificateType: value });
              }
            }}
          />
        </div>
        {isCustomType && (
          <div className="space-y-2">
            <Label htmlFor="customCertificateType">Especifique o tipo de certificação *</Label>
            <Input
              id="customCertificateType"
              name="customCertificateType"
              placeholder="Digite o tipo de certificação"
              value={customType}
              onChange={handleCustomTypeChange}
              required
            />
          </div>
        )}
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
          disabled={isCustomType}
        />
        <Label htmlFor="useTemplate" className={isCustomType ? "text-gray-400" : ""}>
          Usar template pré-definido?
          {isCustomType && (
            <span className="ml-2 text-xs text-gray-500">(Indisponível para tipos personalizados)</span>
          )}
        </Label>
      </div>
      {useTemplate && !isCustomType && (
        <TemplateSelector
          alphanumericId={formData.alphanumericId}
          category={formData.category}
          walletAddress={account || ''}
          onPreview={handlePreview}
          selectedCertificateType={formData.certificateType}
        />
      )}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {validationResult && (
  <AISuggestions 
    suggestions={validationResult.suggestions} 
    errors={validationResult.errors}
    onApplySuggestion={(suggestion) => {
      // Aqui você pode implementar lógica para aplicar automaticamente algumas sugestões
      // Por exemplo, corrigir acentuação, formatos de data, etc.
      console.log("Aplicar sugestão:", suggestion);
    }}
  />
)}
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
      setCustomType('');
      setIsCustomType(false);
      setValidationResult(null);
      setError(null);
      setShowPreview(false);
      setTemplateData(null);
    }}
  >
    Limpar
  </Button>
  
  <Button
    type="button"
    variant="secondary"
    onClick={handleValidate}
    disabled={isValidating || isEmitting || isSubmitting}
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
  
  <Button
    type="button"
    onClick={(e) => {
      e.preventDefault();
      e.stopPropagation();
      setIsUserInitiated(true);
      handleSubmit(e);
    }}
    disabled={isEmitting || isValidating || isSubmitting || (useTemplate && !templateData)}
  >
    {isEmitting || isSubmitting ? (
      <>
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Emitindo...
      </>
    ) : (
      "Emitir Certificado"
    )}
  </Button>
</div>
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-[90vw] p-4">
          {templateData && (
            <CertificatePreview
              templateData={{
                ...templateData,
                numericId: formData.numericId || '',
                alphanumericId: formData.alphanumericId,
                category: formData.category,
                additionalData: formData.additionalData,
                certificateType: formData.certificateType
              }}
              onClose={() => {
                setShowPreview(false);
              }}
              onSave={() => {
                handleSubmit(undefined, true);
              }}
              readOnly={false}
            />
          )}
        </DialogContent>
      </Dialog>
    </form>
  );
}