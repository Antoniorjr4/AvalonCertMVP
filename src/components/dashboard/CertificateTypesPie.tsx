// src/components/dashboard/CertificateTypesPie.tsx
import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

interface TypeData {
  type: string;
  value: number;
}

interface TypesChartProps {
  data: TypeData[];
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
              nameKey="type"
              label={({type, value}) => `${type}: ${value}`}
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