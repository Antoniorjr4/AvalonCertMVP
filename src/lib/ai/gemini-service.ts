// src/lib/ai/gemini-service.ts
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold, GoogleGenerativeAIError } from "@google/generative-ai";

// Interfaces
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  suggestions: string[];
  integrityCheck?: {
    dataMatches: boolean;
    differences: string[];
    verdict: string; // Veredito claro para o usuário
    severityLevel: 'high' | 'medium' | 'low' | 'none'; // Nível de gravidade das diferenças
  };
  extractedFields?: {
    fromImage: Record<string, string>;
    fromBlockchain: Record<string, string>;
  };
  fraudDetection?: {
    signsOfFraud: string[];
    confidenceLevel: number;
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
  alphanumericId?: string; // ID alfanumérico visível no certificado
  numericId?: string;
}

// Inicialização da API do Google Generative AI
const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Verifica se temos uma chave de API válida
const isApiKeyValid = !!apiKey && apiKey.length > 0 && !apiKey.includes('your-api-key');

// Extrai campos do additionalData da blockchain
function extractAdditionalFields(additionalData?: string): Record<string, string> {
  if (!additionalData) return {};
  
  try {
    // Tentativa mais robusta de encontrar JSON
    const jsonRegex = /(\{[\s\S]*?\})/;
    const jsonMatch = additionalData.match(jsonRegex);
    
    if (jsonMatch) {
      try {
        const parsedData = JSON.parse(jsonMatch[0]);
        console.log("📦 Dados adicionais extraídos (JSON):", parsedData);
        
        // Normalizar os nomes dos campos para comparação
        return {
          courseName: parsedData.courseName || '',
          institution: parsedData.institutionName || '',
          signatory: parsedData.signature || '', // Extrair a assinatura corretamente
          completionDate: parsedData.completionDate ? formatDateString(parsedData.completionDate) : '',
          additionalText: parsedData.additionalText || ''
        };
      } catch (e) {
        console.error("Erro ao analisar JSON:", e);
      }
    }
    
    // Extração manual de campos comuns em texto não estruturado como fallback
    const fields: Record<string, string> = {};
    
    // Busca por padrões comuns
    const courseMatch = additionalData.match(/curso:?\s*([^,\n]+)/i);
    if (courseMatch) fields.courseName = courseMatch[1].trim();
    
    const instMatch = additionalData.match(/institui[çc][ãa]o:?\s*([^,\n]+)/i);
    if (instMatch) fields.institution = instMatch[1].trim();
    
    const signMatch = additionalData.match(/assinatura:?\s*([^,\n]+)/i);
    if (signMatch) fields.signatory = signMatch[1].trim();
    
    // Busca por datas no formato dd/mm/yyyy ou semelhante
    const dateMatch = additionalData.match(/(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{4})/);
    if (dateMatch) {
      fields.completionDate = `${dateMatch[1].padStart(2, '0')}/${dateMatch[2].padStart(2, '0')}/${dateMatch[3]}`;
    }
    
    console.log("📦 Dados adicionais extraídos (texto):", fields);
    return fields;
  } catch (e) {
    console.error("Erro ao extrair campos:", e);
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
    signatory: additionalFields.signatory,
    alphanumericId: blockchainData.alphanumericId,
    numericId: blockchainData.numericId
  };
}

// =========================================================
// Parte 2: Funções de Comparação e Normalização
// =========================================================

