// src/components/verify/ManualComparison.tsx
import { useState, useEffect } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { verifyDataIntegrity } from '@/lib/ai/gemini-service';
import { Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ManualComparisonProps {
  blockchainData: {
    alphanumericId: string;
    certificateType: string;
    category: string;
    additionalData?: string;
  };
}

export function ManualComparison({ blockchainData }: ManualComparisonProps) {
  const [userInput, setUserInput] = useState({
    category: '',
    additionalData: ''
  });
  const [isComparing, setIsComparing] = useState(false);
  const [differences, setDifferences] = useState<string[]>([]);
  const [similarityScore, setSimilarityScore] = useState<number | null>(null);

  // Efeito para preencher o campo de categoria com dados da blockchain
  useEffect(() => {
    if (blockchainData.category) {
      setUserInput(prev => ({
        ...prev,
        category: blockchainData.category
      }));
    }
  }, [blockchainData.category]);

  // Função para extrair dados relevantes do additionalData (se for JSON)
  const extractAdditionalData = (data?: string): string => {
    if (!data) return '';
    
    try {
      const jsonRegex = /(\{.*\})/;
      const jsonMatch = data.match(jsonRegex);
      
      if (jsonMatch) {
        const parsedData = JSON.parse(jsonMatch[0]);
        
        let extractedData = '';
        if (parsedData.courseName) {
          extractedData += `Curso/Certificação: ${parsedData.courseName}\n`;
        }
        if (parsedData.institutionName) {
          extractedData += `Instituição: ${parsedData.institutionName}\n`;
        }
        if (parsedData.additionalText) {
          extractedData += `${parsedData.additionalText}\n`;
        }
        
        return extractedData.trim();
      }
    } catch (e) {
      console.error("Erro ao extrair dados adicionais:", e);
    }
    
    return data;
  };

  // Efeito para preencher dados adicionais
  useEffect(() => {
    if (blockchainData.additionalData) {
      const extractedData = extractAdditionalData(blockchainData.additionalData);
      setUserInput(prev => ({
        ...prev,
        additionalData: extractedData
      }));
    }
  }, [blockchainData.additionalData]);

  const handleCompare = async () => {
    setIsComparing(true);
    try {
      const result = await verifyDataIntegrity(blockchainData, {
        category: userInput.category,
        additionalData: userInput.additionalData
      });

      setDifferences(result.integrityCheck?.differences || []);
      // Calcula um score básico de similaridade
      const score = calculateSimilarityScore(
        blockchainData.category, 
        userInput.category
      );
      setSimilarityScore(score);

    } catch (error) {
      console.error('Erro na comparação:', error);
    } finally {
      setIsComparing(false);
    }
  };

  const calculateSimilarityScore = (str1: string, str2: string): number => {
    const s1 = str1.toLowerCase();
    const s2 = str2.toLowerCase();
    
    // Remove espaços extras e caracteres especiais
    const normalize = (s: string) => 
      s.replace(/\s+/g, ' ')
       .trim()
       .normalize('NFD')
       .replace(/[\u0300-\u036f]/g, '');
    
    const n1 = normalize(s1);
    const n2 = normalize(s2);
    
    if (n1 === n2) return 100;
    
    // Calcula a distância de Levenshtein
    const matrix = Array(n2.length + 1).fill(null).map(() => 
      Array(n1.length + 1).fill(null)
    );

    for (let i = 0; i <= n1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= n2.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= n2.length; j++) {
      for (let i = 1; i <= n1.length; i++) {
        const indicator = n1[i - 1] === n2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + indicator
        );
      }
    }

    const distance = matrix[n2.length][n1.length];
    const maxLength = Math.max(n1.length, n2.length);
    const similarity = ((maxLength - distance) / maxLength) * 100;
    
    return Math.round(similarity);
  };

  return (
    <div className="space-y-6">
      <div className="text-sm text-gray-500 mb-4">
        <p>
          Esta ferramenta permite comparar os dados registrados na blockchain com os dados 
          presentes no certificado físico ou digital que você está visualizando.
        </p>
      </div>
    
      <div className="grid gap-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Nome na Blockchain</Label>
            <div className="p-3 bg-gray-50 rounded-md border text-sm">
              {blockchainData.category}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Nome no Documento Físico</Label>
            <Input
              value={userInput.category}
              onChange={(e) => setUserInput(prev => ({
                ...prev,
                category: e.target.value
              }))}
              placeholder="Digite o nome exatamente como está no documento"
            />
          </div>
        </div>

        {blockchainData.additionalData && (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Dados Adicionais na Blockchain</Label>
              <div className="p-3 bg-gray-50 rounded-md border text-sm whitespace-pre-wrap max-h-40 overflow-y-auto">
                {extractAdditionalData(blockchainData.additionalData)}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Dados Adicionais no Documento</Label>
              <Input
                value={userInput.additionalData}
                onChange={(e) => setUserInput(prev => ({
                  ...prev,
                  additionalData: e.target.value
                }))}
                placeholder="Digite os dados adicionais do documento"
              />
            </div>
          </div>
        )}

        <Button
          onClick={handleCompare}
          disabled={isComparing || !userInput.category}
          className="w-full"
        >
          {isComparing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Comparando...
            </>
          ) : (
            "Comparar Dados"
          )}
        </Button>

        {similarityScore !== null && (
          <div className="space-y-4 mt-4 p-4 bg-gray-50 rounded-lg border">
            <div className="flex items-center justify-between">
              <span className="font-medium">Taxa de Similaridade:</span>
              <div className="flex items-center space-x-2">
                <div className="w-40 h-2.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      similarityScore > 90 ? 'bg-green-500' :
                      similarityScore > 70 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${similarityScore}%` }}
                  />
                </div>
                <span className={`font-medium ${
                  similarityScore > 90 ? 'text-green-600' :
                  similarityScore > 70 ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {similarityScore}%
                </span>
              </div>
            </div>

            {differences.length > 0 ? (
              <Alert variant={similarityScore > 90 ? "default" : "destructive"} className="mt-4">
                {similarityScore > 90 ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
                <AlertDescription>
                  <div className="space-y-2 mt-2">
                    <p className="font-medium">Diferenças encontradas:</p>
                    <ul className="list-disc list-inside text-sm">
                      {differences.map((diff, index) => (
                        <li key={index}>{diff}</li>
                      ))}
                    </ul>
                  </div>
                </AlertDescription>
              </Alert>
            ) : (
              <Alert className="mt-4">
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  Os dados correspondem exatamente aos registrados na blockchain!
                </AlertDescription>
              </Alert>
            )}
            
            <div className="text-sm text-gray-500 pt-2 border-t">
              <p className="font-medium mb-1">Interpretação:</p>
              {similarityScore > 90 ? (
                <p>Alta similaridade: O documento parece autêntico e corresponde ao registro na blockchain.</p>
              ) : similarityScore > 70 ? (
                <p>Similaridade moderada: Existem algumas diferenças, porém podem ser apenas variações de formatação.</p>
              ) : (
                <p>Baixa similaridade: Existem diferenças significativas que podem indicar problemas de autenticidade.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}