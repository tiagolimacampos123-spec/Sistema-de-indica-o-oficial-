import { useEffect, useState } from "react";
import { TrendingUp, MousePointer2, ShoppingCart, CreditCard, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { name: "Seg", clicks: 400, sales: 24 },
  { name: "Ter", clicks: 300, sales: 13 },
  { name: "Qua", clicks: 200, sales: 98 },
  { name: "Qui", clicks: 278, sales: 39 },
  { name: "Sex", clicks: 189, sales: 48 },
  { name: "Sáb", clicks: 239, sales: 38 },
  { name: "Dom", clicks: 349, sales: 43 },
];

export default function AffiliateDashboard() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetch("/api/affiliate/stats")
      .then(res => res.json())
      .then(data => setStats(data));
  }, []);

  if (!stats) return null;

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title="Ganhos Totais" 
          value={`R$ ${stats.totalEarnings.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={TrendingUp}
          trend="+15.2%"
          trendUp={true}
          color="indigo"
        />
        <StatCard 
          title="Cliques Totais" 
          value={stats.totalClicks}
          icon={MousePointer2}
          trend="+8.1%"
          trendUp={true}
          color="blue"
        />
        <StatCard 
          title="Vendas Realizadas" 
          value={stats.totalSales}
          icon={ShoppingCart}
          trend="+4.3%"
          trendUp={true}
          color="emerald"
        />
      </div>

      {/* Chart Section */}
      <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-lg font-bold">Desempenho de Cliques</h3>
            <p className="text-sm text-gray-500">Acompanhe o tráfego dos seus links</p>
          </div>
          <select className="bg-gray-50 border-none rounded-lg text-sm font-semibold px-3 py-1">
            <option>Últimos 7 dias</option>
            <option>Último mês</option>
          </select>
        </div>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 12}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 12}} />
              <Tooltip 
                contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
              />
              <Area type="monotone" dataKey="clicks" stroke="#4F46E5" strokeWidth={3} fillOpacity={1} fill="url(#colorClicks)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, trend, trendUp, color }: any) {
  const colors: any = {
    indigo: "bg-indigo-50 text-indigo-600",
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-2xl ${colors[color]}`}>
          <Icon size={24} />
        </div>
        <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${trendUp ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
          {trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {trend}
        </div>
      </div>
      <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
      <h4 className="text-2xl font-bold">{value}</h4>
    </div>
  );
}