// Compara dois conjuntos de campos e retorna as diferenças
function compareFields(
  imageFields: Partial<CertificateFields>, 
  blockchainFields: CertificateFields,
  blockchainData: BlockchainData
): string[] {
  const differences: string[] = [];
  console.log("🔍 Comparando campos:", JSON.stringify(imageFields), JSON.stringify(blockchainFields));
  
  // COMPARAÇÃO DO ID ALFANUMÉRICO
  // Corrigir: Comparar apenas ID alfanumérico com ID alfanumérico
  if (imageFields.alphanumericId && blockchainData.alphanumericId) {
    console.log(`🔍 Comparando ID alfanumérico: "${imageFields.alphanumericId}" com "${blockchainData.alphanumericId}"`);
    
    // Verificar se os IDs alfanuméricos são exatamente iguais (sem distinção entre maiúsculas/minúsculas)
    if (imageFields.alphanumericId.toUpperCase() !== blockchainData.alphanumericId.toUpperCase()) {
      differences.push(`ID alfanumérico na imagem: "${imageFields.alphanumericId}", na blockchain: "${blockchainData.alphanumericId}"`);
    }
  }
  
  // Compara o título/tipo de certificado
  if (imageFields.title && imageFields.title.trim() !== '') {
    // Primeiro compara strings exatas (detecção precisa)
    const imageTitle = normalizeText(imageFields.title);
    const blockchainTitle = normalizeText(blockchainFields.title);
    
    console.log(`🔍 Comparando título normalizado: "${imageTitle}" com "${blockchainTitle}"`);
    
    // Verifica se há diferenças em datas numéricas especificamente (como 2024 vs 2025)
    const yearPatternImg = imageFields.title.match(/\b(\d{4})\b/);
    const yearPatternBlock = blockchainFields.title.match(/\b(\d{4})\b/);
    
    if (yearPatternImg && yearPatternBlock && yearPatternImg[1] !== yearPatternBlock[1]) {
      differences.push(`Ano no título difere: "${yearPatternImg[1]}" na imagem, "${yearPatternBlock[1]}" na blockchain`);
    }
    else if (!stringSimilar(imageTitle, blockchainTitle, 0.75)) { // Relaxamos um pouco a similaridade
      differences.push(`Tipo de certificado na imagem: "${imageFields.title}", na blockchain: "${blockchainFields.title}"`);
    }
  }
  
  // Compara o nome do destinatário (alta prioridade)
  if (imageFields.recipientName && imageFields.recipientName.trim() !== '') {
    // Verificação com tolerância
    const imageName = normalizeText(imageFields.recipientName);
    const blockchainName = normalizeText(blockchainFields.recipientName);
    
    console.log(`🔍 Comparando nome normalizado: "${imageName}" com "${blockchainName}"`);
    
    if (!stringSimilar(imageName, blockchainName, 0.8)) {
      differences.push(`Nome do destinatário na imagem: "${imageFields.recipientName}", na blockchain: "${blockchainFields.recipientName}"`);
    }
  }
  
  // Compara o nome do curso/evento
  if (imageFields.courseName && imageFields.courseName.trim() !== '') {
    const imageCourse = normalizeText(imageFields.courseName);
    const blockchainCourse = normalizeText(blockchainFields.courseName);
    
    console.log(`🔍 Comparando curso normalizado: "${imageCourse}" com "${blockchainCourse}"`);
    
    // Verificar especificamente anos (2024 vs 2025)
    const yearPatternImg = imageFields.courseName.match(/\b(\d{4})\b/);
    const yearPatternBlock = blockchainFields.courseName.match(/\b(\d{4})\b/);
    
    if (yearPatternImg && yearPatternBlock && yearPatternImg[1] !== yearPatternBlock[1]) {
      differences.push(`Ano no curso/evento difere: "${yearPatternImg[1]}" na imagem, "${yearPatternBlock[1]}" na blockchain`);
    } else if (!stringSimilar(imageCourse, blockchainCourse, 0.7)) {
      differences.push(`Curso/evento na imagem: "${imageFields.courseName}", na blockchain: "${blockchainFields.courseName}"`);
    }
  }
  
  // Compara a data de conclusão
  if (imageFields.completionDate && imageFields.completionDate.trim() !== '') {
    console.log(`🔍 Comparando data: "${imageFields.completionDate}" com "${blockchainFields.completionDate}"`);
    
    // Tenta comparar as datas de forma mais inteligente
    if (!compareDates(imageFields.completionDate, blockchainFields.completionDate)) {
      differences.push(`Data na imagem: "${imageFields.completionDate}", na blockchain: "${blockchainFields.completionDate}"`);
    }
  }
  
  // Compara a instituição (média prioridade)
  if (imageFields.institution && blockchainFields.institution && 
      imageFields.institution.trim() !== '') {
    
    const imageInst = normalizeText(imageFields.institution);
    const blockchainInst = normalizeText(blockchainFields.institution);
    
    console.log(`🔍 Comparando instituição normalizada: "${imageInst}" com "${blockchainInst}"`);
    
    if (!stringSimilar(imageInst, blockchainInst, 0.7)) {
      differences.push(`Instituição na imagem: "${imageFields.institution}", na blockchain: "${blockchainFields.institution}"`);
    }
  }
  
  // CORREÇÃO: Compara o signatário com mais inteligência
  // O signatário pode estar no additionalData do blockchain, não comparar com o category
  if (imageFields.signatory && blockchainFields.signatory && 
      imageFields.signatory.trim() !== '') {
    
    const imageSign = normalizeText(imageFields.signatory);
    const blockchainSign = normalizeText(blockchainFields.signatory);
    
    console.log(`🔍 Comparando assinatura normalizada: "${imageSign}" com "${blockchainSign}"`);
    
    // Assinaturas podem variar mais, então usamos uma tolerância maior
    if (!stringSimilar(imageSign, blockchainSign, 0.6)) {
      // Diferenças na assinatura não são consideradas críticas para a autenticidade
      // do documento, então adicionamos um comentário explicativo
      differences.push(`Assinatura na imagem: "${imageFields.signatory}" difere da assinatura registrada, requer uma análise visual mais detalhada`);
    }
  }
  
  return differences;
}

