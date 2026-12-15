import React from 'react';
import { PieChart as RPieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, LineChart as RLineChart, Line, XAxis, YAxis, CartesianGrid, BarChart as RBarChart, Bar } from 'recharts';

export function PieChart({ data, nameKey, valueKey }) {
  const COLORS = ['#ff4d4f', '#faad14', '#1890ff', '#52c41a', '#722ed1'];
  return (
    <ResponsiveContainer width="100%" height={200}>
      <RPieChart>
        <Pie data={data} dataKey={valueKey} nameKey={nameKey} cx="50%" cy="50%" outerRadius={60} label>
          {data.map((entry, index) => (
            <Cell key={entry[nameKey]} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </RPieChart>
    </ResponsiveContainer>
  );
}

export function LineChart({ data, xKey, yKey }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <RLineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={xKey} />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey={yKey} stroke="#1890ff" />
      </RLineChart>
    </ResponsiveContainer>
  );
}
export function BarChart({ data, xKey, yKey }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <RBarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={xKey} />
        <YAxis />
        <Tooltip />
        <Bar dataKey={yKey} fill="#faad14" />
      </RBarChart>
    </ResponsiveContainer>
  );
}