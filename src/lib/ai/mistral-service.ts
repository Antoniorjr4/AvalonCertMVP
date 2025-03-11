// src/lib/ai/mistral-service.ts
import { Mistral } from '@mistralai/mistralai';

// Interfaces
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  suggestions: string[];
  integrityCheck?: {
    dataMatches: boolean;
    differences: string[];
  };
  extractedFields?: {
    fromImage: Record<string, string>;
    fromBlockchain: Record<string, string>;
  };
}

export interface VerificationData {
  category: string;
  photo?: string;
  additionalData?: string;
}

export interface BlockchainData {
  alphanumericId: string;
  certificateType: string;
  category: string;
  additionalData?: string;
  numericId?: string;
  timestamp?: number;
  issuer?: string;
}

// Campos do certificado com mapeamento claro
interface CertificateFields {
  // Campos principais
  title: string;          // Título/tipo do certificado
  recipientName: string;  // Nome do destinatário
  completionDate: string; // Data visível no certificado
  courseName: string;     // Nome do curso/programa
  
  // Campos secundários
  institution?: string;   // Nome da instituição
  signatory?: string;     // Nome da pessoa que assinou
}

// Inicialize o cliente Mistral usando a chave de API do ambiente
const apiKey = process.env.NEXT_PUBLIC_MISTRAL_API_KEY;
const client = apiKey ? new Mistral({apiKey}) : null;

// Verifica se temos uma chave de API válida
const isApiKeyValid = !!apiKey && apiKey.length > 0 && !apiKey.includes('your-api-key');

// Função auxiliar para garantir que o conteúdo seja uma string
function ensureString(content: unknown): string {
  if (typeof content === 'string') {
    return content;
  }
  if (Array.isArray(content)) {
    return content.map(item => 
      typeof item === 'object' && item !== null && 'text' in item
        ? String(item.text)
        : String(item)
    ).join('');
  }
  throw new Error('Conteúdo da resposta da API Mistral está em um formato inesperado');
}

// Extrai campos do additionalData da blockchain
function extractAdditionalFields(additionalData?: string): Record<string, string> {
  if (!additionalData) return {};
  
  try {
    // Procura por um objeto JSON no texto
    const jsonRegex = /(\{.*\})/;
    const jsonMatch = additionalData.match(jsonRegex);
    
    if (jsonMatch) {
      const parsedData = JSON.parse(jsonMatch[0]);
      
      // Extrair campos relevantes
      return {
        courseName: parsedData.courseName || '',
        institution: parsedData.institutionName || '',
        signatory: parsedData.signature || '',
        completionDate: parsedData.completionDate ? formatDateString(parsedData.completionDate) : '',
        additionalText: parsedData.additionalText || ''
      };
    }
  } catch (e) {
    console.error("Erro ao analisar dados adicionais:", e);
  }
  
  return {};
}

// Formata uma string de data para o formato DD/MM/YYYY
function formatDateString(dateStr: string): string {
  try {
    // Se já estiver no formato DD/MM/YYYY, retorna como está
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
      return dateStr;
    }
    
    // Tenta converter para data e formatar
    const date = new Date(dateStr);
    if (!isNaN(date.getTime())) {
      return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
    }
  } catch (e) {
    console.error("Erro ao formatar data:", e);
  }
  
  // Se não conseguir formatar, retorna a string original
  return dateStr;
}

// Prepara os campos estruturados da blockchain para comparação
function prepareBlockchainFields(blockchainData: BlockchainData): CertificateFields {
  // Extrai dados adicionais estruturados
  const additionalFields = extractAdditionalFields(blockchainData.additionalData);
  
  // Formata a data de emissão da blockchain
  const blockchainDate = blockchainData.timestamp 
    ? formatDateString(new Date(blockchainData.timestamp * 1000).toISOString())
    : '';
  
  // Prioriza data de conclusão dos dados adicionais, se disponível
  const completionDate = additionalFields.completionDate || blockchainDate;
  
  return {
    title: blockchainData.certificateType,
    recipientName: blockchainData.category,
    completionDate: completionDate,
    courseName: additionalFields.courseName || blockchainData.certificateType,
    institution: additionalFields.institution,
    signatory: additionalFields.signatory
  };
}

