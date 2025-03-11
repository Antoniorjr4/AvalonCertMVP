// src/lib/blockchain/contract-manager.ts
import { ethers } from 'ethers';
import { Certificate } from '@/types/certificate';

export const CONTRACT_ADDRESS = '0xd2B663A23AdD33370720759944c367982e765A84';

export const CONTRACT_ABI = [
  // Eventos
  "event CertificateIssued(uint256 indexed numericId, string alphanumericId, string certificateType, string category, string additionalData, address indexed issuer, uint256 timestamp, uint256 indexed batchId)",
  "event CertificatesBatchIssued(uint256 indexed batchId, address indexed issuer, uint256[] numericIds, string[] alphanumericIds, string certificateType, string category, string additionalData, uint256 timestamp)",
  "event CertificatesBatchStarted(uint256 indexed batchId, address indexed issuer, uint256 expectedSize, uint256 timestamp)",
  "event CertificatesBatchCompleted(uint256 indexed batchId, address indexed issuer, uint256 totalIssued, uint256 timestamp)",
  "event CertificateInvalidated(uint256 indexed numericId, address indexed invalidator, uint256 timestamp)",
  
  // Funções de Leitura
  "function verifyCertificate(uint256 numericId) view returns (string alphanumericId, string certificateType, string category, string additionalData, uint256 timestamp, bool isValid, address issuer, uint256 batchId)",
  "function certificatesByNumericId(uint256) view returns (string alphanumericId, string certificateType, string category, string additionalData, uint256 timestamp, bool isValid, address issuer, uint256 batchId)",
  "function issuedCount(address) view returns (uint256)",
  "function lastResetTime(address) view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function CERTIFICATE_COST() view returns (uint256)",
  "function MAX_DAILY_CERTS() view returns (uint256)",
  
  // Funções de Escrita
  "function issueCertificate(string memory alphanumericId, string memory certificateType, string memory category, string memory additionalData) public",
  "function issueCertificatesBatch(string[] memory alphanumericIds, string memory certificateType, string memory category, string memory additionalData, bool emitIndividualLogs) public",
  "function invalidateCertificate(uint256 numericId) public",
  "function pause() public",
  "function unpause() public"
];


export class ContractManager {
  private contract: ethers.Contract;
  private signer: ethers.Signer;
  private provider: ethers.providers.Provider;
  private _lastCertificateCall: number = 0;
  private _lastBatchCall: number = 0;

  constructor(provider: ethers.providers.Provider, signer: ethers.Signer) {
    this.provider = provider;
    this.signer = signer;
    this.contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
  }

  private getSignedContract() {
    return this.contract.connect(this.signer);
  }

  private async ensureCorrectNetwork() {
    try {
      const network = await this.provider.getNetwork();
      if (network.chainId !== 137) { // 137 é o chainId da Polygon Mainnet
        throw new Error('Por favor, conecte-se à rede Polygon Mainnet');
      }
    } catch (error) {
      console.error('Erro ao verificar rede:', error);
      throw error;
    }
  }

