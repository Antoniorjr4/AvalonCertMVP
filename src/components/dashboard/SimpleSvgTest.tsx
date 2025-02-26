// src/components/dashboard/SimpleSvgTest.tsx
import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function SimpleSvgTest() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Teste de SVG Simples</h2>
      
      <Card className="h-96">
        <CardHeader>
          <CardTitle>Gráfico SVG Básico</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center">
          <svg width="300" height="200" style={{border: '1px solid red'}}>
            <rect x="10" y="10" width="100" height="80" fill="blue" />
            <circle cx="200" cy="100" r="50" fill="red" />
            <text x="150" y="30" textAnchor="middle" fill="black">Teste SVG</text>
            <line x1="10" y1="150" x2="290" y2="150" stroke="green" strokeWidth="2" />
          </svg>
        </CardContent>
      </Card>
    </div>
  );
}