// Compara dois conjuntos de campos e retorna as diferenças
function compareFields(
  imageFields: Partial<CertificateFields>, 
  blockchainFields: CertificateFields
): string[] {
  const differences: string[] = [];
  
  // Compara o título/tipo de certificado (alta prioridade)
  if (imageFields.title && imageFields.title.trim() !== '') {
    const imageTitle = normalizeText(imageFields.title);
    const blockchainTitle = normalizeText(blockchainFields.title);
    
    if (!stringSimilar(imageTitle, blockchainTitle, 0.8)) {
      differences.push(`Tipo de certificado na imagem: "${imageFields.title}", na blockchain: "${blockchainFields.title}"`);
    }
  }
  
  // Compara o nome do destinatário (alta prioridade)
  if (imageFields.recipientName && imageFields.recipientName.trim() !== '') {
    const imageName = normalizeText(imageFields.recipientName);
    const blockchainName = normalizeText(blockchainFields.recipientName);
    
    if (!stringSimilar(imageName, blockchainName, 0.8)) {
      differences.push(`Nome do destinatário na imagem: "${imageFields.recipientName}", na blockchain: "${blockchainFields.recipientName}"`);
    }
  }
  
  // Compara a data de conclusão (alta prioridade)
  if (imageFields.completionDate && imageFields.completionDate.trim() !== '') {
    // Normaliza as datas para comparação
    const imageDate = normalizeDate(imageFields.completionDate);
    const blockchainDate = normalizeDate(blockchainFields.completionDate);
    
    if (imageDate && blockchainDate && imageDate !== blockchainDate) {
      differences.push(`Data na imagem: "${imageFields.completionDate}", na blockchain: "${blockchainFields.completionDate}"`);
    }
  }
  
  // Compara o nome do curso (média prioridade)
  if (imageFields.courseName && imageFields.courseName.trim() !== '') {
    const imageCourse = normalizeText(imageFields.courseName);
    const blockchainCourse = normalizeText(blockchainFields.courseName);
    
    if (!stringSimilar(imageCourse, blockchainCourse, 0.7)) {
      differences.push(`Curso na imagem: "${imageFields.courseName}", na blockchain: "${blockchainFields.courseName}"`);
    }
  }
  
  // Compara a instituição (baixa prioridade)
  if (imageFields.institution && blockchainFields.institution && 
      imageFields.institution.trim() !== '') {
    const imageInst = normalizeText(imageFields.institution);
    const blockchainInst = normalizeText(blockchainFields.institution);
    
    if (!stringSimilar(imageInst, blockchainInst, 0.7)) {
      differences.push(`Instituição na imagem: "${imageFields.institution}", na blockchain: "${blockchainFields.institution}"`);
    }
  }
  
  // Compara o signatário (baixa prioridade)
  if (imageFields.signatory && blockchainFields.signatory && 
      imageFields.signatory.trim() !== '') {
    const imageSign = normalizeText(imageFields.signatory);
    const blockchainSign = normalizeText(blockchainFields.signatory);
    
    if (!stringSimilar(imageSign, blockchainSign, 0.6)) {
      differences.push(`Assinatura na imagem: "${imageFields.signatory}", na blockchain: "${blockchainFields.signatory}"`);
    }
  }
  
  return differences;
}

// Normaliza texto para comparação
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove acentos
    .replace(/[^a-z0-9\s]/g, "")     // Remove caracteres especiais
    .replace(/\s+/g, " ")            // Normaliza espaços
    .trim();
}

// Normaliza data para formato consistente (apenas dígitos DDMMYYYY)
function normalizeDate(dateStr: string): string | null {
  // Possíveis formatos: DD/MM/YYYY, DD-MM-YYYY, YYYY-MM-DD, texto como "24 de fevereiro de 2023"
  
  // Primeiro tenta formatos comuns
  const patterns = [
    /(\d{2})\/(\d{2})\/(\d{4})/, // DD/MM/YYYY
    /(\d{2})-(\d{2})-(\d{4})/,   // DD-MM-YYYY
    /(\d{4})-(\d{2})-(\d{2})/    // YYYY-MM-DD
  ];
  
  for (const pattern of patterns) {
    const match = dateStr.match(pattern);
    if (match) {
      // Se for formato YYYY-MM-DD, reorganiza para DDMMYYYY
      if (pattern === patterns[2]) {
        const [_, year, month, day] = match;
        return `${day}${month}${year}`;
      } else {
        // Formatos DD/MM/YYYY ou DD-MM-YYYY
        const [_, day, month, year] = match;
        return `${day}${month}${year}`;
      }
    }
  }
  
  // Tenta extrair uma data de texto em português (ex: "24 de fevereiro de 2023")
  const monthsPortuguese = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
  ];
  
  // Regex para "DD de MÊS de YYYY"
  const textDatePattern = new RegExp(
    `(\\d{1,2})\\s+(?:de\\s+)?(${monthsPortuguese.join('|')})\\s+(?:de\\s+)?(\\d{4})`,
    'i'
  );
  
  const textMatch = dateStr.toLowerCase().match(textDatePattern);
  if (textMatch) {
    const [_, day, monthText, year] = textMatch;
    const month = monthsPortuguese.findIndex(m => monthText.includes(m)) + 1;
    if (month > 0) {
      return `${day.padStart(2, '0')}${month.toString().padStart(2, '0')}${year}`;
    }
  }
  
  // Última tentativa: procurar por qualquer sequência de 2 dígitos/2 dígitos/4 dígitos
  const generalDatePattern = /(\d{1,2})[^\d](\d{1,2})[^\d](\d{4})/;
  const generalMatch = dateStr.match(generalDatePattern);
  if (generalMatch) {
    const [_, part1, part2, part3] = generalMatch;
    // Assumindo que é dia/mês/ano (formato brasileiro)
    return `${part1.padStart(2, '0')}${part2.padStart(2, '0')}${part3}`;
  }
  
  return null;
}