  async getCertificateEvents(address: string) {
    try {
      console.log('Iniciando busca de eventos para endereço:', address);
      console.log('Usando contrato no endereço:', CONTRACT_ADDRESS);
      
      // Filtros atualizados para a nova estrutura dos eventos
      const issuerFilter = this.contract.filters.CertificateIssued(
        null,    // numericId (indexed)
        null,    // alphanumericId
        null,    // certificateType
        null,    // category
        null,    // additionalData
        address, // issuer (indexed)
        null,    // timestamp
        null     // batchId (indexed)
      );
  
      const batchFilter = this.contract.filters.CertificatesBatchIssued(
        null,    // batchId (indexed)
        address, // issuer (indexed)
        null,    // numericIds
        null,    // alphanumericIds
        null,    // certificateType
        null,    // category
        null,    // additionalData
        null     // timestamp
      );
  
      // Busca os últimos 5000000 blocos para eventos
      const currentBlock = await this.provider.getBlockNumber();
      const fromBlock = Math.max(0, currentBlock - 50000000);
      console.log('Buscando eventos do bloco', fromBlock, 'até', currentBlock);
  
      // Busca todos os eventos
      console.log('Iniciando busca de eventos individuais...');
      const singleEvents = await this.contract.queryFilter(issuerFilter, fromBlock);
      console.log('Eventos individuais encontrados:', singleEvents.length);
      
      if (singleEvents.length > 0) {
        console.log('Exemplo de evento individual:', singleEvents[0]);
      }
  
      console.log('Iniciando busca de eventos em lote...');
      const batchEvents = await this.contract.queryFilter(batchFilter, fromBlock);
      console.log('Eventos em lote encontrados:', batchEvents.length);
      
      if (batchEvents.length > 0) {
        console.log('Exemplo de evento em lote:', batchEvents[0]);
      }
  
      // Processa eventos individuais
      const individualCertificates = await Promise.all(
        singleEvents.map(async (event) => {
          const args = event.args;
          if (!args) {
            console.log('Evento sem args:', event);
            return null;
          }
          
          try {
            console.log('Verificando certificado:', args.numericId.toString());
            const cert = await this.verifyCertificate(args.numericId.toString());
            return {
              ...cert,
              eventType: 'individual',
              transactionHash: event.transactionHash
            };
          } catch (error) {
            console.error('Erro ao verificar certificado:', args.numericId.toString(), error);
            return null;
          }
        })
      );
  
      // Processa eventos em lote
      const batchCertificates = await Promise.all(
        batchEvents.flatMap(async (event) => {
          const args = event.args;
          if (!args) {
            console.log('Evento em lote sem args:', event);
            return [];
          }
          
          const promises = args.numericIds.map(async (id: any) => {
            try {
              console.log('Verificando certificado do lote:', id.toString());
              const cert = await this.verifyCertificate(id.toString());
              return {
                ...cert,
                eventType: 'batch',
                transactionHash: event.transactionHash
              };
            } catch (error) {
              console.error('Erro ao verificar certificado do lote:', id.toString(), error);
              return null;
            }
          });
          return Promise.all(promises);
        })
      ).then(arrays => arrays.flat());
  
      // Remove nulls e combina os resultados
      const allCertificates = [...individualCertificates, ...batchCertificates]
        .filter((cert): cert is NonNullable<typeof cert> => cert !== null)
        .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  
      console.log('Total de certificados processados:', allCertificates.length);
      if (allCertificates.length > 0) {
        console.log('Exemplo de certificado processado:', allCertificates[0]);
      }
      
      return allCertificates;
    } catch (error) {
      console.error('Erro ao buscar eventos:', error);
      throw error;
    }
  }

  async getTokenBalance(): Promise<string> {
    try {
      await this.ensureCorrectNetwork();
      const signerAddress = await this.signer.getAddress();
      const balance = await this.contract.balanceOf(signerAddress);
      return ethers.utils.formatEther(balance);
    } catch (error) {
      console.error('Erro ao buscar saldo:', error);
      throw error;
    }
  }

  async getCertificateCost(): Promise<string> {
    try {
      await this.ensureCorrectNetwork();
      const cost = await this.contract.CERTIFICATE_COST();
      return ethers.utils.formatEther(cost);
    } catch (error) {
      console.error('Erro ao buscar custo do certificado:', error);
      throw error;
    }
  }

  async issueSingleCertificate(certificate: Certificate): Promise<ethers.ContractTransaction> {
    try {
      await this.ensureCorrectNetwork();
      const signedContract = this.getSignedContract();
      
      const balance = await this.getTokenBalance();
      const cost = await this.getCertificateCost();
      
      if (Number(balance) < Number(cost)) {
        throw new Error(`Saldo insuficiente. Necessário: ${cost} AUTHAX`);
      }
      
      // Verificar se não é uma chamada duplicada recente (evitar double-click acidental)
      const lastCallTime = this._lastCertificateCall || 0;
      const now = Date.now();
      
      if (now - lastCallTime < 5000) { // 5 segundos entre chamadas
        throw new Error('Operação muito rápida. Aguarde alguns segundos para tentar novamente.');
      }
      
      // Registrar esta chamada
      this._lastCertificateCall = now;
      
      const tx = await signedContract.issueCertificate(
        certificate.alphanumericId,
        certificate.certificateType,
        certificate.category,
        certificate.additionalData || ''
      );

      console.log('Certificado emitido:', {
        alphanumericId: certificate.alphanumericId,
        transactionHash: tx.hash
      });

      return tx;
    } catch (error: any) {
      if (error.code === 'UNPREDICTABLE_GAS_LIMIT') {
        throw new Error('Erro ao estimar gas. Verifique se você é um emissor autorizado.');
      }
      if (error.code === 'INSUFFICIENT_FUNDS') {
        throw new Error('Saldo insuficiente para pagar o gas da transação.');
      }
      throw error;
    }
  }

