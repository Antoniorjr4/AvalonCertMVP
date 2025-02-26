// src/types/certificate.ts
export interface Certificate {
  alphanumericId: string;
  certificateType: string;
  category: string;
  additionalData: string;
  numericId?: string;
  timestamp?: number;
  isValid?: boolean;
  issuer?: string;
  batchId?: number;
  transactionHash?: string; // Adicionando esta propriedade
}

export interface DashboardStats {
  totalCertificates: number;
  certificatesThisMonth: number;
  activeBatches: number;
  tokenBalance: string;
  recentCertificates: Certificate[];
  certificatesByType: Array<{
    type: string;
    count: number;
  }>;
}