// Função para comparar datas de forma mais inteligente
function compareDates(date1: string, date2: string): boolean {
  try {
    console.log(`🗓️ Comparando datas: "${date1}" e "${date2}"`);
    
    // Se as strings forem idênticas, retorna true
    if (date1 === date2) return true;
    
    // Tenta extrair apenas números de ambas as datas
    const digitsOnly1 = date1.replace(/\D/g, '');
    const digitsOnly2 = date2.replace(/\D/g, '');
    
    // Se os números extraídos forem idênticos, retorna true
    if (digitsOnly1 === digitsOnly2 && digitsOnly1.length >= 6) {
      console.log("🗓️ Correspondência por dígitos");
      return true;
    }
    
    // Tenta converter para objetos Date
    const extractDate = (dateStr: string) => {
      // Tenta vários formatos comuns
      const patterns = [
        /(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{4})/, // DD/MM/YYYY
        /(\d{4})[\/\.-](\d{1,2})[\/\.-](\d{1,2})/, // YYYY/MM/DD
        // Padrão em português: DD de MÊS de YYYY
        /(\d{1,2})\s+(?:de\s+)?(\w+)\s+(?:de\s+)?(\d{4})/i
      ];
      
      for (const pattern of patterns) {
        const match = dateStr.match(pattern);
        if (match) {
          // Verifica se é formato DD/MM/YYYY ou YYYY/MM/DD
          if (match[1].length === 4) {
            // YYYY/MM/DD
            return new Date(parseInt(match[1]), parseInt(match[2])-1, parseInt(match[3]));
          } else if (match[3].length === 4) {
            // DD/MM/YYYY ou DD de MÊS de YYYY
            if (isNaN(parseInt(match[2]))) {
              // É um nome de mês
              const monthNames = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", 
                                   "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
              const monthIndex = monthNames.findIndex(m => 
                match[2].toLowerCase().includes(m.toLowerCase())
              );
              if (monthIndex >= 0) {
                return new Date(parseInt(match[3]), monthIndex, parseInt(match[1]));
              }
            } else {
              // É um número de mês
              return new Date(parseInt(match[3]), parseInt(match[2])-1, parseInt(match[1]));
            }
          }
        }
      }
      
      // Tenta parse direto
      return new Date(dateStr);
    };
    
    const d1 = extractDate(date1);
    const d2 = extractDate(date2);
    
    console.log(`🗓️ Datas convertidas: "${d1.toISOString()}" e "${d2.toISOString()}"`);
    
    // Verifica se ambas as datas são válidas
    if (!isNaN(d1.getTime()) && !isNaN(d2.getTime())) {
      // Compara apenas o dia, mês e ano
      const match = d1.getDate() === d2.getDate() && 
                    d1.getMonth() === d2.getMonth() && 
                    d1.getFullYear() === d2.getFullYear();
      console.log(`🗓️ Correspondência de data: ${match}`);
      return match;
    }
    
    // Se o mês e o ano corresponderem, já é uma boa correspondência
    // Isso é útil para certificados que podem mostrar apenas mês/ano
    if (!isNaN(d1.getTime()) && !isNaN(d2.getTime())) {
      const monthYearMatch = d1.getMonth() === d2.getMonth() && 
                             d1.getFullYear() === d2.getFullYear();
      if (monthYearMatch) {
        console.log("🗓️ Correspondência de mês/ano");
        return true;
      }
    }
    
    return false;
  } catch (e) {
    console.error("Erro ao comparar datas:", e);
    return false;
  }
}

