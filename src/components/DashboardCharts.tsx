import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";

const tempData = [
  { time: "00h", oignon: 2.0, patate: 4.5 },
  { time: "04h", oignon: 1.8, patate: 4.2 },
  { time: "08h", oignon: 1.7, patate: 4.0 },
  { time: "12h", oignon: 2.1, patate: 4.8 },
  { time: "16h", oignon: 1.9, patate: 4.3 },
  { time: "20h", oignon: 1.7, patate: 4.1 },
  { time: "24h", oignon: 1.6, patate: 3.9 },
];

const energyData = [
  { day: "Lun", production: 45, consommation: 38 },
  { day: "Mar", production: 52, consommation: 40 },
  { day: "Mer", production: 48, consommation: 35 },
  { day: "Jeu", production: 61, consommation: 42 },
  { day: "Ven", production: 55, consommation: 39 },
  { day: "Sam", production: 67, consommation: 30 },
  { day: "Dim", production: 58, consommation: 28 },
];

const DashboardCharts = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Temperature Chart */}
      <div className="card-dashboard animate-fade-in" style={{ animationDelay: "320ms" }}>
        <h3 className="text-base font-semibold text-foreground mb-1">
          Évolution Température (3 jours)
        </h3>
        <p className="text-sm text-muted-foreground mb-4">Entrepôt Oignon · Entrepôt Patate</p>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={tempData}>
              <defs>
                <linearGradient id="gradGreen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(145, 63%, 42%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(145, 63%, 42%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradOrange" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(36, 95%, 54%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(36, 95%, 54%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(140,10%,90%)" />
              <XAxis dataKey="time" tick={{ fontSize: 14 }} stroke="hsl(160,5%,50%)" />
              <YAxis tick={{ fontSize: 14 }} stroke="hsl(160,5%,50%)" unit="°C" />
              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid hsl(140,10%,90%)",
                  fontSize: "14px",
                }}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: "14px" }} />
              <Area
                type="monotone"
                dataKey="oignon"
                stroke="hsl(145, 63%, 42%)"
                fill="url(#gradGreen)"
                strokeWidth={2}
                name="Oignon"
              />
              <Area
                type="monotone"
                dataKey="patate"
                stroke="hsl(36, 95%, 54%)"
                fill="url(#gradOrange)"
                strokeWidth={2}
                name="Patate"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Energy Chart */}
      <div className="card-dashboard animate-fade-in" style={{ animationDelay: "400ms" }}>
        <h3 className="text-base font-semibold text-foreground mb-1">
          Production & Consommation Énergie
        </h3>
        <p className="text-sm text-muted-foreground mb-4">Recommandations IA</p>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={energyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(140,10%,90%)" />
              <XAxis dataKey="day" tick={{ fontSize: 14 }} stroke="hsl(160,5%,50%)" />
              <YAxis tick={{ fontSize: 14 }} stroke="hsl(160,5%,50%)" unit=" kW" />
              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid hsl(140,10%,90%)",
                  fontSize: "14px",
                }}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: "14px" }} />
              <Bar
                dataKey="production"
                fill="hsl(145, 63%, 42%)"
                radius={[4, 4, 0, 0]}
                name="Production"
              />
              <Bar
                dataKey="consommation"
                fill="hsl(36, 95%, 54%)"
                radius={[4, 4, 0, 0]}
                name="Consommation"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default DashboardCharts;
