// src/types/index.ts

export interface Certificate {
    numericId: string;
    alphanumericId: string;
    certificateType: string;
    category: string;
    additionalData: string;
    timestamp: number;
    isValid: boolean;
    issuer: string;
    batchId: number;
  }
  
  export interface BatchInfo {
    timestamp: number;
    issuer: string;
    totalCertificates: number;
    completed: boolean;
  }
  
  export interface DashboardStats {
    totalCertificates: number;
    certificatesThisMonth: number;
    activeBatches: number;
    tokenBalance: string;
    recentCertificates: Certificate[];
    certificatesByType: {
      type: string;
      count: number;
    }[];
  }
  
  export interface ContractConfig {
    address: string;
    abi: any[];
  }