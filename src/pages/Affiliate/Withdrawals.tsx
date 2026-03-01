import { useState, useEffect } from "react";
import { CreditCard, Wallet, Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

export default function AffiliateWithdrawals() {
  const { user, refreshUser } = useAuth();
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchWithdrawals = async () => {
    const res = await fetch("/api/affiliate/withdrawals");
    const data = await res.json();
    setWithdrawals(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    
    if (parseFloat(amount) < 50) {
      setError("O valor mínimo para saque é R$ 50,00");
      return;
    }

    const res = await fetch("/api/affiliate/withdrawals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: parseFloat(amount) })
    });

    if (res.ok) {
      setSuccess("Solicitação de saque enviada com sucesso!");
      setAmount("");
      fetchWithdrawals();
      refreshUser();
    } else {
      const data = await res.json();
      setError(data.error);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Withdrawal Form */}
        <div className="lg:col-span-1 bg-white p-8 rounded-3xl border border-gray-100 shadow-sm h-fit">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
              <CreditCard size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold">Solicitar Saque</h3>
              <p className="text-sm text-gray-500">Mínimo de R$ 50,00</p>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl mb-6 text-sm flex items-center gap-2">
              <AlertCircle size={16} />
              {error}
            </div>
          )}
          {success && (
            <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl mb-6 text-sm flex items-center gap-2">
              <CheckCircle2 size={16} />
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Valor do Saque</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">R$</span>
                <input 
                  type="number" 
                  step="0.01"
                  required
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-4 pl-12 pr-4 text-xl font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                  placeholder="0,00"
                />
              </div>
            </div>

            <div className="bg-indigo-50 p-4 rounded-2xl">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-indigo-600 font-medium">Saldo Disponível</span>
                <span className="text-indigo-900 font-bold">R$ {user?.balance?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="w-full bg-indigo-200 rounded-full h-1.5">
                <div 
                  className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min((user?.balance || 0) / 50 * 100, 100)}%` }}
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={!user?.balance || user.balance < 50}
              className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
            >
              Solicitar Saque
            </button>
          </form>
        </div>

        {/* History Table */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-gray-50">
            <h3 className="text-lg font-bold">Histórico de Saques</h3>
          </div>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Valor</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Data</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={3} className="px-8 py-12 text-center text-gray-400">Carregando histórico...</td>
                </tr>
              ) : withdrawals.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-8 py-12 text-center text-gray-400">Nenhum saque solicitado ainda.</td>
                </tr>
              ) : withdrawals.map((w) => (
                <tr key={w.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-8 py-5">
                    <span className="font-bold text-gray-900">R$ {w.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-gray-500">{new Date(w.created_at).toLocaleDateString('pt-BR')}</span>
                  </td>
                  <td className="px-8 py-5">
                    <StatusBadge status={w.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
