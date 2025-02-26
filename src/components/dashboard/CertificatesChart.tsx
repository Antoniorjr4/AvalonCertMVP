// src/components/dashboard/CertificatesChart.tsx
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ChartData {
  date: string;
  count: number;
}

interface ChartProps {
  data: ChartData[];
}

export function CertificatesChart({ data }: ChartProps) {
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
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="count" 
              stroke="#8884d8" 
              activeDot={{ r: 8 }} 
            />
          </LineChart>
        ) : (
          <div className="text-muted-foreground">Nenhum dado disponível</div>
        )}
      </CardContent>
    </Card>
  );
}