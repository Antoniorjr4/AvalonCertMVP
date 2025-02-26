import React, { useState } from 'react';
import { Card, CardContent } from "../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "../ui/select";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Switch } from "../ui/switch";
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
}

export function TemplateSelector({ 
  alphanumericId, 
  category, 
  walletAddress,
  onPreview 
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

  // Manipular upload de logo
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLogo(e.target.files[0]);
    }
  };

  // Função para gerar pré-visualização
  const handlePreview = () => {
    onPreview({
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
    });
  };

  return (
    <Card className="w-full">
      <CardContent className="pt-6">
        <div className="space-y-6">
          {/* Seleção de Suíte */}
          <div>
            <Label>Selecione a Suíte de Templates</Label>
            <Tabs defaultValue="education" className="mt-2">
  <TabsList className="grid w-full grid-cols-2">
    <TabsTrigger 
      value="education" 
      onClick={() => setSelectedSuite('education')}
    >
      Education Suite
    </TabsTrigger>
    <TabsTrigger 
      value="corporation" 
      onClick={() => setSelectedSuite('corporation')}
    >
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
                      }`}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <div className="text-center">
                        <div className="h-24 flex items-center justify-center mb-2">
                          <img 
                            src={`/templates/education/${template.id}.png`} 
                            alt={template.name}
                            className="max-h-full"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = '/templates/placeholder.png';
                            }}
                          />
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
                      }`}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <div className="text-center">
                        <div className="h-24 flex items-center justify-center mb-2">
                          <img 
                            src={`/templates/corporation/${template.id}.png`} 
                            alt={template.name}
                            className="max-h-full"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = '/templates/placeholder.png';
                            }}
                          />
                        </div>
                        <div className="font-medium">{template.name}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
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
                      onClick={() => setVariation(num.toString())}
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
                      onChange={() => setPrintType('digital')}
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
                      onChange={() => setPrintType('print')}
                      className="h-4 w-4"
                    />
                    <Label htmlFor="print">Impresso (Fundo suave)</Label>
                  </div>
                </div>
              </div>

              {/* Upload de Logo */}
              <div>
                <Label>Logo da Instituição/Empresa</Label>
                <div className="mt-2 flex items-center gap-4">
                  <div 
                    className="border border-dashed border-gray-300 rounded-md p-6 flex flex-col items-center justify-center cursor-pointer"
                    onClick={() => document.getElementById('logo-upload')?.click()}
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
                  </div>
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
                      onChange={(e) => setInstitutionName(e.target.value)}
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
                    onChange={(e) => setCourseName(e.target.value)}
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
                    onChange={(e) => setCompletionDate(e.target.value)}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="signature">Assinatura digital</Label>
                  <Input 
                    id="signature"
                    value={signature}
                    onChange={(e) => setSignature(e.target.value)}
                    placeholder="Nome do signatário"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="additional-text">Texto adicional</Label>
                  <Input 
                    id="additional-text"
                    value={additionalText}
                    onChange={(e) => setAdditionalText(e.target.value)}
                    placeholder="Texto adicional que aparecerá no certificado..."
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="qr-position">Posição do QR Code</Label>
                  <Select defaultValue="bottom-right" onValueChange={setQrPosition}>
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
                  onClick={handlePreview}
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