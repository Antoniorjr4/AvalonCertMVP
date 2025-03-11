// src/components/dashboard/EnhancedDashboard.tsx
import React, { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  Clock, 
  Wallet, 
  AlertTriangle, 
  TrendingUp, 
  BarChart, 
  RefreshCw, 
  ArrowUpRight, 
  ArrowDownRight,
  Activity,
  Calendar,
  Users,
  CreditCard,
  Zap,
  Shield
} from 'lucide-react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area, 
  ResponsiveContainer 
} from 'recharts';
import { useDashboardData } from '@/hooks/useDashboardData';

// Cores para os gráficos
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7300'];
const AREA_COLORS = ['#0088FE', '#82ca9d'];

// Opções de tempo para filtrar os dados
const TIME_RANGES = [
  { value: '1w', label: '7 dias' },
  { value: '1m', label: '30 dias' },
  { value: '6m', label: '6 meses' },
  { value: '1y', label: '1 ano' }
] as const;

interface EnhancedDashboardProps {
  tokenBalance: string;
}

// Mini-gráfico de linha para cartões de KPI
const SparklineChart = ({ data, dataKey, color }: { data: any[], dataKey: string, color: string }) => (
  <ResponsiveContainer width={80} height={30}>
    <LineChart width={80} height={30} data={data}>
      <Line 
        type="monotone" 
        dataKey={dataKey} 
        stroke={color} 
        strokeWidth={2} 
        dot={false} 
        isAnimationActive={false} 
      />
    </LineChart>
  </ResponsiveContainer>
);

