// src/lib/ai/ai-config.ts

// Importações dos serviços de IA disponíveis
import * as mistralService from './mistral-service';
import * as geminiService from './gemini-service';

// Interface comum para todos os serviços de IA
export type AIService = typeof mistralService | typeof geminiService;

// Configuração do serviço de IA a ser utilizado
const AI_SERVICE_CONFIG = {
  provider: 'gemini', // 'mistral' ou 'gemini'
};

// Retorna o serviço de IA configurado
export function getAIService(): AIService {
  switch (AI_SERVICE_CONFIG.provider) {
    case 'mistral':
      return mistralService;
    case 'gemini':
      return geminiService;
    default:
      return geminiService; // Gemini como padrão
  }
}

// Funções de conveniência para acessar os serviços
export const validateCertificateData = (data: mistralService.BlockchainData) => 
  getAIService().validateCertificateData(data);

export const verifyDataIntegrity = (
  blockchainData: mistralService.BlockchainData, 
  userData: mistralService.VerificationData
) => getAIService().verifyDataIntegrity(blockchainData, userData);

// Tipos exportados para uso em outros arquivos
export type { 
  ValidationResult, 
  VerificationData, 
  BlockchainData 
} from './gemini-service';