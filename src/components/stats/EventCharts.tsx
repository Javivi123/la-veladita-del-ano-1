"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { BarChart3 } from "lucide-react";

interface FightChartDatum {
  name: string;
  shortName: string;
  rojaName: string;
  azulName: string;
  esquinaRoja: number;
  esquinaAzul: number;
  total: number;
}

export function EventCharts({ data }: { data: FightChartDatum[] }) {
  return (
    <div className="velada-card rounded-3xl p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
            <BarChart3 className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="font-display text-2xl tracking-wide text-white">
              VOLUMEN DE V-COINS POR COMBATE
            </h3>
            <p className="text-xs text-zinc-400">
              Comparativa en tiempo real Esquina Roja vs. Esquina Azul
            </p>
          </div>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 12, left: -12, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis
              dataKey="name"
              tick={{ fill: "#a1a1aa", fontSize: 11 }}
              axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
            />
            <YAxis
              tick={{ fill: "#a1a1aa", fontSize: 11 }}
              axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#121217",
                borderColor: "rgba(255,255,255,0.12)",
                borderRadius: "12px",
                color: "#f8fafc",
                fontSize: "12px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
            <Bar
              dataKey="esquinaRoja"
              name="Esquina Roja (VC)"
              fill="#E11D48"
              radius={[6, 6, 0, 0]}
            />
            <Bar
              dataKey="esquinaAzul"
              name="Esquina Azul (VC)"
              fill="#3B82F6"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
