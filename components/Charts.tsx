import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Transaction, CategoryStats } from '../types';

interface Props {
  transactions: Transaction[];
}

const COLORS = ['#FF8042', '#0088FE', '#00C49F', '#FFBB28', '#8884d8', '#82ca9d'];

export const AnalysisCharts: React.FC<Props> = ({ transactions }) => {
  
  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    transactions.forEach(t => {
      const current = map.get(t.category as string) || 0;
      map.set(t.category as string, current + t.amount);
    });
    
    const data: CategoryStats[] = [];
    let i = 0;
    map.forEach((value, key) => {
      data.push({ name: key, value, color: COLORS[i % COLORS.length] });
      i++;
    });
    return data.sort((a, b) => b.value - a.value);
  }, [transactions]);

  const last7DaysData = useMemo(() => {
    const data: { date: string; amount: number; [key: string]: any }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      const total = transactions
        .filter(t => t.date === dateStr)
        .reduce((sum, t) => sum + t.amount, 0);
      
      data.push({ date: dateStr.slice(5), amount: total }); // Show MM-DD
    }
    return data;
  }, [transactions]);

  if (transactions.length === 0) {
    return <div className="p-8 text-center text-gray-400 text-sm">暂无数据，快去记一笔吧~</div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-sm font-bold text-gray-700 mb-4">支出构成 (Category)</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={5}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => `¥${value.toFixed(2)}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap gap-2 justify-center mt-2">
           {categoryData.slice(0, 4).map((entry, idx) => (
             <div key={idx} className="flex items-center text-xs text-gray-500">
               <span className="w-2 h-2 rounded-full mr-1" style={{ backgroundColor: entry.color }}></span>
               {entry.name}
             </div>
           ))}
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-sm font-bold text-gray-700 mb-4">近7天趋势 (Trend)</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last7DaysData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{fontSize: 10}} tickLine={false} axisLine={false} />
              <YAxis hide />
              <Tooltip cursor={{fill: '#f9fafb'}} formatter={(value: number) => `¥${value}`} />
              <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};