"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/contexts/ThemeContext";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { api } from "@/lib/api";

const CHART_COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
];

const CHART_COLORS_DARK = [
  "#60a5fa",
  "#34d399",
  "#fbbf24",
  "#f87171",
  "#a78bfa",
  "#f472b6",
  "#22d3ee",
  "#a3e635",
];

type Analytics = {
  by_type: { name: string; count: number }[];
  by_status: { name: string; count: number }[];
  by_date: { date: string; count: number }[];
  by_fio: { fio: string; count: number }[];
  total: number;
};

export default function AnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { theme } = useTheme();
  const dark = theme === "dark";
  const router = useRouter();

  useEffect(() => {
    api
      .getAnalytics()
      .then(setData)
      .catch((e) => {
        setError(e.message);
        router.push("/login");
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="text-slate-600 dark:text-slate-400">Загрузка...</div>
    );
  }

  if (error || !data) {
    return null;
  }

  const colors = dark ? CHART_COLORS_DARK : CHART_COLORS;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Аналитика заявок
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          Всего заявок: <strong className="text-slate-900 dark:text-slate-100">{data.total}</strong>
        </p>
      </div>

      {/* По типам проблем — круговая диаграмма */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="mb-4 text-lg font-medium text-slate-800 dark:text-slate-200">
          Распределение по типам проблем
        </h2>
        {data.by_type.length > 0 ? (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.by_type}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                >
                  {data.by_type.map((_, i) => (
                    <Cell key={i} fill={colors[i % colors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: dark ? "#1e293b" : "#fff",
                    border: dark ? "1px solid #334155" : "1px solid #e2e8f0",
                    borderRadius: "8px",
                  }}
                  formatter={(value) => [typeof value === "number" ? value : 0, "Заявок"]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-8 text-center text-slate-500 dark:text-slate-400">Нет данных</p>
        )}
      </section>

      {/* По статусам — столбчатая диаграмма */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="mb-4 text-lg font-medium text-slate-800 dark:text-slate-200">
          Количество заявок по статусам
        </h2>
        {data.by_status.length > 0 ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.by_status} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={dark ? "#334155" : "#e2e8f0"} />
                <XAxis dataKey="name" stroke={dark ? "#94a3b8" : "#64748b"} />
                <YAxis stroke={dark ? "#94a3b8" : "#64748b"} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: dark ? "#1e293b" : "#fff",
                    border: dark ? "1px solid #334155" : "1px solid #e2e8f0",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="count" name="Заявок" fill={colors[0]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-8 text-center text-slate-500 dark:text-slate-400">Нет данных</p>
        )}
      </section>

      {/* Динамика по датам — линейный график */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="mb-4 text-lg font-medium text-slate-800 dark:text-slate-200">
          Динамика заявок по датам (последние 30 дней)
        </h2>
        {data.by_date.length > 0 ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.by_date} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={dark ? "#334155" : "#e2e8f0"} />
                <XAxis
                  dataKey="date"
                  stroke={dark ? "#94a3b8" : "#64748b"}
                  tickFormatter={(v) => (v ? new Date(v).toLocaleDateString("ru", { day: "2-digit", month: "2-digit" }) : "")}
                />
                <YAxis stroke={dark ? "#94a3b8" : "#64748b"} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: dark ? "#1e293b" : "#fff",
                    border: dark ? "1px solid #334155" : "1px solid #e2e8f0",
                    borderRadius: "8px",
                  }}
                  labelFormatter={(v) => new Date(v).toLocaleDateString("ru")}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="Заявок"
                  stroke={colors[1]}
                  strokeWidth={2}
                  dot={{ fill: colors[1] }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-8 text-center text-slate-500 dark:text-slate-400">Нет данных</p>
        )}
      </section>

      {/* Столбчатая по типам (дублирует круг, но удобно для сравнения) */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="mb-4 text-lg font-medium text-slate-800 dark:text-slate-200">
          Заявок по типам проблем (столбцы)
        </h2>
        {data.by_type.length > 0 ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.by_type} margin={{ top: 20, right: 20, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={dark ? "#334155" : "#e2e8f0"} />
                <XAxis
                  dataKey="name"
                  stroke={dark ? "#94a3b8" : "#64748b"}
                  angle={-25}
                  textAnchor="end"
                  height={60}
                />
                <YAxis stroke={dark ? "#94a3b8" : "#64748b"} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: dark ? "#1e293b" : "#fff",
                    border: dark ? "1px solid #334155" : "1px solid #e2e8f0",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="count" name="Заявок" fill={colors[2]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-8 text-center text-slate-500 dark:text-slate-400">Нет данных</p>
        )}
      </section>

      {/* Топ заявителей (ФИО) */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="mb-4 text-lg font-medium text-slate-800 dark:text-slate-200">
          Топ-10 заявителей по количеству заявок
        </h2>
        {data.by_fio.length > 0 ? (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.by_fio}
                layout="vertical"
                margin={{ top: 10, right: 30, left: 100, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={dark ? "#334155" : "#e2e8f0"} />
                <XAxis type="number" stroke={dark ? "#94a3b8" : "#64748b"} />
                <YAxis
                  type="category"
                  dataKey="fio"
                  width={90}
                  stroke={dark ? "#94a3b8" : "#64748b"}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: dark ? "#1e293b" : "#fff",
                    border: dark ? "1px solid #334155" : "1px solid #e2e8f0",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="count" name="Заявок" fill={colors[3]} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-8 text-center text-slate-500 dark:text-slate-400">Нет данных</p>
        )}
      </section>
    </div>
  );
}
