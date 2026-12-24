"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { chartWeek, type MenuItem, type Sale } from "@/lib/demo-data";

const colors = ["#ffc107", "#22c55e", "#a78bfa", "#fb923c"];
const tooltipStyle = {
  backgroundColor: "#202020",
  border: "1px solid rgba(255,193,7,.2)",
  borderRadius: 10,
  color: "#f4f4f5",
  fontSize: 10,
};

export function RevenueChart() {
  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartWeek} margin={{ top: 8, right: 5, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffc107" stopOpacity={0.24} />
              <stop offset="95%" stopColor="#ffc107" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="profitFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" stopOpacity={0.16} />
              <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fb7185" stopOpacity={0.12} />
              <stop offset="95%" stopColor="#fb7185" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,.055)" vertical={false} />
          <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#77777f", fontSize: 9 }} dy={8} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: "#77777f", fontSize: 9 }} tickFormatter={(value: number) => `₹${value / 1000}k`} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, ""]} />
          <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#ffc107" strokeWidth={2} fill="url(#salesFill)" />
          <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#fb7185" strokeWidth={1.5} fill="url(#expenseFill)" />
          <Area type="monotone" dataKey="profit" name="Net profit" stroke="#22c55e" strokeWidth={1.7} fill="url(#profitFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TopItemsChart({ sales }: { sales: Sale[] }) {
  const grouped = sales.flatMap((sale) => sale.lines).reduce<Record<string, number>>((acc, line) => {
    acc[line.name] = (acc[line.name] ?? 0) + line.quantity;
    return acc;
  }, {});
  const data = Object.entries(grouped)
    .map(([name, quantity]) => ({ name, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5)
    .reverse();

  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 2, right: 10, left: 3, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,.05)" horizontal={false} />
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="name" width={76} tickLine={false} axisLine={false} tick={{ fill: "#99999f", fontSize: 9 }} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => [`${value} sold`, "Quantity"]} />
          <Bar dataKey="quantity" radius={[0, 5, 5, 0]} barSize={13}>
            {data.map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PaymentChart({ sales }: { sales: Sale[] }) {
  const amounts = sales.reduce<Record<string, number>>((acc, sale) => {
    acc[sale.payment] = (acc[sale.payment] ?? 0) + sale.total;
    return acc;
  }, {});
  const data = Object.entries(amounts).map(([name, value]) => ({ name, value }));

  return (
    <div style={{ height: 190, position: "relative" }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={52} outerRadius={72} paddingAngle={4} stroke="none">
            {data.map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} />)}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, ""]} />
        </PieChart>
      </ResponsiveContainer>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeContent: "center", textAlign: "center", pointerEvents: "none" }}>
        <span style={{ color: "#85858c", fontSize: 9 }}>Total sales</span>
        <strong style={{ marginTop: 4, color: "#f5f5f5", fontSize: 15 }}>₹{sales.reduce((sum, sale) => sum + sale.total, 0).toLocaleString("en-IN")}</strong>
      </div>
    </div>
  );
}

export function CategoryChart({ sales, menu }: { sales: Sale[]; menu: MenuItem[] }) {
  const categories = sales.flatMap((sale) => sale.lines).reduce<Record<string, number>>((acc, line) => {
    const category = menu.find((item) => item.id === line.itemId)?.category ?? "Other";
    acc[category] = (acc[category] ?? 0) + line.quantity * line.price;
    return acc;
  }, {});
  const data = Object.entries(categories).map(([name, value]) => ({ name, value }));

  return (
    <div style={{ height: 190 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={45} outerRadius={72} paddingAngle={3} stroke="none">
            {data.map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} />)}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, "Revenue"]} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function HourlySalesChart({ sales }: { sales: Sale[] }) {
  const buckets = Array.from({ length: 9 }, (_, index) => ({ hour: 6 + index * 2, revenue: 0 }));
  sales.forEach((sale) => {
    const hour = new Date(sale.date).getHours();
    const bucket = buckets[Math.floor((hour - 6) / 2)];
    if (bucket) bucket.revenue += sale.total;
  });
  const data = buckets.map(({ hour, revenue }) => ({ time: `${hour % 12 || 12}${hour < 12 ? "a" : "p"}`, revenue }));

  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 4, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,.05)" vertical={false} />
          <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fill: "#77777f", fontSize: 8 }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: "#77777f", fontSize: 8 }} tickFormatter={(value: number) => `₹${value}`} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, "Revenue"]} />
          <Bar dataKey="revenue" fill="#ffc107" radius={[4, 4, 0, 0]} barSize={15} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
