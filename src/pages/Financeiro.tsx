import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, Brain, Plus, ChevronLeft, ChevronRight, 
  Search, CalendarX
} from 'lucide-react';
import { Button } from '../components/ui/Button';

export default function Financeiro() {
  const [mesAtual, setMesAtual] = useState('DEZEMBRO 2026');

  // Variantes para a animação em cascata (Stagger)
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { 
        staggerChildren: 0.1, // Cada item entra 0.1s após o outro
        delayChildren: 0.1 
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.4, ease: "easeOut" } 
    }
  };

  return (
    <motion.div 
      variants={containerVariants} 
      initial="hidden" 
      animate="visible"
      className="space-y-6"
    >
      {/* HEADER DA PÁGINA */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Financeiro</h1>
          <p className="text-sm text-slate-500 mt-1">Lançamentos podem ser editados para correção de erros.</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" className="bg-white border text-slate-700 text-xs px-3 py-2 rounded-xl">
            <FileText size={16} className="mr-2" /> Relatório
          </Button>
          <Button variant="secondary" className="bg-white border text-slate-700 text-xs px-3 py-2 rounded-xl">
            <Brain size={16} className="mr-2" /> Ler Comprovante (IA)
          </Button>
          <Button className="bg-[#C59B4B] hover:bg-[#B08A3E] text-white text-xs px-4 py-2 rounded-xl shadow-sm">
            <Plus size={16} className="mr-2" /> Novo Lançamento
          </Button>
        </div>
      </motion.div>

      {/* CARD DE RESUMO */}
      <motion.div variants={itemVariants} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-6">
        
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span> Lançamentos do Mês
          </h2>
          <div className="flex items-center gap-3 text-xs font-bold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
            <button className="hover:text-blue-600"><ChevronLeft size={14} /></button>
            {mesAtual}
            <button className="hover:text-blue-600"><ChevronRight size={14} /></button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-wider block mb-1">Entradas (Mês)</span>
            <span className="text-lg font-bold text-emerald-700">R$ 0,00</span>
          </div>
          <div className="bg-rose-50 rounded-xl p-4 border border-rose-100">
            <span className="text-[10px] font-black text-rose-600 uppercase tracking-wider block mb-1">Saídas (Mês)</span>
            <span className="text-lg font-bold text-rose-700">R$ 0,00</span>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">Saldo do Mês</span>
            <span className="text-lg font-bold text-slate-800">R$ 0,00</span>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">Caixa Acumulado</span>
            <span className="text-lg font-bold text-slate-800">R$ 0,00</span>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder={`Buscar lançamentos em ${mesAtual.toLowerCase()}...`} 
            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>
      </motion.div>

      {/* LISTA/TABELA */}
      <motion.div variants={itemVariants} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="grid grid-cols-4 gap-4 p-4 border-b border-slate-100 bg-slate-50 text-[10px] font-black text-slate-500 uppercase tracking-wider">
          <div className="col-span-1">Data</div>
          <div className="col-span-1">Descrição</div>
          <div className="col-span-1 text-right">Valor</div>
          <div className="col-span-1 text-right">Ações</div>
        </div>

        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
            <CalendarX size={32} className="text-slate-300" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 mb-1">Nenhum lançamento no mês</h3>
          <p className="text-xs text-slate-500 max-w-xs mb-6">
            Adicione contribuições, dízimos ou despesas para manter o livro caixa em dia.
          </p>
          <Button className="bg-[#C59B4B] hover:bg-[#B08A3E] text-white text-xs px-6 py-2.5 rounded-xl shadow-sm">
            <Plus size={16} className="mr-2" /> Novo Lançamento
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
