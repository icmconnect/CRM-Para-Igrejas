import { useNavigate } from 'react-router-dom';
import PlanosCards from '../components/features/PlanosCards';
import { Logo } from '../components/ui/Logo';
import { ArrowLeft } from 'lucide-react';

export default function Planos() {
  const navigate = useNavigate();

  // Trial de 7 dias sem cartão é pelo cadastro; assinar (cartão/Pix) é
  // nos botões dos cards, com login obrigatório (checkout exige auth).
  const handleSelectPlano = (_planoId: string) => navigate('/cadastro-igreja');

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
        <p className="text-sm text-slate-600 mt-2">Teste 7 dias grátis sem cartão, assine no cartão com 7 dias grátis ou pague 30 dias no Pix: Essencial R$ 49/mês, Comunidade R$ 97/mês, Federação R$ 197/mês.</p>
      </div>
      <PlanosCards onSelectPlano={handleSelectPlano} />
    </div>
  );
}
