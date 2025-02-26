// src/components/dashboard/DashboardCharts.tsx
import React from 'react';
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
  Cell
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

// Interfaces para os dados de emissão
export interface EmissionDataPoint {
  month: string;
  count: number;
  avg: number;
}

interface EmissionChartProps {
  data: EmissionDataPoint[];
}

export function CertificatesChart({ data }: EmissionChartProps) {
  return (
    <Card className="h-96">
      <CardHeader>
        <CardTitle>Certificados Emitidos</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center justify-center">
        {data && data.length > 0 ? (
          <LineChart 
            width={400} 
            height={300} 
            data={data}
            margin={{top: 5, right: 30, left: 20, bottom: 5}}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="count" 
              stroke="#8884d8" 
              name="Emissões"
              strokeWidth={2}
            />
            <Line 
              type="monotone" 
              dataKey="avg" 
              stroke="#82ca9d" 
              name="Média Móvel"
              strokeDasharray="3 3"
            />
          </LineChart>
        ) : (
          <div className="text-muted-foreground">Nenhum dado disponível</div>
        )}
      </CardContent>
    </Card>
  );
}

// Interfaces para os dados de distribuição por tipo
export interface TypeDistributionPoint {
  name: string;
  value: number;
}

interface TypesChartProps {
  data: TypeDistributionPoint[];
}

export function CertificateTypesPie({ data }: TypesChartProps) {
  return (
    <Card className="h-96">
      <CardHeader>
        <CardTitle>Distribuição por Tipo</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center justify-center">
        {data && data.length > 0 ? (
          <PieChart width={400} height={300}>
            <Pie
              data={data}
              cx={200}
              cy={150}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              nameKey="name"
              label={({name, value}) => `${name}: ${value}`}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[index % COLORS.length]} 
                />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        ) : (
          <div className="text-muted-foreground">Nenhum dado disponível</div>
        )}
      </CardContent>
    </Card>
  );
}

interface NetworkStatusProps {
  gasPrice: string;
  blockNumber: number;
  networkName: string;
}

export function NetworkStatus({ gasPrice, blockNumber, networkName }: NetworkStatusProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Status da Rede</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center space-x-2">
            <div className="h-3 w-3 bg-green-500 rounded-full"></div>
            <span className="text-sm">{networkName}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm">Gas: {gasPrice}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm">Bloco: #{blockNumber}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}