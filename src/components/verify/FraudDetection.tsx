// src/components/verify/FraudDetection.tsx
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Shield, AlertOctagon } from 'lucide-react';

interface FraudDetectionProps {
  signsOfFraud: string[];
  confidenceLevel: number;
}

export function FraudDetection({ signsOfFraud, confidenceLevel }: FraudDetectionProps) {
  if (signsOfFraud.length === 0) {
    return null;
  }

  // Define a cor com base no nível de confiança
  const getConfidenceColor = () => {
    if (confidenceLevel >= 0.7) return "text-red-700";
    if (confidenceLevel >= 0.4) return "text-amber-700";
    return "text-orange-700";
  };

  // Define o texto com base no nível de confiança
  const getConfidenceText = () => {
    if (confidenceLevel >= 0.7) return "Alta";
    if (confidenceLevel >= 0.4) return "Média";
    return "Baixa";
  };

  return (
    <Card className="bg-red-50 border-red-200 border">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <AlertOctagon className="h-5 w-5 text-red-500" />
          <span>Alerta de Possível Fraude</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <p className="text-red-700 mb-2">
            O sistema de detecção de fraude identificou possíveis sinais de adulteração neste documento.
          </p>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-sm font-medium">Nível de confiança:</span>
            <span className={`text-sm font-bold ${getConfidenceColor()}`}>
              {getConfidenceText()} ({Math.round(confidenceLevel * 100)}%)
            </span>
          </div>
        </div>

        <div>
          <p className="font-medium mb-2">Problemas identificados:</p>
          <ul className="list-disc list-inside text-sm space-y-1">
            {signsOfFraud.map((sign, index) => (
              <li key={index} className={sign.includes('CRÍTICO') ? 'text-red-700 font-medium' : ''}>
                {sign}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 pt-2 border-t border-red-200 text-xs text-gray-600">
          <p className="flex items-center gap-1">
            <AlertTriangle className="h-3 w-3 text-red-500" />
            Recomenda-se verificação adicional antes de aceitar este documento.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}