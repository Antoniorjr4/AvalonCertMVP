// src/lib/blockchain/contract.ts
import { ethers } from 'ethers';
import type { DashboardStats, Certificate } from '@/types';

export const CONTRACT_ADDRESS = '0xd2B663A23AdD33370720759944c367982e765A84';

export const CONTRACT_ABI = [
    // Eventos
    "event CertificateIssued(uint256 indexed numericId, string alphanumericId, string certificateType, string category, string additionalData, address indexed issuer, uint256 timestamp, uint256 indexed batchId)",
    "event CertificatesBatchIssued(uint256 indexed batchId, address indexed issuer, uint256[] numericIds, string[] alphanumericIds, string certificateType, string category, string additionalData, uint256 timestamp)",
    "event CertificatesBatchStarted(uint256 indexed batchId, address indexed issuer, uint256 expectedSize, uint256 timestamp)",
    "event CertificatesBatchCompleted(uint256 indexed batchId, address indexed issuer, uint256 totalIssued, uint256 timestamp)",
    "event CertificateInvalidated(uint256 indexed numericId, address indexed invalidator, uint256 timestamp)",
    
    // Funções de Leitura
    "function certificatesByNumericId(uint256) public view returns (string alphanumericId, string certificateType, string category, string additionalData, uint256 timestamp, bool isValid, address issuer, uint256 batchId)",
    "function verifyCertificate(uint256 numericId) public view returns (string alphanumericId, string certificateType, string category, string additionalData, uint256 timestamp, bool isValid, address issuer, uint256 batchId)",
    "function issuedCount(address) public view returns (uint256)",
    "function lastResetTime(address) public view returns (uint256)",
    "function balanceOf(address) public view returns (uint256)",
    "function CERTIFICATE_COST() public view returns (uint256)",
    "function MAX_DAILY_CERTS() public view returns (uint256)",
    
    // Funções de Escrita
    "function issueCertificate(string memory alphanumericId, string memory certificateType, string memory category, string memory additionalData) public",
    "function issueCertificatesBatch(string[] memory alphanumericIds, string memory certificateType, string memory category, string memory additionalData, bool emitIndividualLogs) public",
    "function invalidateCertificate(uint256 numericId) public",
    "function pause() public",
    "function unpause() public"
];

export class AvalonCertContract {
    private contract: ethers.Contract;
    private provider: ethers.providers.JsonRpcProvider;

    constructor() {
        // Usando o RPC público da Polygon
        this.provider = new ethers.providers.JsonRpcProvider('https://polygon-rpc.com');
        this.contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, this.provider);
    }

    async getDashboardStats(): Promise<DashboardStats> {
        try {
            // Buscando eventos das últimas 24 horas
            const blockNumber = await this.provider.getBlockNumber();
            const currentBlock = await this.provider.getBlock(blockNumber);
            const fromTimestamp = currentBlock.timestamp - 86400; // 24 horas atrás

            // Buscar eventos de certificados emitidos
            const filter = this.contract.filters.CertificateIssued();
            const events = await this.contract.queryFilter(filter, blockNumber - 20000, blockNumber);

            // Processando eventos para estatísticas
            const recentCertificates: Certificate[] = [];
            const typeCount: { [key: string]: number } = {};
            let certificatesThisMonth = 0;
            
            const currentMonth = new Date().getMonth();
            
            events.forEach(event => {
                const args = event.args;
                if (!args) return;

                // Contando tipos de certificados
                if (typeCount[args.certificateType]) {
                    typeCount[args.certificateType]++;
                } else {
                    typeCount[args.certificateType] = 1;
                }

                // Certificados do mês atual
                const eventDate = new Date(Number(args.timestamp) * 1000);
                if (eventDate.getMonth() === currentMonth) {
                    certificatesThisMonth++;
                }

                // Adicionando aos certificados recentes
                if (recentCertificates.length < 5) {
                    recentCertificates.push({
                        numericId: args.numericId.toString(),
                        alphanumericId: args.alphanumericId,
                        certificateType: args.certificateType,
                        category: args.category,
                        additionalData: "",
                        timestamp: Number(args.timestamp),
                        isValid: true,
                        issuer: args.issuer,
                        batchId: Number(args.batchId)
                    });
                }
            });

            // Convertendo contagem de tipos para o formato esperado
            const certificatesByType = Object.entries(typeCount).map(([type, count]) => ({
                type,
                count
            }));

            return {
                totalCertificates: events.length,
                certificatesThisMonth,
                activeBatches: 0, // TODO: Implementar contagem de lotes ativos
                tokenBalance: ethers.utils.formatEther(await this.contract.balanceOf(CONTRACT_ADDRESS)),
                recentCertificates,
                certificatesByType
            };

        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            throw error;
        }
    }

    async getChartData(days: number = 30) {
        try {
            const blockNumber = await this.provider.getBlockNumber();
            const currentBlock = await this.provider.getBlock(blockNumber);
            const fromTimestamp = currentBlock.timestamp - (days * 86400);

            const filter = this.contract.filters.CertificateIssued();
            const events = await this.contract.queryFilter(filter, blockNumber - 20000, blockNumber);

            // Agrupando por dia
            const dailyCount: { [key: string]: number } = {};
            
            events.forEach(event => {
                const date = new Date(Number(event.args?.timestamp) * 1000);
                const dateStr = date.toISOString().split('T')[0];
                
                if (dailyCount[dateStr]) {
                    dailyCount[dateStr]++;
                } else {
                    dailyCount[dateStr] = 1;
                }
            });

            // Convertendo para o formato do gráfico
            return Object.entries(dailyCount).map(([date, count]) => ({
                date,
                count
            })).sort((a, b) => a.date.localeCompare(b.date));

        } catch (error) {
            console.error('Error fetching chart data:', error);
            throw error;
        }
    }
}

// Exportando uma instância única do contrato
export const avalonCertContract = new AvalonCertContract();