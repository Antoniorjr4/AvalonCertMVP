// src/components/dashboard/CertificateTypesPie.tsx
import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Definindo cores para cada fatia do gráfico de pizza
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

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
      <CardContent className="h-[300px]">
        {data && data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                nameKey="type"
                // Removendo a linha que conecta o rótulo à fatia do gráfico
                labelLine={false}
                // Personalizando o rótulo para mostrar apenas o tipo
                label={(entry) => entry.type}
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={COLORS[index % COLORS.length]} 
                  />
                ))}
              </Pie>
              {/* Formatando o tooltip para mostrar apenas o valor e o nome */}
              <Tooltip formatter={(value, name) => [`${value}`, `${name}`]} />
              {/* Configurando a legenda para aparecer na lateral direita */}
              <Legend 
                layout="vertical" 
                verticalAlign="middle" 
                align="right"
                // Personalizando a cor de cada item da legenda
                formatter={(value, entry, index) => (
                  <span style={{ color: COLORS[index % COLORS.length] }}>{value}</span>
                )}
              />
            </PieChart>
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