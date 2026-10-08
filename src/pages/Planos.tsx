import { useNavigate } from 'react-router-dom';
import PlanosCards from '../components/features/PlanosCards';
import { Logo } from '../components/ui/Logo';
import { ArrowLeft } from 'lucide-react';

export default function Planos() {
  const navigate = useNavigate();

  const handleSelectPlano = async (planoId: string) => {
    try {
      const priceId = planoId === 'essencial' ? 'price_1UNxo3BejuJh61udAwPl81gB' :
                      planoId === 'comunidade' ? 'price_1UNxp1BejuJh61udyjj3Wriy' :
                      'price_1UNxpSBejuJh61udOPsj0OrV';
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId }),
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Erro no checkout:', error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-6xl mx-auto mb-8 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-semibold text-sm"
        >
          <ArrowLeft size={18} /> Voltar
        </button>
        <Logo />
      </div>
      <div className="text-center mb-10">
        <h1 className="text-3xl font-serif font-black text-slate-900">Escolha o Plano Ideal para sua Igreja</h1>
        <p className="text-sm text-slate-600 mt-2">Desbloqueie todos os recursos e potencialize a gestão do seu ministério.</p>
      </div>
      <PlanosCards onSelectPlano={handleSelectPlano} />
    </div>
  );
}
