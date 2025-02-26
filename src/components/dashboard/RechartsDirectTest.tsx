// src/components/dashboard/RechartsDirectTest.tsx
import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export default function RechartsDirectTest() {
  // Dados de teste estáticos
  const lineData = [
    { name: 'Jan', value: 400 },
    { name: 'Fev', value: 300 },
    { name: 'Mar', value: 600 },
    { name: 'Abr', value: 800 },
    { name: 'Mai', value: 500 }
  ];

  const pieData = [
    { name: 'Grupo A', value: 400 },
    { name: 'Grupo B', value: 300 },
    { name: 'Grupo C', value: 300 },
    { name: 'Grupo D', value: 200 }
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Teste Direto de Recharts</h2>
      
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="h-96">
          <CardHeader>
            <CardTitle>Gráfico de Linha</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            {/* Gráfico de linha com dimensões fixas */}
            <LineChart 
              width={400} 
              height={300} 
              data={lineData}
              margin={{top: 5, right: 30, left: 20, bottom: 5}}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#8884d8" />
            </LineChart>
          </CardContent>
        </Card>

        <Card className="h-96">
          <CardHeader>
            <CardTitle>Gráfico de Pizza</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            {/* Gráfico de pizza com dimensões fixas */}
            <PieChart width={400} height={300}>
              <Pie
                data={pieData}
                cx={200}
                cy={150}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                nameKey="name"
                label={({name, value}) => `${name}: ${value}`}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