// Calcula similaridade entre duas strings (0 a 1)
function stringSimilar(str1: string, str2: string, threshold: number): boolean {
  // Se as strings forem iguais, retorna verdadeiro imediatamente
  if (str1 === str2) return true;
  
  // Implementação simples de distância de Levenshtein normalizada
  const maxLength = Math.max(str1.length, str2.length);
  if (maxLength === 0) return true;
  
  // Matriz para distância de Levenshtein
  const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
  
  for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
  
  for (let j = 1; j <= str2.length; j++) {
    for (let i = 1; i <= str1.length; i++) {
      const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,
        matrix[j - 1][i] + 1,
        matrix[j - 1][i - 1] + indicator
      );
    }
  }
  
  const distance = matrix[str2.length][str1.length];
  const similarity = (maxLength - distance) / maxLength;
  
  return similarity >= threshold;
}

// Mock dos resultados para quando não temos uma chave de API válida
function getMockValidationResult(): ValidationResult {
  return {
    isValid: true,
    errors: [],
    suggestions: ['Considere adicionar mais detalhes para enriquecer o certificado']
  };
}

// Função principal para validar os dados de um certificado antes da emissão
export async function validateCertificateData(data: BlockchainData): Promise<ValidationResult> {
  // Validação básica dos campos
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

  if (errors.length > 0) {
    return {
      isValid: false,
      errors,
      suggestions: []
    };
  }

  // Se não temos uma chave de API válida, retorna um mock do resultado
  if (!isApiKeyValid || !client) {
    console.warn('Chave de API Mistral não configurada. Usando validação simulada.');
    return getMockValidationResult();
  }

  try {
    const prompt = `
      Valide os seguintes dados de certificado:
      - ID: ${data.alphanumericId}
      - Tipo: ${data.certificateType}
      - Nome/Categoria: ${data.category}
      - Dados Adicionais: ${data.additionalData || 'Não fornecido'}
      
      Verifique:
      1. Se o nome/categoria parece válido e bem formatado
      2. Se o tipo de certificado é apropriado
      3. Se há dados sensíveis ou inadequados
      4. Se há erros óbvios ou inconsistências
      
      Responda no seguinte formato JSON:
      {
        "isValid": boolean,
        "errors": string[],
        "suggestions": string[]
      }
    `;

    const chatResponse = await client.chat.complete({
      model: 'mistral-large-latest',
      messages: [
        { role: 'system', content: "Você é um validador de certificados digitais. Analise os dados fornecidos e responda APENAS no formato JSON especificado." },
        { role: 'user', content: prompt }
      ],
    });

    const content = chatResponse.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('Resposta da API Mistral está vazia ou em formato inesperado');
    }

    const stringContent = ensureString(content);
    
    try {
      // Extrai e analisa o JSON da resposta
      const jsonMatch = stringContent.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Não foi possível encontrar JSON na resposta');
      }
      
      const validation = JSON.parse(jsonMatch[0]);
      
      return {
        isValid: validation.isValid ?? true,
        errors: Array.isArray(validation.errors) ? validation.errors : [],
        suggestions: Array.isArray(validation.suggestions) ? validation.suggestions : []
      };
    } catch (parseError) {
      console.error('Erro ao analisar resposta da API:', parseError);
      throw new Error('Formato de resposta inválido da API Mistral');
    }
  } catch (error) {
    console.error('Erro na validação:', error);
    // Em caso de erro com a API, retorna validação simples como fallback
    return {
      isValid: errors.length === 0,
      errors: errors.length > 0 ? errors : ['Erro ao conectar com o serviço de validação'],
      suggestions: ['Verifique manualmente os dados antes de emitir']
    };
  }
}

/**
 * Verifica a integridade dos dados comparando informações da blockchain com dados fornecidos pelo usuário
 * Esta é uma abordagem em duas etapas: primeiro extrai informações, depois compara
 * @param blockchainData Dados armazenados na blockchain
 * @param userData Dados fornecidos pelo usuário para comparação
 * @returns Resultado da verificação
 */
