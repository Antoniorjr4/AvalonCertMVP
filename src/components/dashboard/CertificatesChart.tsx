// src/components/dashboard/CertificatesChart.tsx
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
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
      <CardContent className="h-[300px]">
        {data && data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart 
              data={data}
              margin={{top: 10, right: 20, left: 10, bottom: 20}}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                interval={0}
                angle={-15}
                textAnchor="end"
                height={40}
              />
              <YAxis />
              <Tooltip />
              <Legend wrapperStyle={{paddingTop: 10}} />
              <Line 
                type="monotone" 
                dataKey="count" 
                stroke="#8884d8" 
                activeDot={{ r: 8 }} 
                name="Certificados"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            Nenhum dado disponível
          </div>
        )}
      </CardContent>
    </Card>
  );
}