// src/components/verify/ManualComparison.tsx
import { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { verifyDataIntegrity } from '@/lib/ai/mistral-service';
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
    <Card>
      <CardHeader>
        <CardTitle>Comparação Manual de Dados</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Nome na Blockchain</Label>
              <div className="p-2 bg-muted rounded-md mt-1">
                {blockchainData.category}
              </div>
            </div>
            <div>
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
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Dados Adicionais na Blockchain</Label>
                <div className="p-2 bg-muted rounded-md mt-1">
                  {blockchainData.additionalData}
                </div>
              </div>
              <div>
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
        </div>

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
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span>Taxa de Similaridade:</span>
              <div className="flex items-center">
                <div className={`h-2.5 w-24 rounded-full ${
                  similarityScore > 90 ? 'bg-green-500' :
                  similarityScore > 70 ? 'bg-yellow-500' :
                  'bg-red-500'
                }`}>
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${similarityScore}%` }}
                  />
                </div>
                <span className="ml-2">{similarityScore}%</span>
              </div>
            </div>

            {differences.length > 0 ? (
              <Alert variant={similarityScore > 90 ? "default" : "destructive"}>
                {similarityScore > 90 ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
                <AlertDescription>
                  <div className="ml-2">
                    <p className="font-medium">Diferenças encontradas:</p>
                    <ul className="list-disc list-inside mt-2">
                      {differences.map((diff, index) => (
                        <li key={index}>{diff}</li>
                      ))}
                    </ul>
                  </div>
                </AlertDescription>
              </Alert>
            ) : (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  Os dados são idênticos!
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}