  async issueBatchCertificates(
    certificates: Certificate[],
    useIndividualLogs: boolean = false
  ): Promise<ethers.ContractTransaction> {
    try {
      await this.ensureCorrectNetwork();

      if (certificates.length === 0) {
        throw new Error('Lista de certificados vazia');
      }
      if (certificates.length > 50) {
        throw new Error('Máximo de 50 certificados por lote');
      }

      // Verificar se não é uma chamada duplicada recente
      const lastCallTime = this._lastBatchCall || 0;
      const now = Date.now();
      
      if (now - lastCallTime < 5000) { // 5 segundos entre chamadas
        throw new Error('Operação muito rápida. Aguarde alguns segundos para tentar novamente.');
      }
      
      // Registrar esta chamada
      this._lastBatchCall = now;

      const signedContract = this.getSignedContract();
      
      const balance = await this.getTokenBalance();
      const cost = await this.getCertificateCost();
      const totalCost = Number(cost) * certificates.length;
      
      if (Number(balance) < totalCost) {
        throw new Error(`Saldo insuficiente. Necessário: ${totalCost} AUTHAX`);
      }

      const alphanumericIds = certificates.map(cert => cert.alphanumericId);
      const certificateType = certificates[0].certificateType;
      const category = `Lote de ${certificates.length} certificados`;
      const additionalData = certificates[0].additionalData || '';

      const tx = await signedContract.issueCertificatesBatch(
        alphanumericIds,
        certificateType,
        category,
        additionalData,
        useIndividualLogs
      );

      console.log('Lote de certificados emitido:', {
        quantidade: certificates.length,
        transactionHash: tx.hash
      });

      return tx;
    } catch (error: any) {
      if (error.code === 'UNPREDICTABLE_GAS_LIMIT') {
        throw new Error('Erro ao estimar gas. Verifique se você é um emissor autorizado.');
      }
      if (error.code === 'INSUFFICIENT_FUNDS') {
        throw new Error('Saldo insuficiente para pagar o gas da transação.');
      }
      throw error;
    }
  }

  async verifyCertificate(numericId: string) {
    try {
      console.log('Iniciando verificação do certificado:', numericId);
      
      // Garantir que o numericId é um BigNumber válido
      const certId = ethers.BigNumber.from(numericId);
      console.log('ID convertido para BigNumber:', certId.toString());
  
      // Chamar a função de verificação do contrato
      console.log('Chamando contrato usando método verifyCertificate...');
      const result = await this.contract.verifyCertificate(certId);
      console.log('Resposta bruta do contrato:', result);
  
      // Se não houver resultado, lançar erro
      if (!result) {
        throw new Error('Certificado não encontrado');
      }
  
      // Extrair valores do resultado
      const [
        alphanumericId,
        certificateType,
        category,
        additionalData,
        timestamp,
        isValid,
        issuer,
        batchId
      ] = result;
  
      // Formatar o resultado
      const formattedResult = {
        alphanumericId,
        certificateType,
        category,
        additionalData,
        timestamp: timestamp.toNumber(), // Aqui podemos converter pois é um timestamp
        isValid,
        issuer,
        batchId: batchId.toString(), // Convertemos para string para evitar overflow
        numericId: certId.toString()
      };
  
      console.log('Resultado formatado:', formattedResult);
      return formattedResult;
    } catch (error: any) {
      console.error('Erro detalhado na verificação:', error);
      // Se for erro de contrato, pode ter uma mensagem mais específica
      const errorMessage = error.data?.message || error.message || 'Erro desconhecido';
      throw new Error('Erro ao verificar certificado: ' + errorMessage);
    }
  }
}