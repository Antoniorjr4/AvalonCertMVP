// src/components/dashboard/DashboardView.tsx
import { useState } from 'react';
import { StatsCard } from './StatsCard';
import { CertificatesChart } from './CertificatesChart';
import { CertificateTypesPie } from './CertificateTypesPie';
import { RecentCertificates } from './RecentCertificates';
import EnhancedDashboard from './EnhancedDashboard';
import { FileText, Users, Clock, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDashboardData } from '@/hooks/useDashboardData';

interface DashboardViewProps {
  tokenBalance: string;
}

export function DashboardView({ tokenBalance }: DashboardViewProps) {
  const [useEnhanced, setUseEnhanced] = useState(false);
  const { data, loading, error } = useDashboardData();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-red-500">
        Erro ao carregar dados: {error}
      </div>
    );
  }

  if (useEnhanced) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <Button 
            variant="outline"
            onClick={() => setUseEnhanced(false)}
          >
            Usar Visualização Clássica
          </Button>
        </div>
        <EnhancedDashboard tokenBalance={tokenBalance} />
      </div>
    );
  }

  // Preparar dados para os componentes de gráfico em formato compatível com segurança
  const chartData = (data?.emissionData || []).map(item => ({
    date: item.month,
    count: item.count
  }));

  const pieData = (data?.typeDistribution || []).map(item => ({
    type: item.name,
    value: item.value
  }));

  // Valores seguros para estatísticas
  const totalCertificates = data && data.totalSpent ? Math.floor(data.totalSpent / 10) : 0;
  const certificatesThisMonth = chartData.reduce((sum, item) => sum + item.count, 0);
  const activeBatches = data?.insights?.estimatedMonthlySpend 
    ? Math.floor(data.insights.estimatedMonthlySpend / 10) 
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <Button 
          variant="outline"
          onClick={() => setUseEnhanced(true)}
        >
          Usar Visualização Aprimorada
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total de Certificados"
          value={totalCertificates}
          icon={<FileText className="h-4 w-4 text-muted-foreground" />}
        />
        <StatsCard
          title="Certificados este Mês"
          value={certificatesThisMonth}
          icon={<Clock className="h-4 w-4 text-muted-foreground" />}
        />
        <StatsCard
          title="Lotes Ativos"
          value={activeBatches}
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
        />
        <StatsCard
          title="Saldo de Tokens"
          value={Number(tokenBalance).toFixed(2)}
          icon={<Wallet className="h-4 w-4 text-muted-foreground" />}
          description="AUTHAX Tokens"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        <CertificatesChart data={chartData} />
        <CertificateTypesPie data={pieData} />
      </div>

      {/* Recent Certificates */}
      <div className="mt-6">
        <RecentCertificates certificates={[]} /> {/* Implementar busca de certificados recentes */}
      </div>

      {/* System Status */}
      <div className="flex items-center space-x-2 text-sm text-muted-foreground mt-4">
        <div className="h-3 w-3 bg-green-500 rounded-full"></div>
        <span>Sistema operando normalmente</span>
      </div>
    </div>
  );
}