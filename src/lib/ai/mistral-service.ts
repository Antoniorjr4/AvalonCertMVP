// src/lib/ai/mistral-service.ts

// Interfaces
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  suggestions: string[];
  integrityCheck?: {
    dataMatches: boolean;
    differences: string[];
  };
}

export interface VerificationData {
  category: string;
  photo?: string;
}

export interface BlockchainData {
  alphanumericId: string;
  certificateType: string;
  category: string;
  additionalData?: string;
}

// Constantes
const MISTRAL_API_URL = 'https://api.mistral.ai/v1/chat/completions';
const API_KEY = process.env.NEXT_PUBLIC_MISTRAL_API_KEY;

// Funções principais
export async function validateCertificateData(data: BlockchainData): Promise<ValidationResult> {
  // Primeiro fazemos validação local básica
  const errors: string[] = [];
  
  if (!/^[A-Za-z0-9]{8,64}$/.test(data.alphanumericId)) {
    errors.push('ID deve conter entre 8 e 64 caracteres alfanuméricos');
  }
  
  if (!data.certificateType) {
    errors.push('Tipo de certificado é obrigatório');
  }
  
  if (!data.category || data.category.length < 3) {
    errors.push('Nome/Categoria deve ter pelo menos 3 caracteres');
  }

  // Se houver erros básicos, retornamos imediatamente
  if (errors.length > 0) {
    return {
      isValid: false,
      errors,
      suggestions: []
    };
  }

  try {
    const response = await fetch(MISTRAL_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: "mistral-tiny",
        messages: [
          {
            role: "system",
            content: "Você é um validador de certificados digitais. Analise os dados fornecidos e responda APENAS no formato JSON com as chaves 'isValid' (boolean), 'errors' (array de strings) e 'suggestions' (array de strings)."
          },
          {
            role: "user",
            content: `Valide os seguintes dados de certificado:
              - ID: ${data.alphanumericId}
              - Tipo: ${data.certificateType}
              - Nome/Categoria: ${data.category}
              - Dados Adicionais: ${data.additionalData || 'Não fornecido'}
              
              Verifique:
              1. Se o nome/categoria parece válido e bem formatado
              2. Se o tipo de certificado é apropriado
              3. Se há dados sensíveis ou inadequados
              4. Se há erros óbvios ou inconsistências`
          }
        ],
        temperature: 0.1,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      throw new Error('Erro na chamada da API Mistral');
    }

    const result = await response.json();
    const aiResponse = result.choices[0].message.content;
    
    try {
      // Tenta fazer o parse da resposta
      const parsedResponse = JSON.parse(aiResponse);
      return {
        isValid: parsedResponse.isValid ?? true,
        errors: Array.isArray(parsedResponse.errors) ? parsedResponse.errors : [],
        suggestions: Array.isArray(parsedResponse.suggestions) ? parsedResponse.suggestions : []
      };
    } catch (parseError) {
      console.error('Erro ao fazer parse da resposta:', aiResponse);
      return {
        isValid: true,
        errors: [],
        suggestions: ['Não foi possível realizar a validação avançada']
      };
    }
  } catch (error) {
    console.error('Erro na validação:', error);
    return {
      isValid: true,
      errors: [],
      suggestions: ['Erro ao conectar com o serviço de validação']
    };
  }
}

export async function verifyDataIntegrity(
  blockchainData: BlockchainData,
  userData: VerificationData
): Promise<ValidationResult> {
  try {
    const prompt = `
      Compare os seguintes dados e identifique possíveis discrepâncias ou fraudes:

      Dados registrados na blockchain:
      Nome/Categoria: ${blockchainData.category}
      ID: ${blockchainData.alphanumericId}
      Tipo: ${blockchainData.certificateType}

      Dados fornecidos para verificação:
      Nome/Categoria: ${userData.category}
      ${userData.photo ? 'Foto fornecida em base64' : 'Sem foto fornecida'}

      Analise:
      1. Se os nomes correspondem exatamente ou têm apenas diferenças de formatação
      2. Se há tentativa de falsificação
      3. Se as diferenças são significativas ou apenas variações aceitáveis
      ${userData.photo ? '4. Análise visual da foto se disponível' : ''}

      Retorne no formato JSON:
      {
        "isValid": boolean,
        "errors": string[],
        "suggestions": string[],
        "integrityCheck": {
          "dataMatches": boolean,
          "differences": string[]
        }
      }
    `;

    const response = await fetch(MISTRAL_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: "mistral-tiny",
        messages: [
          {
            role: "system",
            content: "Você é um sistema de verificação de integridade de certificados digitais, especializado em detectar fraudes e inconsistências."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.1
      })
    });

    if (!response.ok) {
      throw new Error('Erro na chamada da API Mistral');
    }

    const result = await response.json();
    const validation = JSON.parse(result.choices[0].message.content);

    return validation;
  } catch (error) {
    console.error('Erro na verificação:', error);
    return {
      isValid: false,
      errors: ['Erro ao realizar verificação de integridade'],
      suggestions: ['Tente novamente mais tarde'],
      integrityCheck: {
        dataMatches: false,
        differences: ['Não foi possível completar a verificação']
      }
    };
  }
}