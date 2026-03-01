import { useState, useEffect } from "react";
import { CheckCircle2, XCircle, Clock, Search, Filter } from "lucide-react";

export default function AdminWithdrawals() {
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWithdrawals = async () => {
    const res = await fetch("/api/admin/withdrawals");
    const data = await res.json();
    setWithdrawals(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const handleApprove = async (id: number) => {
    if (!confirm("Deseja aprovar este saque?")) return;
    const res = await fetch(`/api/admin/withdrawals/${id}/approve`, { method: "POST" });
    if (res.ok) fetchWithdrawals();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="relative w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Buscar solicitações..." 
            className="w-full bg-white border border-gray-200 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
          />
        </div>
        <button className="bg-white border border-gray-200 text-gray-600 font-bold px-6 py-3 rounded-2xl hover:bg-gray-50 transition-all flex items-center gap-2">
          <Filter size={20} />
          Filtrar
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100">
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Afiliado</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Valor</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Data</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-8 py-12 text-center text-gray-400">Carregando solicitações...</td>
              </tr>
            ) : withdrawals.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-8 py-12 text-center text-gray-400">Nenhuma solicitação pendente.</td>
              </tr>
            ) : withdrawals.map((w) => (
              <tr key={w.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-8 py-5">
                  <span className="font-bold text-gray-900">{w.affiliate_name}</span>
                </td>
                <td className="px-8 py-5">
                  <span className="font-bold text-gray-900">R$ {w.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </td>
                <td className="px-8 py-5">
                  <span className="text-gray-500">{new Date(w.created_at).toLocaleDateString('pt-BR')}</span>
                </td>
                <td className="px-8 py-5">
                  <StatusBadge status={w.status} />
                </td>
                <td className="px-8 py-5 text-right">
                  {w.status === 'pending' && (
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleApprove(w.id)}
                        className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                        title="Aprovar"
                      >
                        <CheckCircle2 size={20} />
                      </button>
                      <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Rejeitar">
                        <XCircle size={20} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const configs: any = {
    pending: { icon: Clock, label: "Pendente", class: "bg-amber-50 text-amber-600" },
    approved: { icon: CheckCircle2, label: "Aprovado", class: "bg-emerald-50 text-emerald-600" },
    rejected: { icon: XCircle, label: "Rejeitado", class: "bg-red-50 text-red-600" },
  };

  const config = configs[status];
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${config.class}`}>
      <Icon size={14} />
      {config.label}
    </span>
  );
}
