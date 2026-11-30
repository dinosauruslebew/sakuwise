"use client";

import React, { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import OverviewView from "@/components/dashboard/OverviewView";
import MonthlyBudgetView from "@/components/dashboard/MonthlyBudgetView";
import ExpensesView from "@/components/dashboard/ExpensesView";
import AIAssistantView from "@/components/dashboard/AIAssistantView";
import BillsView from "@/components/dashboard/BillsView";
import SavingsGoalsView from "@/components/dashboard/SavingsGoalsView";
import SettingsView from "@/components/dashboard/SettingsView";
import HelpView from "@/components/dashboard/HelpView";
import AddExpenseModal from "@/components/dashboard/AddExpenseModal";

export default function DashboardClient() {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [addExpenseModalOpen, setAddExpenseModalOpen] = useState(false);
  const [simulationMode, setSimulationMode] = useState(false);

  const renderActiveView = () => {
    switch (activeTab) {
      case "budget":
        return <MonthlyBudgetView />;
      case "expenses":
        return (
          <ExpensesView
            onOpenAddExpense={() => setAddExpenseModalOpen(true)}
          />
        );
      case "ai":
        return (
          <AIAssistantView
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />
        );
      case "bills":
        return <BillsView />;
      case "savings":
        return <SavingsGoalsView />;
      case "settings":
        return <SettingsView />;
      case "help":
        return <HelpView />;
      default:
        return (
          <OverviewView
            onSwitchTab={setActiveTab}
            onOpenAddExpense={() => setAddExpenseModalOpen(true)}
            simulationMode={simulationMode}
            onToggleSimulation={() => setSimulationMode((prev) => !prev)}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex">
      {/* 1. Sidebar Navigation (Left) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
      />

      {/* 2. Main Content Area (Right) */}
      <div
        className={`flex-1 min-w-0 w-full max-w-full md:pl-64 flex flex-col min-h-screen overflow-x-hidden transition-colors duration-200 ${
          activeTab === "overview" || activeTab === "bills"
            ? "bg-[#EAE5D8]"
            : activeTab === "savings"
            ? "bg-[#F5F4EE]"
            : activeTab === "ai"
            ? "bg-[#FAF8F5] md:bg-[#EAE5D8]"
            : "bg-[#FAF8F5]"
        }`}
      >
        {/* Top Header */}
        <Header
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenAddExpense={() => setAddExpenseModalOpen(true)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          simulationMode={simulationMode}
          onToggleSimulation={() => setSimulationMode((prev) => !prev)}
        />

        {/* Dynamic View Body */}
        <main
          className={`flex-1 w-full max-w-7xl mx-auto overflow-x-hidden ${
            activeTab === "ai"
              ? "p-0 md:p-5 lg:p-6 flex flex-col"
              : "p-3.5 sm:p-6 lg:p-7"
          }`}
        >
          {renderActiveView()}
        </main>
      </div>

      {/* 3. Global Add Expense Modal */}
      <AddExpenseModal
        isOpen={addExpenseModalOpen}
        onClose={() => setAddExpenseModalOpen(false)}
      />
    </div>
  );
}
