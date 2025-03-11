// src/components/issue/TemplateSelector.tsx (versão final corrigida)
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from "../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "../ui/select";
import { Button } from "../ui/button";
import { Upload } from 'lucide-react';

// Definição dos tipos de templates disponíveis
const EDUCATION_TEMPLATES = [
  { id: 'diploma', name: 'Diploma' },
  { id: 'certificate', name: 'Certificado de Conclusão' },
  { id: 'history', name: 'Histórico Escolar' },
  { id: 'declaration', name: 'Declaração' },
  { id: 'attendance', name: 'Certificado de Frequência' }
];

const CORPORATION_TEMPLATES = [
  { id: 'professional', name: 'Certificado Profissional' },
  { id: 'training', name: 'Treinamento' },
  { id: 'event', name: 'Participação em Evento' },
  { id: 'technical', name: 'Laudo Técnico' },
  { id: 'compliance', name: 'Certificado de Conformidade' }
];

// Posições possíveis para o QR Code
const QR_POSITIONS = [
  { id: 'top-right', name: 'Superior Direito' },
  { id: 'bottom-right', name: 'Inferior Direito' },
  { id: 'bottom-left', name: 'Inferior Esquerdo' },
  { id: 'top-left', name: 'Superior Esquerdo' },
  { id: 'center', name: 'Centro' }
];

// Interface para o formulário de template
interface TemplateFormProps {
  alphanumericId: string;
  category: string;
  walletAddress: string;
  onPreview: (templateData: any) => void;
  selectedCertificateType?: string;
}

