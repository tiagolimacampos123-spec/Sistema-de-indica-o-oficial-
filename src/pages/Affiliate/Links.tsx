import { useState, useEffect } from "react";
import { Copy, ExternalLink, Link as LinkIcon, Search, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function AffiliateLinks() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/affiliate/products")
      .then(res => res.json())
      .then(data => {
        setProducts(data.filter((p: any) => p.affiliate_code));
        setLoading(false);
      });
  }, []);

  const copyToClipboard = (code: string, id: number) => {
    const link = `${window.location.origin}/go/${code}`;
    navigator.clipboard.writeText(link);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="relative w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Buscar meus links..." 
            className="w-full bg-white border border-gray-200 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100">
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Produto</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Link de Afiliado</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Comissão</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-8 py-12 text-center text-gray-400">Carregando links...</td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-8 py-12 text-center text-gray-400">Você ainda não se afiliou a nenhum produto.</td>
              </tr>
            ) : products.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-8 py-5">
                  <div className="flex items-center gap-4">
                    <img 
                      src={product.image_url} 
                      alt={product.name} 
                      className="w-10 h-10 rounded-lg object-cover border border-gray-100"
                      referrerPolicy="no-referrer"
                    />
                    <span className="font-bold text-gray-900">{product.name}</span>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 max-w-xs">
                    <LinkIcon size={14} className="text-gray-400 shrink-0" />
                    <span className="text-xs text-gray-600 font-mono truncate">
                      {window.location.origin}/go/{product.affiliate_code}
                    </span>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <span className="bg-emerald-50 text-emerald-600 text-xs font-bold px-3 py-1 rounded-full">
                    {product.commission_rate}%
                  </span>
                </td>
                <td className="px-8 py-5 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => copyToClipboard(product.affiliate_code, product.id)}
                      className="flex items-center gap-2 bg-indigo-600 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                    >
                      <AnimatePresence mode="wait">
                        {copiedId === product.id ? (
                          <motion.div 
                            key="check"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            className="flex items-center gap-2"
                          >
                            <CheckCircle2 size={14} />
                            Copiado!
                          </motion.div>
                        ) : (
                          <motion.div 
                            key="copy"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            className="flex items-center gap-2"
                          >
                            <Copy size={14} />
                            Copiar Link
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </button>
                    <a 
                      href={`/go/${product.affiliate_code}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                    >
                      <ExternalLink size={18} />
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
