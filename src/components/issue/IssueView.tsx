// src/components/issue/IssueView.tsx
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { IndividualIssue } from "./IndividualIssue";
import { BatchIssue } from "./BatchIssue";
import { Card, CardContent } from "../ui/card";

export function IssueView() {
  const [issueType, setIssueType] = useState('individual');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Emissão de Certificados</h2>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Tabs defaultValue="individual" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="individual">Emissão Individual</TabsTrigger>
              <TabsTrigger value="batch">Emissão em Lote</TabsTrigger>
            </TabsList>
            <TabsContent value="individual">
              <IndividualIssue />
            </TabsContent>
            <TabsContent value="batch">
              <BatchIssue />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}