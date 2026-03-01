import { useState, useEffect } from "react";
import { Search, ShoppingBag, CheckCircle2, ExternalLink } from "lucide-react";
import { motion } from "motion/react";

export default function AffiliateProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    const res = await fetch("/api/affiliate/products");
    const data = await res.json();
    setProducts(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleJoin = async (id: number) => {
    const res = await fetch(`/api/affiliate/products/${id}/join`, { method: "POST" });
    if (res.ok) fetchProducts();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="relative w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Buscar produtos disponíveis..." 
            className="w-full bg-white border border-gray-200 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-12 text-center text-gray-400">Carregando produtos...</div>
        ) : products.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-400">Nenhum produto disponível no momento.</div>
        ) : products.map((product) => (
          <motion.div 
            key={product.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden group hover:shadow-xl hover:shadow-indigo-100/30 transition-all duration-300"
          >
            <div className="relative h-48 overflow-hidden">
              <img 
                src={product.image_url} 
                alt={product.name} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-indigo-600 shadow-sm">
                {product.commission_rate}% de Comissão
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-lg font-bold mb-2">{product.name}</h3>
              <p className="text-sm text-gray-500 mb-6 line-clamp-2">{product.description}</p>
              
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Preço</p>
                  <p className="text-xl font-bold text-gray-900">R$ {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Você ganha</p>
                  <p className="text-xl font-bold text-emerald-600">R$ {((product.price * product.commission_rate) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                </div>
              </div>

              {product.affiliate_code ? (
                <div className="flex items-center gap-2 w-full bg-emerald-50 text-emerald-600 font-bold py-3 px-4 rounded-xl justify-center">
                  <CheckCircle2 size={20} />
                  Já Afiliado
                </div>
              ) : (
                <button 
                  onClick={() => handleJoin(product.id)}
                  className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-100"
                >
                  <ShoppingBag size={20} />
                  Afiliar-se Agora
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