// Normaliza texto para comparação
function normalizeText(text: string): string {
  // Versão mais tolerante da normalização
  const normalized = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove acentos
    .replace(/[^\w\s]/g, " ")        // Substitui caracteres especiais por espaço
    .replace(/\s+/g, " ")            // Normaliza espaços
    .trim();
    
  return normalized;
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
  
  console.log(`🔡 Similaridade entre "${str1}" e "${str2}": ${similarity.toFixed(2)}, threshold: ${threshold}`);
  
  return similarity >= threshold;
}

// =========================================================
// Parte 3: Detecção de Fraude e Geração de Veredito
// =========================================================

// Verifica se há sinais de fraude na imagem ou dados
function detectFraudSignals(
  imageFields: Partial<CertificateFields>,
  blockchainFields: CertificateFields,
  differences: string[]
): { signsOfFraud: string[], confidenceLevel: number } {
  const signsOfFraud: string[] = [];
  let confidenceLevel = 0;
  
  // DETECÇÃO DE FRAUDES GRAVES - Alterações críticas que indicam falsificação
  
  // Verificar alteração de ID alfanumérico - isso é uma falsificação crítica
  const idDifference = differences.find(diff => diff.includes("ID alfanumérico"));
  if (idDifference) {
    signsOfFraud.push("CRÍTICO: ID alfanumérico foi alterado no documento");
    confidenceLevel += 0.8; // Altamente suspeito
  }
  
  // Verificar alteração de ano em datas - falsificação comum
  const yearDifference = differences.find(diff => diff.includes("Ano"));
  if (yearDifference) {
    signsOfFraud.push("CRÍTICO: Ano foi alterado no documento (possível adulteração de validade)");
    confidenceLevel += 0.7;
  }
  
  // Remover da contagem diferenças não críticas como assinaturas
  const criticalDifferences = differences.filter(diff => 
    !diff.includes("mas isso não afeta a autenticidade") && 
    !diff.includes("Assinatura na imagem:")
  );
  
  // Se houver muitas diferenças críticas, é suspeito
  if (criticalDifferences.length > 3) {
    signsOfFraud.push("Múltiplas discrepâncias entre a imagem e os dados registrados");
    confidenceLevel += 0.3;
  } else if (criticalDifferences.length > 0) {
    signsOfFraud.push("Foram encontradas discrepâncias entre a imagem e os dados registrados");
    confidenceLevel += 0.2;
  }
  
  // Verificar se o nome é muito diferente (potencial fraude grave)
  if (imageFields.recipientName && 
      !stringSimilar(
        normalizeText(imageFields.recipientName), 
        normalizeText(blockchainFields.recipientName), 
        0.5)
     ) {
    signsOfFraud.push("Nome do destinatário significativamente diferente do registrado na blockchain");
    confidenceLevel += 0.5;
  }
  
  // Verificar se o curso/título é muito diferente
  if (imageFields.courseName && 
      !stringSimilar(
        normalizeText(imageFields.courseName), 
        normalizeText(blockchainFields.courseName), 
        0.5)
     ) {
    signsOfFraud.push("Curso/certificação significativamente diferente do registrado na blockchain");
    confidenceLevel += 0.3;
  }
  
  // Limitar a confiança máxima
  confidenceLevel = Math.min(confidenceLevel, 0.95);
  
  return { signsOfFraud, confidenceLevel };
}

