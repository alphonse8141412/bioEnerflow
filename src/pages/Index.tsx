import AppSidebar from "@/components/AppSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import KPICards from "@/components/KPICards";
import DashboardCharts from "@/components/DashboardCharts";
import AlertsWidget from "@/components/AlertsWidget";
import BioEnerflowZones from "@/components/BioEnerflowZones";
import { Cpu, Wifi, Clock } from "lucide-react";

const Index = () => {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader />
        {/* pb-20 sur mobile pour laisser place au menu bas */}
        <main className="flex-1 p-3 lg:p-6 space-y-4 lg:space-y-6 overflow-auto pb-20 lg:pb-6">
          <KPICards />
          <DashboardCharts />
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
            <AlertsWidget />
            <div className="h-full">
              <BioEnerflowZones />
            </div>
          </div>
        </main>
        <footer className="hidden lg:flex px-6 py-3 border-t border-border bg-card flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5" /> FireBeetle 2 ESP32-E</span>
          <span className="flex items-center gap-1.5"><Wifi className="w-3.5 h-3.5" /> iot.bloctechno.com:1883</span>
          <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Mise a jour toutes les 10s</span>
          <span className="ml-auto text-primary font-medium">BioEnerflow 2026</span>
        </footer>
      </div>
    </div>
  );
};

export default Index;
