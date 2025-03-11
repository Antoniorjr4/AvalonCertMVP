// src/components/issue/AISuggestions.tsx
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { LightbulbIcon, Check } from 'lucide-react';

interface AISuggestionsProps {
  suggestions: string[];
  errors: string[];
  onApplySuggestion?: (suggestion: string) => void;
}

export function AISuggestions({ suggestions, errors, onApplySuggestion }: AISuggestionsProps) {
  if (suggestions.length === 0 && errors.length === 0) return null;

  return (
    <Card className="bg-blue-50 border-blue-200">
      <CardContent className="p-4">
        <div className="flex items-start gap-2">
          <LightbulbIcon className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-medium text-blue-800 text-sm mb-2">
              Sugestões para melhorar o certificado
            </h3>
            
            {errors.length > 0 && (
              <div className="mb-2">
                <p className="text-red-600 text-xs font-medium mb-1">Problemas a corrigir:</p>
                <ul className="text-red-700 text-xs space-y-1 list-disc list-inside">
                  {errors.map((error, index) => (
                    <li key={`error-${index}`}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {suggestions.length > 0 && (
              <div>
                <p className="text-blue-600 text-xs font-medium mb-1">Dicas de melhoria:</p>
                <ul className="text-blue-700 text-xs space-y-1">
                  {suggestions.map((suggestion, index) => (
                    <li key={`suggestion-${index}`} className="flex items-start">
                      <span className="mr-1">•</span>
                      <span className="flex-1">{suggestion}</span>
                      {onApplySuggestion && (
                        <button 
                          className="text-blue-500 hover:text-blue-700 flex items-center ml-1"
                          onClick={() => onApplySuggestion(suggestion)}
                        >
                          <Check className="h-3 w-3" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            <p className="text-xs text-gray-500 mt-2">
              Estas sugestões são destinadas a melhorar a qualidade do certificado,
              mas não impedirão sua emissão.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}