// Função para gerar um veredito claro para o usuário
function generateVerdict(
  differences: string[],
  fraudDetection: { signsOfFraud: string[], confidenceLevel: number }
): { text: string, severity: 'high' | 'medium' | 'low' | 'none' } {
  // Filtrar diferenças para ignorar as que são apenas variações de assinatura
  const criticalDifferences = differences.filter(diff => 
    !diff.includes("mas isso não afeta a autenticidade") && 
    !diff.includes("Assinatura na imagem:")
  );
  
  // Se não houver diferenças críticas, o documento é válido
  if (criticalDifferences.length === 0) {
    return { 
      text: "O documento é autêntico e corresponde ao registro na blockchain. Todos os campos verificados estão consistentes com os dados registrados originalmente.",
      severity: 'none'
    };
  }

  // Se há sinais críticos de fraude (ID alterado ou ano alterado)
  const hasCriticalFraud = fraudDetection.signsOfFraud.some(sign => 
    sign.includes('CRÍTICO') || 
    sign.includes('ID alfanumérico foi alterado') ||
    sign.includes('Ano foi alterado')
  );

  // Se tem alto nível de confiança na detecção de fraude
  const hasHighConfidence = fraudDetection.confidenceLevel > 0.7;
  
  // Se há muitas diferenças (mais de 3)
  const hasManyDifferences = criticalDifferences.length > 3;
  
  // Verificar se há discrepância no nome
  const hasNameDiscrepancy = criticalDifferences.some(diff => diff.includes('Nome do destinatário'));
  
  // Verificar se há discrepância no tipo de certificado
  const hasTypeDiscrepancy = criticalDifferences.some(diff => diff.includes('Tipo de certificado'));

  // Com base nas verificações, gerar o veredito
  if (hasCriticalFraud || hasHighConfidence) {
    return {
      text: "ATENÇÃO: Este documento apresenta sinais graves de possível falsificação. Foram encontradas alterações críticas nos dados em comparação com o registro original na blockchain. Recomenda-se considerar este documento como não autêntico e solicitar uma verificação adicional.",
      severity: 'high'
    };
  } else if (hasManyDifferences || hasNameDiscrepancy) {
    return {
      text: "CUIDADO: Este documento apresenta várias inconsistências em comparação com o registro original na blockchain. As diferenças encontradas sugerem possível adulteração. Recomenda-se verificação adicional antes de aceitar este documento.",
      severity: 'medium'
    };
  } else if (hasTypeDiscrepancy || criticalDifferences.length > 1) {
    return {
      text: "AVISO: Foram encontradas algumas discrepâncias entre este documento e o registro original na blockchain. As diferenças podem ser devido a erros de formatação ou pequenas alterações. Recomenda-se verificar as diferenças listadas acima.",
      severity: 'low'
    };
  } else {
    return {
      text: "Existe uma pequena discrepância entre este documento e o registro original na blockchain. A diferença pode ser devido a um erro de formatação ou pequena alteração. Isso geralmente não afeta a autenticidade do documento.",
      severity: 'low'
    };
  }
}

