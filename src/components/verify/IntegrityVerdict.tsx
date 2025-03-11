// src/components/verify/IntegrityVerdict.tsx
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';

interface IntegrityVerdictProps {
  verdict: string;
  severity: 'high' | 'medium' | 'low' | 'none';
  differences?: string[];
}

export function IntegrityVerdict({ verdict, severity, differences = [] }: IntegrityVerdictProps) {
  // Configurações com base na severidade
  const config = {
    high: {
      icon: <AlertTriangle className="h-5 w-5 text-red-500" />,
      title: "Verificação de Integridade - Alerta Crítico",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      textColor: "text-red-700"
    },
    medium: {
      icon: <AlertCircle className="h-5 w-5 text-amber-500" />,
      title: "Verificação de Integridade - Aviso",
      bgColor: "bg-amber-50",
      borderColor: "border-amber-200",
      textColor: "text-amber-700"
    },
    low: {
      icon: <AlertCircle className="h-5 w-5 text-orange-500" />,
      title: "Verificação de Integridade - Atenção",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200",
      textColor: "text-orange-700"
    },
    none: {
      icon: <CheckCircle className="h-5 w-5 text-green-500" />,
      title: "Verificação de Integridade - Sucesso",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      textColor: "text-green-700"
    }
  };

  const { icon, title, bgColor, borderColor, textColor } = config[severity];

  return (
    <Card className={`${bgColor} ${borderColor} border`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          {icon}
          <span>{title}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`${textColor} mb-4`}>
          {verdict}
        </div>

        {differences.length > 0 && (
          <div className="mt-3">
            <p className="font-medium mb-2">Diferenças encontradas:</p>
            <ul className="list-disc list-inside text-sm space-y-1">
              {differences.map((diff, index) => (
                <li key={index}>{diff}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-4 pt-2 border-t border-gray-200 text-xs text-gray-500">
          <p className="flex items-center gap-1">
            <Shield className="h-3 w-3" />
            Esta análise foi realizada pela verificação de integridade AvalonCert
          </p>
        </div>
      </CardContent>
    </Card>
  );
}