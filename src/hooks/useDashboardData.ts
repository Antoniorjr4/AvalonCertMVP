// src/hooks/useDashboardData.ts
import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useContract } from './useContract';

type TimeRange = '1w' | '1m' | '6m' | '1y';

interface EmissionDataPoint {
  month: string;
  count: number;
  avg: number;
}

interface TypeDistributionPoint {
  name: string;
  value: number;
}

interface NetworkStatus {
  gasPrice: string;
  blockNumber: number;
  networkName: string;
}

interface ActivityInsights {
  avgTimeBetweenEmissions: string;
  mostCommonType: string;
  estimatedMonthlySpend: number;
  successRate: number;
}

interface DashboardData {
  totalSpent: number;
  avgCost: number;
  invalidCerts: number;
  emissionData: EmissionDataPoint[];
  typeDistribution: TypeDistributionPoint[];
  networkStatus: NetworkStatus;
  insights: ActivityInsights;
}

export function useDashboardData() {
  const { contractManager, provider } = useContract();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>('1m');

  const fetchDashboardData = async () => {
    if (!contractManager || !provider) return;

    try {
      setLoading(true);
      setError(null);

      // Buscar eventos de certificados
      const signerAddress = await provider.getSigner().getAddress();
      const events = await contractManager.getCertificateEvents(signerAddress);

      // Calcular métricas básicas
      const totalSpent = events.length * 10; // 10 tokens por certificado
      const avgCost = 10; // Fixo por enquanto
      const invalidCerts = events.filter(e => !e.isValid).length;

      // Agrupar por mês para o gráfico de linha
      const monthlyData = events.reduce((acc: Record<string, number>, event) => {
        const month = format(new Date(event.timestamp * 1000), 'MMM', { locale: ptBR });
        acc[month] = (acc[month] || 0) + 1;
        return acc;
      }, {});

      // Calcular média móvel
      const emissionData: EmissionDataPoint[] = Object.entries(monthlyData).map(([month, count], index, array) => {
        const prevCount = index > 0 ? array[index - 1][1] : count;
        const nextCount = index < array.length - 1 ? array[index + 1][1] : count;
        const avg = Math.round((prevCount + count + nextCount) / 3);
        
        return {
          month,
          count,
          avg
        };
      });

      // Distribuição por tipo
      const typeCount = events.reduce((acc: Record<string, number>, event) => {
        acc[event.certificateType] = (acc[event.certificateType] || 0) + 1;
        return acc;
      }, {});

      const typeDistribution: TypeDistributionPoint[] = Object.entries(typeCount)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);

      // Status da rede
      const [gasPrice, blockNumber] = await Promise.all([
        provider.getGasPrice(),
        provider.getBlockNumber()
      ]);

      const networkStatus: NetworkStatus = {
        gasPrice: `${Math.round(Number(ethers.utils.formatUnits(gasPrice, 'gwei')))} Gwei`,
        blockNumber,
        networkName: 'Polygon Mainnet'
      };

      // Calcular insights
      const timestamps = events.map(e => e.timestamp).sort((a, b) => a - b);
      const timeDiffs = timestamps.slice(1).map((t, i) => t - timestamps[i]);
      const avgTimeBetween = timeDiffs.length > 0 
        ? Math.round(timeDiffs.reduce((a, b) => a + b, 0) / timeDiffs.length / 3600)
        : 0;

      const insights: ActivityInsights = {
        avgTimeBetweenEmissions: `${avgTimeBetween} horas`,
        mostCommonType: typeDistribution[0]?.name || 'N/A',
        estimatedMonthlySpend: Math.round(totalSpent / (events.length > 0 ? events.length : 1) * 30),
        successRate: ((events.filter(e => e.isValid).length / events.length) * 100) || 100
      };

      setData({
        totalSpent,
        avgCost,
        invalidCerts,
        emissionData,
        typeDistribution,
        networkStatus,
        insights
      });

    } catch (err: any) {
      console.error('Erro ao buscar dados do dashboard:', err);
      setError(err.message || 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  // Atualizar dados periodicamente
  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000); // 30 segundos

    return () => clearInterval(interval);
  }, [contractManager, timeRange]);

  return {
    data,
    loading,
    error,
    timeRange,
    setTimeRange,
    refetch: fetchDashboardData
  };
}