// Mock dos resultados para quando não temos uma chave de API válida
function getMockValidationResult(): ValidationResult {
  return {
    isValid: true,
    errors: [],
    suggestions: ['Considere adicionar mais detalhes para enriquecer o certificado']
  };
}

// =========================================================
// Parte 4: Funções Principais de Validação e Verificação
// =========================================================

// Prompt detalhado para extração de texto de imagens de certificados
const extractionPrompt = `
  Analise com atenção esta imagem de um certificado em português e extraia SOMENTE o texto visível nas seguintes categorias.
  
  MUITO IMPORTANTE:
  - Não faça suposições ou inferências
  - Extraia EXATAMENTE o texto como aparece, incluindo acentos, pontuação e MAIÚSCULAS/minúsculas
  - Preserve a capitalização exata (maiúsculas/minúsculas) das palavras
  - Mantenha os nomes completos com todas as letras e espaços
  - Extraia TODOS os números e códigos, mesmo os que parecem ser IDs ou referências
  - Preste especial atenção a datas e números de identificação
  - ATENÇÃO ESPECIAL: Identifique claramente o ID alfanumérico que normalmente aparece abaixo do nome da pessoa
  - ATENÇÃO ESPECIAL: Note que pode haver assinaturas em cantos diferentes do documento - identifique TODAS elas
  - Se um campo não for visível ou legível, deixe-o vazio
  - Se você tem qualquer dúvida sobre a precisão da extração, prefira omitir a informação
  
  Responda APENAS com este formato JSON (sem explicações ou texto adicional):
  {
    "title": "O título principal do certificado (ex: CERTIFICADO DE CONCLUSÃO)",
    "recipientName": "Nome completo da pessoa",
    "completionDate": "Data exata como aparece (ex: 24/02/2023)",
    "courseName": "Nome exato do curso ou programa",
    "institution": "Nome da instituição emissora (se visível)",
    "signatory": "Nome de quem assinou (se visível)",
    "numericId": "Código numérico com 13 casas decimais, gerado automaticamente pelo contrato, que quando visualizado, fica acima ou abaixo do qr code"
    "alphanumericId": "Qualquer código alfanumérico visível no certificado, exceto o que esteja acima ou abaixo do qr code, esse é o numericid"
  }
`;

