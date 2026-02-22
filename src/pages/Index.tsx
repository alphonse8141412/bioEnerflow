import AppSidebar from "@/components/AppSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import KPICards from "@/components/KPICards";
import DashboardCharts from "@/components/DashboardCharts";
import AlertsSection from "@/components/AlertsSection";
import StorageZones from "@/components/StorageZones";
import { Cpu, Wifi, Clock } from "lucide-react";

const Index = () => {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader />

        {/* Top bar */}
        <div className="px-6 py-3 flex flex-wrap items-center gap-3 border-b border-border bg-card">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted text-sm">
            <span className="text-muted-foreground">Consigne:</span>
            <span className="font-medium text-foreground">Oignons en Terre</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted text-sm">
            <span className="text-muted-foreground">IA / Prédiction & Recommandations</span>
          </div>
          <div className="ml-auto hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
            <span className="badge-success">Auto</span>
            <span>73%</span>
          </div>
        </div>

        {/* Main content */}
        <main className="flex-1 p-6 space-y-6 overflow-auto">
          <KPICards />
          <DashboardCharts />

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <div className="xl:col-span-1">
              <AlertsSection />
            </div>
            <div className="xl:col-span-2">
              <StorageZones />
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="px-6 py-3 border-t border-border bg-card flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5" /> Micro ESP32
          </span>
          <span className="flex items-center gap-1.5">
            <Wifi className="w-3.5 h-3.5" /> Connecté: Savonnerie FH
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Autorisable à 1.6v 0 min
          </span>
          <span className="ml-auto text-primary font-medium cursor-pointer hover:underline">
            Delivery Government
          </span>
        </footer>
      </div>
    </div>
  );
};

export default Index;
