// src/app/page.tsx
"use client";

import { DashboardView } from "@/components/dashboard/DashboardView";
import { IssueView } from "@/components/issue/IssueView";
import { VerifyView } from "@/components/verify/VerifyView";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Wallet, LayoutDashboard, FileText, Search, History } from "lucide-react";
import { useContract } from "@/hooks/useContract";
import { HistoryView } from "@/components/history/HistoryView";

export default function Home() {
  const [currentView, setCurrentView] = useState("dashboard");
  const { 
    isConnected, 
    account, 
    connectWallet,
    tokenBalance 
  } = useContract();

  return (
    // No page.tsx, ajustar o layout principal:

<div className="flex min-h-screen bg-gray-100">
  {/* Sidebar */}
  {isConnected && (
    <div className="w-64 bg-white shadow-sm">
      <nav className="sticky top-0 space-y-2 p-4">
        <Button
          variant={currentView === "dashboard" ? "default" : "ghost"}
          className="w-full justify-start"
          onClick={() => setCurrentView("dashboard")}
        >
          <LayoutDashboard className="h-5 w-5 mr-2" />
          Dashboard
        </Button>
        <Button
          variant={currentView === "issue" ? "default" : "ghost"}
          className="w-full justify-start"
          onClick={() => setCurrentView("issue")}
        >
          <FileText className="h-5 w-5 mr-2" />
          Emitir
        </Button>
        <Button
          variant={currentView === "verify" ? "default" : "ghost"}
          className="w-full justify-start"
          onClick={() => setCurrentView("verify")}
        >
          <Search className="h-5 w-5 mr-2" />
          Verificar
        </Button>
        <Button
          variant={currentView === "history" ? "default" : "ghost"}
          className="w-full justify-start"
          onClick={() => setCurrentView("history")}
        >
          <History className="h-5 w-5 mr-2" />
          Histórico
        </Button>
      </nav>
    </div>
  )}

  {/* Área Principal */}
  <div className="flex-1">
  <header className="bg-white shadow-sm">
  <div className="px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
    <div className="flex items-center">
      <img
        src="/logo2.png"
        alt="AvalonCert Logo"
        className="h-10"
      />
    </div>

    {!isConnected ? (
      <Button onClick={connectWallet} className="flex items-center space-x-2">
        <Wallet className="h-5 w-5" />
        <span>Conectar Carteira</span>
      </Button>
    ) : (
      <div className="flex items-center space-x-2">
        <span className="text-sm text-gray-600">
          {account?.slice(0, 6)}...{account?.slice(-4)}
        </span>
        <div className="h-3 w-3 bg-green-500 rounded-full"></div>
      </div>
    )}
  </div>
</header>

    {/* Conteúdo Principal */}
    <main className="p-8">
      {isConnected ? (
        <div>
          {currentView === "dashboard" && <DashboardView tokenBalance={tokenBalance} />}
          {currentView === "issue" && <IssueView />}
          {currentView === "verify" && <VerifyView />}
          {currentView === "history" && <HistoryView account={account || ''} />}
        </div>
      ) : (
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-gray-900">
            Bem-vindo ao AvalonCert
          </h2>
          <p className="mt-2 text-gray-600">
            Conecte sua carteira para começar.
          </p>
        </div>
      )}
    </main>
  </div>
</div>
  );
}