// Função principal para validar os dados de um certificado antes da emissão
export async function validateCertificateData(data: BlockchainData): Promise<ValidationResult> {
  // Validação básica dos campos
  const errors: string[] = [];
  const suggestions: string[] = [];
  
  // Verificações de dados básicos (mantém o que já existe)
  if (!/^[A-Za-z0-9]{8,64}$/.test(data.alphanumericId)) {
    errors.push('ID deve conter entre 8 e 64 caracteres alfanuméricos');
  }
  if (!data.certificateType) {
    errors.push('Tipo de certificado é obrigatório');
  }
  if (!data.category || data.category.length < 3) {
    errors.push('Nome/Categoria deve ter pelo menos 3 caracteres');
  }

  // Adicionar sugestões baseadas em padrões comuns
  
  // Verificar se o nome está em minúsculas ou maiúsculas incorretamente
  if (data.category) {
    if (data.category === data.category.toLowerCase()) {
      suggestions.push(`Considere usar maiúsculas no início de cada palavra do nome: "${toTitleCase(data.category)}"`);
    } else if (data.category === data.category.toUpperCase()) {
      suggestions.push(`Evite usar apenas letras maiúsculas no nome, considere: "${toTitleCase(data.category)}"`);
    }
  }
  
  // Verificar dados adicionais
  if (data.additionalData) {
    // Sugerir acentos se parecer estar faltando
    if (/\b(nao|esta|voce|tambem|periodo|referencia|conclusao|formacao)\b/i.test(data.additionalData)) {
      suggestions.push('Considere usar acentuação correta em palavras como "não", "está", "você", "também", "período", "referência", "conclusão", "formação"');
    }
    
    // Verificar se há datas no formato errado
    if (/\b\d{1,2}\/\d{1,2}\/\d{2}\b/.test(data.additionalData)) {
      suggestions.push('As datas devem incluir o ano completo (ex: DD/MM/AAAA) em vez de apenas dois dígitos');
    }
    
    // Sugerir melhorias em textos muito curtos
    if (data.additionalData.length < 20) {
      suggestions.push('Considere adicionar mais detalhes nos dados extras, como duração, conteúdo ou competências adquiridas');
    }
  } else {
    suggestions.push('Adicionar dados extras pode enriquecer o certificado com informações como carga horária, conteúdo programático ou competências adquiridas');
  }

  if (errors.length > 0) {
    return {
      isValid: false, // Ainda indicamos os problemas, mas não bloqueamos a emissão
      errors,
      suggestions
    };
  }

  // Se não temos uma chave de API válida, retorna um mock do resultado com sugestões úteis
  if (!isApiKeyValid || !genAI) {
    console.warn('Chave de API Gemini não configurada. Usando validação simulada.');
    return {
      isValid: true,
      errors: [],
      suggestions: suggestions.length > 0 ? suggestions : [
        'Considere adicionar informações sobre a carga horária do curso/treinamento',
        'Adicione detalhes sobre o conteúdo programático ou competências adquiridas',
        'Verificar ortografia e acentuação nos textos inseridos'
      ]
    };
  }

  try {
    // Configuração do modelo Gemini
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash",
      safetySettings: [
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
      ],
    });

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

    const result = await model.generateContent(prompt);
    const response = result.response;
    const textResponse = response.text();

    try {
      // Extrai e analisa o JSON da resposta
      const jsonMatch = textResponse.match(/\{[\s\S]*\}/);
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
      throw new Error('Formato de resposta inválido da API Gemini');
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

function toTitleCase(str: string): string {
  return str.replace(
    /\w\S*/g, 
    (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase()
  );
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
  console.log("🚀 Iniciando verificação de integridade...");
  console.log("📝 Dados da blockchain:", JSON.stringify(blockchainData, null, 2));
  console.log("👤 Dados do usuário:", JSON.stringify(userData, null, 2));

  // Se não temos uma foto para analisar, verificamos apenas os dados manuais
  if (!userData.photo) {
    console.log("⚠️ Sem foto para análise, realizando verificação básica...");
    const differences: string[] = [];
    if (userData.category && userData.category !== blockchainData.category) {
      differences.push(`Nome/Categoria não corresponde. Blockchain: "${blockchainData.category}", Fornecido: "${userData.category}"`);
    }
    if (userData.additionalData && blockchainData.additionalData &&
        userData.additionalData !== blockchainData.additionalData) {
      differences.push('Dados adicionais não correspondem aos registrados na blockchain');
    }

    console.log("✅ Verificação básica concluída. Diferenças:", differences);
    
    // Gerar veredito básico para comparação manual
    const verdict = differences.length === 0 
      ? {
          text: "Os dados informados correspondem exatamente aos registrados na blockchain.",
          severity: 'none' as const
        }
      : {
          text: "Existem discrepâncias entre os dados informados e os registrados na blockchain. Verifique as diferenças listadas acima.",
          severity: 'medium' as const
        };
    
    return {
      isValid: differences.length === 0,
      errors: differences.length > 0 ? ['Inconsistências detectadas nos dados fornecidos'] : [],
      suggestions: differences.length > 0 ? ['Verifique os dados informados e tente novamente'] : [],
      integrityCheck: {
        dataMatches: differences.length === 0,
        differences,
        verdict: verdict.text,
        severityLevel: verdict.severity
      }
    };
  }

  // Se não temos uma chave de API válida, não podemos analisar imagens
  if (!isApiKeyValid || !genAI) {
    console.log("❌ API Gemini não configurada");
    return {
      isValid: false,
      errors: ['API Gemini não configurada, não é possível analisar a imagem'],
      suggestions: ['Verifique manualmente a autenticidade do certificado'],
      integrityCheck: {
        dataMatches: false,
        differences: ['Verificação de imagem não disponível'],
        verdict: "Verificação de imagem não disponível - API não configurada",
        severityLevel: 'medium'
      }
    };
  }

  try {
    // Preparamos os campos estruturados da blockchain
    const blockchainFields = prepareBlockchainFields(blockchainData);
    console.log("📋 Campos estruturados da blockchain:", JSON.stringify(blockchainFields, null, 2));

    // Configuração do modelo Gemini
    console.log("⚙️ Configurando modelo Gemini...");
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      safetySettings: [
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
      ],
    });

    // Verificar se a string base64 da imagem tem o prefixo correto
    let base64Image = userData.photo;
    if (base64Image && !base64Image.startsWith('data:image/')) {
      console.log("🖼️ Ajustando formato da imagem base64...");
      base64Image = `data:image/jpeg;base64,${base64Image.replace(/^data:image\/\w+;base64,/, '')}`;
    }

    console.log("🔍 Enviando imagem para Gemini...");
    const imagePart = {
      inlineData: {
        mimeType: "image/jpeg",
        data: base64Image!.replace(/^data:image\/\w+;base64,/, "")
      }
    };
    const textPart = { text: extractionPrompt };

    const geminiResult = await model.generateContent([imagePart, textPart]);
    const response = geminiResult.response;
    const textResponse = response.text();
    console.log("✅ Resposta do Gemini:", textResponse.substring(0, 200));

    const jsonMatch = textResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Não foi possível encontrar JSON na resposta');
    }

    const extractedFields = JSON.parse(jsonMatch[0]) as Partial<CertificateFields>;
    console.log("📄 Campos extraídos:", JSON.stringify(extractedFields, null, 2));

    const differences = compareFields(extractedFields, blockchainFields, blockchainData);
    console.log("🔄 Diferenças encontradas:", differences);
    
    // Detecção de fraude com base nas diferenças
    const fraudDetection = detectFraudSignals(extractedFields, blockchainFields, differences);
    console.log("🔎 Detecção de fraude:", fraudDetection);

    // Gerar veredito baseado nas diferenças e detecção de fraude
    const verdict = generateVerdict(differences, fraudDetection);
    
    const validationResult: ValidationResult = {
      isValid: differences.length === 0,
      errors: differences.length > 0 ? ['Inconsistências detectadas entre a imagem e os dados registrados'] : [],
      suggestions: differences.length > 0 ? ['Verifique a autenticidade do certificado'] : ['O certificado parece autêntico'],
      integrityCheck: {
        dataMatches: differences.length === 0,
        differences,
        verdict: verdict.text,
        severityLevel: verdict.severity
      },
      extractedFields: {
        fromImage: extractedFields as Record<string, string>,
        fromBlockchain: blockchainFields as unknown as Record<string, string>
      },
      fraudDetection: differences.length > 0 ? fraudDetection : {
        signsOfFraud: [],
        confidenceLevel: 0
      }
    };

    console.log("✨ Resultado da validação:", JSON.stringify(validationResult, null, 2));
    return validationResult;

  } catch (error) {
    console.error('❌ Erro detalhado na verificação:', error);
    let errorMessage = "Erro desconhecido na verificação de imagem";
    if (error instanceof GoogleGenerativeAIError) {
      errorMessage = `Erro da API Gemini: ${error.message}`;
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    return {
      isValid: false,
      errors: [errorMessage],
      suggestions: ['Verifique manualmente a autenticidade do certificado'],
      integrityCheck: {
        dataMatches: false,
        differences: ['Erro ao processar a imagem do certificado'],
        verdict: `Erro na verificação: ${errorMessage}`,
        severityLevel: 'medium'
      }
    };
  }
}