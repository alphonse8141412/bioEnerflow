import React from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Legend, Tooltip } from "recharts";

interface DonutChartProps {
  data: { name: string; value: number }[];
  colors?: string[];
  title?: string;
}

const DonutChart: React.FC<DonutChartProps> = ({ data, colors = ["#16a34a", "#f59e0b"], title }) => {
  return (
    <div className="w-full h-56">
      {title && <h4 className="text-base font-semibold text-foreground mb-2">{title}</h4>}
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={36}
            outerRadius={64}
            paddingAngle={4}
            startAngle={90}
            endAngle={-270}
            stroke="transparent"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend verticalAlign="bottom" height={28} wrapperStyle={{ fontSize: 14 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DonutChart;