// Componente de cartão KPI com tendência
const KpiCard = ({ 
  title, 
  value, 
  change, 
  icon, 
  sparkData, 
  sparkKey,
  color = "#0088FE",
  suffix = ""
}: { 
  title: string, 
  value: number | string, 
  change: number, 
  icon: React.ReactNode, 
  sparkData: any[],
  sparkKey: string,
  color?: string,
  suffix?: string
}) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-2xl font-bold">{value}{suffix}</div>
          <div className={`flex items-center mt-1 text-xs ${change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {change >= 0 ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
            <span>{Math.abs(change)}% vs. período anterior</span>
          </div>
        </div>
        <div className="h-[30px]">
          <SparklineChart data={sparkData} dataKey={sparkKey} color={color} />
        </div>
      </div>
    </CardContent>
  </Card>
);

export default function EnhancedDashboard({ tokenBalance }: EnhancedDashboardProps) {
  const { data, loading, error, timeRange, setTimeRange, refetch } = useDashboardData();

  // Transformação de dados para criar histórico e acumulados
  const transformedData = useMemo(() => {
    if (!data) return null;

    // Processando dados de emissão para criar dados de área
    const areaData = data.emissionData.map((item, index, arr) => {
      // Calcular acumulado
      let acumulado = 0;
      for (let i = 0; i <= index; i++) {
        acumulado += arr[i].count;
      }
      return {
        month: item.month,
        certificados: item.count,
        acumulado
      };
    });

    // Dados para sparklines derivados dos dados de emissão
    const sparkData = data.emissionData.map(item => ({
      month: item.month,
      value: item.count
    }));

    // Calcular variações percentuais para KPIs
    const calcVariation = (curr: number, prev: number) => {
      if (prev === 0) return 0;
      return Math.round(((curr - prev) / prev) * 100 * 10) / 10;
    };

    // Variações de exemplo (em produção, usaríamos dados reais)
    const totalSpentChange = calcVariation(
      data.totalSpent, 
      data.emissionData.length > 1 ? data.emissionData[data.emissionData.length - 2].count * 10 : data.totalSpent
    );
    
    const costChange = -2.1; // Exemplo
    const balanceChange = 12.5; // Exemplo
    const invalidChange = 0;

    // Dados para o mapa de calor de atividade
    const dayActivity = [
      { day: 'Dom', morning: 1, afternoon: 3, evening: 2 },
      { day: 'Seg', morning: 4, afternoon: 7, evening: 3 },
      { day: 'Ter', morning: 3, afternoon: 5, evening: 4 },
      { day: 'Qua', morning: 2, afternoon: 8, evening: 6 },
      { day: 'Qui', morning: 5, afternoon: 9, evening: 7 },
      { day: 'Sex', morning: 6, afternoon: 6, evening: 5 },
      { day: 'Sáb', morning: 2, afternoon: 4, evening: 4 }
    ];

    return {
      areaData,
      sparkData,
      variations: {
        totalSpent: totalSpentChange,
        avgCost: costChange,
        balance: balanceChange,
        invalidCerts: invalidChange
      },
      dayActivity
    };
  }, [data]);

  // Exibir mensagem de erro se houver
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  // Exibir loader enquanto os dados estão carregando
  if (loading || !data || !transformedData) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header com seletor de período e refresh */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Análise de Desempenho</h2>
          <p className="text-muted-foreground">Visão geral das métricas de certificação</p>
        </div>
        <div className="flex flex-col md:flex-row gap-2">
          <div className="flex gap-2">
            {TIME_RANGES.map(range => (
              <Button
                key={range.value}
                variant={timeRange === range.value ? 'default' : 'outline'}
                onClick={() => setTimeRange(range.value)}
                size="sm"
              >
                {range.label}
              </Button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={refetch}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Atualizar
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard 
          title="Total Gasto" 
          value={data.totalSpent} 
          change={transformedData.variations.totalSpent} 
          icon={<Wallet className="h-4 w-4 text-blue-500" />} 
          sparkData={transformedData.sparkData} 
          sparkKey="value" 
          color="#0088FE"
          suffix=" AUTHAX"
        />
        <KpiCard 
          title="Custo Médio" 
          value={data.avgCost} 
          change={transformedData.variations.avgCost} 
          icon={<TrendingUp className="h-4 w-4 text-green-500" />} 
          sparkData={transformedData.sparkData.map(d => ({...d, value: data.avgCost}))} 
          sparkKey="value" 
          color="#00C49F"
          suffix=" AUTHAX"
        />
        <KpiCard 
          title="Saldo Disponível" 
          value={Number(tokenBalance).toFixed(2)} 
          change={transformedData.variations.balance} 
          icon={<BarChart className="h-4 w-4 text-violet-500" />} 
          sparkData={transformedData.sparkData.map(d => ({...d, value: Number(tokenBalance) / transformedData.sparkData.length}))}
          sparkKey="value" 
          color="#8884d8"
          suffix=" AUTHAX"
        />
        <KpiCard 
          title="Certificados Invalidados" 
          value={data.invalidCerts} 
          change={transformedData.variations.invalidCerts} 
          icon={<AlertTriangle className="h-4 w-4 text-amber-500" />} 
          sparkData={transformedData.sparkData.map(d => ({...d, value: 0}))}
          sparkKey="value"
          color="#FF8042"
        />
      </div>

      {/* Main Charts - Gráficos Principais */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Certificados Emitidos (Área) */}
        <Card className="h-96">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Emissões e Acumulado</span>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart 
                data={transformedData.areaData}
                margin={{top: 10, right: 30, left: 0, bottom: 0}}
              >
                <defs>
                  <linearGradient id="colorEmissoes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorAcumulado" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#82ca9d" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="month" 
                  tick={{ fontSize: 12 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={50}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="certificados" 
                  name="Certificados Emitidos" 
                  stroke="#8884d8" 
                  fillOpacity={1} 
                  fill="url(#colorEmissoes)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="acumulado" 
                  name="Total Acumulado" 
                  stroke="#82ca9d" 
                  fillOpacity={1} 
                  fill="url(#colorAcumulado)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Distribuição por Tipo */}
        <Card className="h-96">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Distribuição por Tipo</span>
              <PieChart className="h-4 w-4 text-muted-foreground" />
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.typeDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                  label={(entry) => entry.name}
                  labelLine={false}
                >
                  {data.typeDistribution.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[index % COLORS.length]} 
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value}`, `${name}`]} />
                <Legend layout="vertical" verticalAlign="middle" align="right" />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Activity & Network Status */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Heat map de atividade */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Atividade Semanal</span>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="px-4 py-2 text-left">Dia</th>
                    <th className="px-4 py-2 text-center">Manhã</th>
                    <th className="px-4 py-2 text-center">Tarde</th>
                    <th className="px-4 py-2 text-center">Noite</th>
                  </tr>
                </thead>
                <tbody>
                  {transformedData.dayActivity.map((day) => (
                    <tr key={day.day}>
                      <td className="px-4 py-2 font-medium">{day.day}</td>
                      <td className="px-4 py-2">
                        <div 
                          className="h-6 rounded" 
                          style={{
                            backgroundColor: `rgba(0, 136, 254, ${day.morning / 10})`,
                            width: `${day.morning * 10}%`,
                            minWidth: '20px'
                          }}
                        />
                      </td>
                      <td className="px-4 py-2">
                        <div 
                          className="h-6 rounded" 
                          style={{
                            backgroundColor: `rgba(0, 196, 159, ${day.afternoon / 10})`,
                            width: `${day.afternoon * 10}%`,
                            minWidth: '20px'
                          }}
                        />
                      </td>
                      <td className="px-4 py-2">
                        <div 
                          className="h-6 rounded" 
                          style={{
                            backgroundColor: `rgba(255, 128, 66, ${day.evening / 10})`,
                            width: `${day.evening * 10}%`,
                            minWidth: '20px'
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Network Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Status da Rede</span>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                  <span>{data.networkStatus.networkName}</span>
                </div>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                  Ativo
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-3 rounded-lg">
                  <div className="text-xs text-slate-500 mb-1">Gas</div>
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-blue-500" />
                    <span className="font-medium">{data.networkStatus.gasPrice}</span>
                  </div>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg">
                  <div className="text-xs text-slate-500 mb-1">Bloco Atual</div>
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-amber-500" />
                    <span className="font-medium">#{data.networkStatus.blockNumber}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Insights de Atividade</span>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium mb-1 text-slate-500">Tempo Médio entre Emissões</h4>
              <p className="text-2xl font-bold">{data.insights.avgTimeBetweenEmissions}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium mb-1 text-slate-500">Tipo Mais Comum</h4>
              <p className="text-2xl font-bold">{data.insights.mostCommonType}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium mb-1 text-slate-500">Gasto Estimado (Mensal)</h4>
              <p className="text-2xl font-bold">{data.insights.estimatedMonthlySpend} AUTHAX</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium mb-1 text-slate-500">Taxa de Sucesso</h4>
              <div className="flex items-center gap-2">
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className="bg-green-600 h-2.5 rounded-full" 
                    style={{ width: `${data.insights.successRate}%` }}
                  ></div>
                </div>
                <p className="text-lg font-bold">{data.insights.successRate.toFixed(1)}%</p>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="text-sm text-muted-foreground bg-slate-50 rounded-b-lg">
          Os insights são calculados com base nos dados do período selecionado.
        </CardFooter>
      </Card>
    </div>
  );
}