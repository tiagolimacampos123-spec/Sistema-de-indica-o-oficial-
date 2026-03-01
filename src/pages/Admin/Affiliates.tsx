import { useState, useEffect } from "react";
import { Search, Mail, Calendar, Wallet, MoreVertical } from "lucide-react";

export default function AdminAffiliates() {
  const [affiliates, setAffiliates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/affiliates")
      .then(res => res.json())
      .then(data => {
        setAffiliates(data);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="relative w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Buscar afiliados..." 
            className="w-full bg-white border border-gray-200 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100">
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Afiliado</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">E-mail</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Saldo</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Cadastro</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-8 py-12 text-center text-gray-400">Carregando afiliados...</td>
              </tr>
            ) : affiliates.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-8 py-12 text-center text-gray-400">Nenhum afiliado encontrado.</td>
              </tr>
            ) : affiliates.map((affiliate) => (
              <tr key={affiliate.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-8 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                      {affiliate.name.charAt(0)}
                    </div>
                    <span className="font-bold text-gray-900">{affiliate.name}</span>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <div className="flex items-center gap-2 text-gray-500">
                    <Mail size={16} />
                    <span>{affiliate.email}</span>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <div className="flex items-center gap-2 text-emerald-600 font-bold">
                    <Wallet size={16} />
                    <span>R$ {affiliate.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <div className="flex items-center gap-2 text-gray-500">
                    <Calendar size={16} />
                    <span>{new Date(affiliate.created_at).toLocaleDateString('pt-BR')}</span>
                  </div>
                </td>
                <td className="px-8 py-5 text-right">
                  <button className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all">
                    <MoreVertical size={20} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
