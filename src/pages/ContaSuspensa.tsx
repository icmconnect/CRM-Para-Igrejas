import { auth } from '../config/firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, MessageCircle, LogOut, CreditCard } from 'lucide-react';
import { Logo } from '../components/ui/Logo';

export default function ContaSuspensa() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const whatsappLink = "https://wa.me/5514981570008?text=Olá!%20Meu%20teste%20expirou%20no%20ICM%20Connect.%20Gostaria%20de%20escolher%20um%20plano.";

  return (
    <div className="min-h-screen bg-amber-50/40 flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-md flex flex-col items-center bg-white p-6 sm:p-10 rounded-[2.5rem] shadow-2xl shadow-amber-200/50 border border-amber-100 relative overflow-hidden">
        {/* Adorno visual superior */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 to-primary-600" />

        {/* Logo */}
        <div className="w-20 h-20 mb-6">
          <Logo />
        </div>

        {/* Ícone Alerta Gigante */}
        <div className="bg-amber-50 p-5 rounded-full text-amber-600 animate-bounce mb-6 border border-amber-150">
          <AlertTriangle size={48} strokeWidth={1.5} />
        </div>

        {/* Títulos */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black font-serif text-slate-900 tracking-tight">
            Período de Teste Expirado
          </h2>
          <div className="h-1 w-12 bg-amber-500 rounded-full mx-auto mt-3" />
          <p className="text-xs text-slate-600 mt-4 leading-relaxed font-medium">
            Seu período de teste expirou. Escolha um plano para continuar aproveitando todos os recursos do <strong>ICM Connect</strong> sem interrupções.
          </p>
        </div>

        {/* Botões de Ação */}
        <div className="w-full space-y-3">
          <button
            onClick={() => navigate('/planos')}
            className="w-full py-4 bg-primary-600 hover:bg-primary-700 text-white font-black rounded-2xl text-xs tracking-wider uppercase transition-all duration-200 shadow-md flex items-center justify-center gap-2.5"
          >
            <CreditCard size={18} />
            Escolher Plano
          </button>

          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl text-xs tracking-wider uppercase transition-all duration-200 shadow-md flex items-center justify-center gap-2.5"
          >
            <MessageCircle size={18} />
            Falar com Suporte no WhatsApp
          </a>

          <button
            onClick={handleLogout}
            className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 font-bold rounded-2xl text-xs tracking-wider uppercase transition-all duration-200 border border-slate-200/60 flex items-center justify-center gap-2"
          >
            <LogOut size={16} />
            Sair da Conta
          </button>
        </div>

        <p className="text-[10px] text-slate-400 mt-8 font-medium text-center">
          Dúvidas? Entre em contato pelo WhatsApp (14) 98157-0008
        </p>
      </div>
    </div>
  );
}
