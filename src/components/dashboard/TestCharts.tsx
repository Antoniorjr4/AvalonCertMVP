// src/components/dashboard/TestCharts.tsx
import React from 'react';
import { CertificatesChart, CertificateTypesPie, NetworkStatus } from './DashboardCharts';

export default function TestCharts() {
  // Dados de teste estáticos para os gráficos
  const emissionData = [
    { month: 'Jan', count: 40, avg: 35 },
    { month: 'Fev', count: 30, avg: 32 },
    { month: 'Mar', count: 60, avg: 45 },
    { month: 'Abr', count: 80, avg: 65 },
    { month: 'Mai', count: 50, avg: 55 }
  ];

  const typeDistribution = [
    { name: 'Graduação', value: 35 },
    { name: 'Treinamento', value: 25 },
    { name: 'Certificado', value: 20 },
    { name: 'Laudo', value: 15 }
  ];

  const networkStatus = {
    gasPrice: '25 Gwei',
    blockNumber: 12345678,
    networkName: 'Polygon Mainnet'
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Teste de Gráficos</h2>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Testa o gráfico de linha */}
        <CertificatesChart data={emissionData} />
        
        {/* Testa o gráfico de pizza */}
        <CertificateTypesPie data={typeDistribution} />
      </div>
      
      {/* Testa o componente de status da rede */}
      <NetworkStatus 
        gasPrice={networkStatus.gasPrice}
        blockNumber={networkStatus.blockNumber}
        networkName={networkStatus.networkName}
      />
    </div>
  );
}