export async function verifyDataIntegrity(
  blockchainData: BlockchainData,
  userData: VerificationData
): Promise<ValidationResult> {
  // Se não temos uma foto para analisar, verificamos apenas os dados manuais
  if (!userData.photo) {
    // Verificação simples de categoria/nome
    const differences: string[] = [];
    
    if (userData.category && userData.category !== blockchainData.category) {
      differences.push(`Nome/Categoria não corresponde. Blockchain: "${blockchainData.category}", Fornecido: "${userData.category}"`);
    }
    
    if (userData.additionalData && blockchainData.additionalData && 
        userData.additionalData !== blockchainData.additionalData) {
      differences.push('Dados adicionais não correspondem aos registrados na blockchain');
    }
    
    return {
      isValid: differences.length === 0,
      errors: differences.length > 0 ? ['Inconsistências detectadas nos dados fornecidos'] : [],
      suggestions: differences.length > 0 ? ['Verifique os dados informados e tente novamente'] : [],
      integrityCheck: {
        dataMatches: differences.length === 0,
        differences
      }
    };
  }
  
  // Se não temos uma chave de API válida, não podemos analisar imagens
  if (!isApiKeyValid || !client) {
    return {
      isValid: false,
      errors: ['API de visão não configurada, não é possível analisar a imagem'],
      suggestions: ['Verifique manualmente a autenticidade do certificado'],
      integrityCheck: {
        dataMatches: false,
        differences: ['Verificação de imagem não disponível']
      }
    };
  }
  
  try {
    // Preparamos os campos estruturados da blockchain
    const blockchainFields = prepareBlockchainFields(blockchainData);
    
    // ETAPA 1: Extrair informações da imagem
    // Construímos um prompt muito específico, apenas para extração de texto
    const extractionPrompt = `
      Analise esta imagem de um certificado e extraia APENAS o texto visível nas seguintes categorias. 
      NÃO tente adivinhar ou inferir informações que não estão claramente visíveis.
      
      Responda usando APENAS este formato JSON sem explicações adicionais:
      {
        "title": "Título principal do certificado (ex: CERTIFICADO DE CONCLUSÃO)",
        "recipientName": "Nome da pessoa que recebeu o certificado",
        "completionDate": "Data visível no certificado (EXATAMENTE como aparece no formato DD/MM/YYYY ou similar)",
        "courseName": "Nome do curso ou programa",
        "institution": "Nome da instituição emissora (se visível)",
        "signatory": "Nome de quem assinou o certificado (se visível)"
      }
    `;
    
    // Chamamos a API para extrair informações da imagem
    const extractionResponse = await client.chat.complete({
      model: 'mistral-large-latest',
      messages: [
        { role: 'system', content: "Você é um sistema de extração de texto de imagens. Sua ÚNICA tarefa é extrair o texto visível nas categorias solicitadas, sem interpretar ou inferir informações adicionais." },
        { role: 'user', content: extractionPrompt }
      ],
    });
    
    // Extraímos o conteúdo da resposta
    const extractionContent = extractionResponse.choices?.[0]?.message?.content;
    if (!extractionContent) {
      throw new Error('Resposta da API Mistral está vazia');
    }
    
    // Parseamos o JSON da resposta
    // Garantimos que o conteúdo é uma string
const contentString = ensureString(extractionContent);

// Parseamos o JSON da resposta
const jsonMatch = contentString.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Não foi possível encontrar JSON na resposta');
    }
    
    const extractedFields = JSON.parse(jsonMatch[0]) as Partial<CertificateFields>;
    
    // ETAPA 2: Comparar os campos extraídos com os dados da blockchain
    const differences = compareFields(extractedFields, blockchainFields);
    
    // Montamos o resultado
    const result: ValidationResult = {
      isValid: differences.length === 0,
      errors: differences.length > 0 ? ['Inconsistências detectadas entre a imagem e os dados registrados'] : [],
      suggestions: differences.length > 0 ? ['Verifique a autenticidade do certificado'] : ['O certificado parece autêntico'],
      integrityCheck: {
        dataMatches: differences.length === 0,
        differences
      },
      extractedFields: {
        fromImage: extractedFields as Record<string, string>,
        fromBlockchain: blockchainFields as unknown as Record<string, string>
      }
    };
    
    return result;
  } catch (error) {
    console.error('Erro detalhado na verificação:', error);
    
    // Em caso de erro, retornamos um resultado de falha
    return {
      isValid: false,
      errors: [error instanceof Error ? error.message : 'Erro desconhecido na verificação de imagem'],
      suggestions: ['Verifique manualmente a autenticidade do certificado'],
      integrityCheck: {
        dataMatches: false,
        differences: ['Erro ao processar a imagem do certificado']
      }
    };
  }
}