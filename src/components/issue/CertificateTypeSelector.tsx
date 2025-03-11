// src/components/issue/CertificateTypeSelector.tsx
import React from 'react';
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface CertificateTypeSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export function CertificateTypeSelector({ value, onChange }: CertificateTypeSelectorProps) {
  // Tipos de certificado agrupados por suite
  const educationTypes = [
    { value: 'Diploma', label: 'Diploma' },
    { value: 'Certificado de Conclusão', label: 'Certificado de Conclusão' },
    { value: 'Histórico Escolar', label: 'Histórico Escolar' },
    { value: 'Declaração', label: 'Declaração' },
    { value: 'Certificado de Frequência', label: 'Certificado de Frequência' },
  ];

  const corporationTypes = [
    { value: 'Certificado Profissional', label: 'Certificado Profissional' },
    { value: 'Treinamento', label: 'Treinamento' },
    { value: 'Participação em Evento', label: 'Participação em Evento' },
    { value: 'Laudo Técnico', label: 'Laudo Técnico' },
    { value: 'Certificado de Conformidade', label: 'Certificado de Conformidade' },
    { value: 'Outro', label: 'Outro...' },
  ];

  return (
    <div className="space-y-4">
      <RadioGroup value={value} onValueChange={onChange} className="space-y-6">
        <div>
          <div className="mb-2 font-medium text-sm text-blue-700 border-b pb-1">
            Education Suite
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {educationTypes.map((type) => (
              <div key={type.value} className="flex items-center space-x-2">
                <RadioGroupItem value={type.value} id={`type-${type.value}`} />
                <Label htmlFor={`type-${type.value}`} className="cursor-pointer text-sm">
                  {type.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 font-medium text-sm text-amber-700 border-b pb-1">
            Corporation Suite
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {corporationTypes.map((type) => (
              <div key={type.value} className="flex items-center space-x-2">
                <RadioGroupItem value={type.value} id={`type-${type.value}`} />
                <Label htmlFor={`type-${type.value}`} className="cursor-pointer text-sm">
                  {type.label}
                </Label>
              </div>
            ))}
          </div>
        </div>
      </RadioGroup>
    </div>
  );
}