export function TemplateSelector({ 
  alphanumericId, 
  category, 
  walletAddress,
  onPreview,
  selectedCertificateType
}: TemplateFormProps) {
  // Estado para o formulário
  const [selectedSuite, setSelectedSuite] = useState('education');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [variation, setVariation] = useState('1');
  const [printType, setPrintType] = useState('digital');
  const [institutionName, setInstitutionName] = useState('');
  const [courseName, setCourseName] = useState('');
  const [completionDate, setCompletionDate] = useState('');
  const [signature, setSignature] = useState('');
  const [additionalText, setAdditionalText] = useState('');
  const [qrPosition, setQrPosition] = useState('bottom-right');
  const [logo, setLogo] = useState<File | null>(null);

  // Manipular upload de logo - MODIFICADO
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLogo(e.target.files[0]);
    }
  };

  // Função para prevenir propagação de eventos
  const stopPropagation = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  // Função para gerar pré-visualização
  const handlePreviewClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Impedir propagação do evento
    e.preventDefault();
    e.stopPropagation();
    
    // Enviar dados do template para pré-visualização
    const templateData = {
      suite: selectedSuite,
      template: selectedTemplate,
      variation,
      printType,
      institutionName,
      walletAddress,
      category,
      alphanumericId,
      numericId: '', // Campo adicionado para o ID numérico
      courseName,
      completionDate,
      signature,
      additionalText,
      qrPosition,
      logo
    };

    // Enviando para o callback de preview
    onPreview(templateData);
  };

  // Função para selecionar template
  const handleTemplateSelect = (id: string, e: React.MouseEvent) => {
    // Prevenir evento padrão e propagação
    e.preventDefault();
    e.stopPropagation();
    
    // Atualizar template selecionado
    setSelectedTemplate(id);
  };

  // Função para alterar a suite
  const handleSuiteChange = (value: string) => {
    setSelectedSuite(value);
  };
  
  // Efeito para destacar o tipo de certificado correspondente ao selecionado anteriormente
  useEffect(() => {
    let isMounted = true;
    
    if (isMounted && selectedCertificateType) {
      // Mapeia os tipos de certificado para os IDs de template correspondentes
      const certificateTypeToTemplateId: Record<string, string> = {
        "Diploma": "diploma",
        "Certificado de Conclusão": "certificate",
        "Histórico Escolar": "history",
        "Declaração": "declaration",
        "Certificado de Frequência": "attendance",
        "Certificado Profissional": "professional",
        "Treinamento": "training",
        "Participação em Evento": "event",
        "Laudo Técnico": "technical",
        "Certificado de Conformidade": "compliance"
      };
      
      // Se existe um mapeamento para o tipo selecionado, pré-seleciona o template
      const templateId = certificateTypeToTemplateId[selectedCertificateType];
      if (templateId) {
        // Define a suíte apropriada com base no tipo
        const isEducation = [
          "Diploma", 
          "Certificado de Conclusão", 
          "Histórico Escolar", 
          "Declaração", 
          "Certificado de Frequência"
        ].includes(selectedCertificateType);
        
        setSelectedSuite(isEducation ? "education" : "corporation");
        setSelectedTemplate(templateId);
      }
    }
    
    // Cleanup function
    return () => {
      isMounted = false;
    };
  }, [selectedCertificateType]);

  return (
    <Card className="w-full">
      <CardContent className="pt-6">
        <div className="space-y-6">
          {/* Seleção de Suíte */}
          <div>
            <Label>Selecione a Suíte de Templates</Label>
            <div onClick={stopPropagation}>
              <Tabs 
                defaultValue="education" 
                value={selectedSuite} 
                onValueChange={handleSuiteChange} 
                className="mt-2"
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="education">
                    Education Suite
                  </TabsTrigger>
                  <TabsTrigger value="corporation">
                    Corporation Suite
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="education" className="mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {EDUCATION_TEMPLATES.map(template => (
                      <div
                        key={template.id}
                        className={`border rounded-md p-4 cursor-pointer ${
                          selectedTemplate === template.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                        } ${
                          selectedCertificateType === template.name ? 'border-red-500 ring-2 ring-red-300' : ''
                        }`}
                        onClick={(e) => handleTemplateSelect(template.id, e)}
                      >
                        <div className="text-center">
                          <div className="h-24 flex items-center justify-center mb-2 bg-gray-50 rounded">
                            {/* Template preview - usando representação visual simples em vez de imagens */}
                            <div className="w-32 h-20 border border-gray-300 rounded flex items-center justify-center">
                              <span className="text-sm font-medium text-blue-600">{template.name}</span>
                            </div>
                          </div>
                          <div className="font-medium">{template.name}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="corporation" className="mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {CORPORATION_TEMPLATES.map(template => (
                      <div
                        key={template.id}
                        className={`border rounded-md p-4 cursor-pointer ${
                          selectedTemplate === template.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                        } ${
                          selectedCertificateType === template.name ? 'border-red-500 ring-2 ring-red-300' : ''
                        }`}
                        onClick={(e) => handleTemplateSelect(template.id, e)}
                      >
                        <div className="text-center">
                          <div className="h-24 flex items-center justify-center mb-2 bg-gray-50 rounded">
                            {/* Template preview - usando representação visual simples em vez de imagens */}
                            <div className="w-32 h-20 border border-gray-300 rounded flex items-center justify-center">
                              <span className="text-sm font-medium text-gray-600">{template.name}</span>
                            </div>
                          </div>
                          <div className="font-medium">{template.name}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>

          {selectedTemplate && (
            <>
              {/* Variações de template */}
              <div>
                <Label>Variação do Template</Label>
                <div className="grid grid-cols-5 gap-2 mt-2">
                  {Array.from({ length: 5 }, (_, i) => i + 1).map((num) => (
                    <div
                      key={num}
                      className={`border rounded-md p-2 cursor-pointer text-center ${
                        variation === num.toString() ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setVariation(num.toString());
                      }}
                    >
                      Variação {num}
                    </div>
                  ))}
                </div>
              </div>

              {/* Tipo de Impressão */}
              <div>
                <Label>Tipo de Impressão</Label>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="digital"
                      value="digital"
                      checked={printType === 'digital'}
                      onChange={(e) => {
                        e.stopPropagation();
                        setPrintType('digital');
                      }}
                      className="h-4 w-4"
                    />
                    <Label htmlFor="digital">Digital (Cores vivas)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="print"
                      value="print"
                      checked={printType === 'print'}
                      onChange={(e) => {
                        e.stopPropagation();
                        setPrintType('print');
                      }}
                      className="h-4 w-4"
                    />
                    <Label htmlFor="print">Impresso (Fundo suave)</Label>
                  </div>
                </div>
              </div>

              {/* Upload de Logo - MODIFICADO */}
              <div>
                <Label htmlFor="logo-upload">Logo da Instituição/Empresa</Label>
                <div className="mt-2 flex items-center gap-4">
                  <label 
                    htmlFor="logo-upload"
                    className="border border-dashed border-gray-300 rounded-md p-6 flex flex-col items-center justify-center cursor-pointer"
                  >
                    <Upload className="h-8 w-8 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500">Clique para fazer upload</p>
                    <input 
                      id="logo-upload" 
                      type="file" 
                      accept="image/*" 
                      className="hidden"
                      onChange={handleLogoUpload}
                    />
                  </label>
                  {logo && (
                    <div className="flex-1">
                      <p className="text-sm font-medium mb-1">Logo selecionado:</p>
                      <p className="text-sm text-gray-500">{logo.name}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Dados do Certificado */}
              <div className="space-y-4">
                <Label className="text-base font-medium">Dados do Certificado</Label>
                
                <div>
                  <Label htmlFor="institution-name">Nome da Instituição/Empresa</Label>
                  <div className="flex flex-col mt-1 space-y-1">
                    <Input 
                      id="institution-name"
                      value={institutionName}
                      onChange={(e) => {
                        e.stopPropagation();
                        setInstitutionName(e.target.value);
                      }}
                      placeholder="Nome da Instituição/Empresa"
                    />
                    <p className="text-xs text-gray-500">
                      Registrado na blockchain com o endereço: {walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : '0x0000...0000'}
                    </p>
                  </div>
                </div>

                <div>
                  <Label htmlFor="student-name">Nome do aluno/funcionário/paciente/documento</Label>
                  <Input 
                    id="student-name"
                    value={category}
                    disabled
                    className="mt-1 bg-gray-50"
                  />
                </div>

                <div>
                  <Label htmlFor="id-number">ID/Matrícula/Registro do funcionário/Nº do documento</Label>
                  <Input 
                    id="id-number"
                    value={alphanumericId}
                    disabled
                    className="mt-1 bg-gray-50"
                  />
                </div>

                <div>
                  <Label htmlFor="course-name">Nome do curso/treinamento/certificação</Label>
                  <Input 
                    id="course-name"
                    value={courseName}
                    onChange={(e) => {
                      e.stopPropagation();
                      setCourseName(e.target.value);
                    }}
                    placeholder="Nome do curso/treinamento/certificação"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="completion-date">Data de conclusão</Label>
                  <Input 
                    id="completion-date"
                    type="date"
                    value={completionDate}
                    onChange={(e) => {
                      e.stopPropagation();
                      setCompletionDate(e.target.value);
                    }}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="signature">Assinatura digital</Label>
                  <Input 
                    id="signature"
                    value={signature}
                    onChange={(e) => {
                      e.stopPropagation();
                      setSignature(e.target.value);
                    }}
                    placeholder="Nome do signatário"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="additional-text">Texto adicional</Label>
                  <Input 
                    id="additional-text"
                    value={additionalText}
                    onChange={(e) => {
                      e.stopPropagation();
                      setAdditionalText(e.target.value);
                    }}
                    placeholder="Texto adicional que aparecerá no certificado..."
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="qr-position">Posição do QR Code</Label>
                  <Select
                    value={qrPosition}
                    onValueChange={setQrPosition}
                    defaultValue="bottom-right"
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Selecione a posição" />
                    </SelectTrigger>
                    <SelectContent>
                      {QR_POSITIONS.map(position => (
                        <SelectItem key={position.id} value={position.id}>
                          {position.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Botão de Pré-visualização */}
              <div className="pt-4">
                <Button 
                  type="button" 
                  className="w-full" 
                  onClick={handlePreviewClick}
                >
                  Pré-visualizar Certificado
                </Button>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}