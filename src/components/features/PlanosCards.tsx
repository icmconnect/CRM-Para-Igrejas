import { Check, Flame, Users, Landmark } from 'lucide-react';
import { auth } from '../../config/firebase';

interface PlanosCardsProps {
  onSelectPlano: (plano: string) => void;
}

export default function PlanosCards({ onSelectPlano }: PlanosCardsProps) {

  // Checkout Mercado Pago (exige login): 'card' = assinatura com trial de
  // 7 dias; 'pix' = 30 dias avulso. Preço é só do servidor.
  const assinar = async (planoId: string, method: 'card' | 'pix') => {
    if (!auth.currentUser) { window.location.href = '/login'; return; }
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/mercadopago/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ planoId, method }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) { window.location.href = '/login'; return; }
      if (data.url) { window.location.href = data.url; return; }
      alert('Pagamento indisponível no momento. Tente novamente em instantes.');
    } catch (error) {
      console.error('Erro no checkout Mercado Pago:', error);
      alert('Pagamento indisponível no momento. Tente novamente em instantes.');
    }
  };

  const planos = [
    {
      id: 'essencial',
      nome: 'ESSENCIAL',
      preco: '49',
      descricao: 'Para igrejas em crescimento que precisam de controle total do Livro Caixa.',
      features: [
        'Acesso para 1 Igreja',
        'Cadastro de até 50 membros',
        'Controle financeiro completo (Livro Caixa)',
        'Gestão de eventos e obrigações',
        'Suporte por e-mail e FAQ',
        'Aplicativo PWA (Instale no celular)',
      ],
      icon: Users,
      badge: null,
      color: 'slate',
    },
    {
      id: 'comunidade',
      nome: 'COMUNIDADE',
      preco: '97',
      descricao: 'Para igrejas com equipe estruturada e necessidade de automação por IA.',
      features: [
        'Acesso para 1 Igreja',
        'Cadastro de membros ILIMITADO',
        'Controle financeiro com relatórios avançados',
        'OCR inteligente: leitura de comprovantes',
        'Relatórios de auditoria e PDF customizados',
        'Suporte prioritário via WhatsApp',
        'Aplicativo PWA com modo offline premium',
      ],
      icon: Flame,
      badge: 'MAIS POPULAR',
      color: 'amber',
    },
    {
      id: 'federacao',
      nome: 'FEDERAÇÃO',
      preco: '197',
      descricao: 'Para Federações, Dioceses e ministérios com múltiplas filiais.',
      features: [
        'Gerenciamento de MÚLTIPLAS Igrejas',
        'Membros e usuários ilimitados em todas as igrejas',
        'Dashboard Master unificado para o Pastor Sênior',
        'Customização avançada de relatórios e logo',
        'Leitura automatizada ilimitada',
        'Treinamento ao vivo para os administradores das igrejas',
        'Suporte VIP 24h e Backup em Nuvem dedicado',
      ],
      icon: Landmark,
      badge: 'COMPLETO',
      color: 'gold',
    },
  ];

  return (
    <div className="space-y-12">
      <div id="planos-cards-container" className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto px-4 py-8">
        {planos.map((plano) => {
          const IconComponent = plano.icon;
          const isAmber = plano.color === 'amber';
          const isGold = plano.color === 'gold';

          return (
            <div
              key={plano.id}
              id={`plano-card-${plano.id}`}
              className={`relative flex flex-col rounded-3xl bg-white dark:bg-slate-900 p-8 transition-all hover:scale-[1.02] hover:shadow-lg duration-300 ${
                isAmber 
                  ? 'border-2 border-primary-600 shadow-xl ring-4 ring-primary-100 dark:ring-primary-900/30 scale-[1.03] md:-translate-y-2' 
                  : isGold
                    ? 'border-2 border-[#C59B4B] shadow-lg ring-2 ring-[#C59B4B]/10'
                    : 'border border-slate-200 dark:border-slate-800 shadow-md'
              }`}
            >
              {plano.badge && (
                <div
                  id={`plano-badge-${plano.id}`}
                  className={`absolute -top-4 right-6 rounded-full px-4 py-1 text-[10px] font-extrabold tracking-widest uppercase shadow-sm ${
                    isAmber 
                      ? 'bg-primary-600 text-white' 
                      : 'bg-[#C59B4B] text-white'
                  }`}
                >
                  {plano.badge}
                </div>
              )}

              <div className="flex items-center gap-4 mb-6">
                <div
                  id={`plano-icon-bg-${plano.id}`}
                  className={`p-3 rounded-2xl ${
                    isAmber 
                      ? 'bg-primary-100 text-primary-600 dark:bg-primary-950 dark:text-primary-400' 
                      : isGold
                        ? 'bg-amber-100 text-[#C59B4B] dark:bg-amber-950 dark:text-amber-400'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <IconComponent size={24} />
                </div>
                <div>
                  <h3 className="text-xs font-black tracking-widest text-slate-400 uppercase">
                    {plano.nome}
                  </h3>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-black text-slate-900 dark:text-white">
                      R$ {plano.preco}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      /mês
                    </span>
                  </div>
                </div>
              </div>

              <hr className="border-slate-100 dark:border-slate-800 mb-6" />

              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 font-medium leading-relaxed">
                {plano.descricao}
              </p>

              <ul className="space-y-4 mb-8 flex-1">
                {plano.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <span className={`mt-0.5 shrink-0 rounded-full p-0.5 ${
                      isAmber ? 'bg-primary-100 text-primary-600 dark:bg-primary-950 dark:text-primary-400' : isGold ? 'bg-amber-100 text-[#C59B4B]' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}>
                      <Check size={12} className="stroke-[3]" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="space-y-3">
                <button
                  id={`btn-escolher-${plano.id}`}
                  onClick={() => onSelectPlano(plano.id)}
                  className={`w-full py-3.5 px-6 rounded-2xl text-xs font-black tracking-widest uppercase transition-all duration-200 shadow-md ${
                    isAmber
                      ? 'bg-primary-600 hover:bg-primary-700 text-white'
                      : isGold
                        ? 'bg-[#C59B4B] hover:bg-[#B48A3A] text-white'
                        : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-800 dark:hover:bg-slate-700'
                  }`}
                >
                  Testar 7 Dias Grátis
                </button>

                <button
                  onClick={() => assinar(plano.id, 'card')}
                  className="w-full py-3 px-6 rounded-2xl text-xs font-bold tracking-widest uppercase text-center block bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-all border border-slate-200 dark:border-slate-700"
                >
                  Assinar no Cartão · 7 Dias Grátis
                </button>

                <button
                  onClick={() => assinar(plano.id, 'pix')}
                  className="w-full py-3 px-6 rounded-2xl text-xs font-bold tracking-widest uppercase text-center block bg-teal-50 hover:bg-teal-100 dark:bg-teal-900/30 dark:hover:bg-teal-900/50 text-teal-800 dark:text-teal-200 transition-all border border-teal-200 dark:border-teal-800"
                >
                  Pagar 30 Dias no Pix
                </button>
              </div>

              <p className="text-[10px] text-center text-slate-400 mt-4 font-medium">
                7 dias grátis sem cartão no cadastro · cartão com trial de 7 dias · Pix libera 30 dias
              </p>
            </div>
          );
        })}
      </div>

      {/* Centralized Annual Plan Button */}
      <div className="max-w-2xl mx-auto px-4 text-center">
        <div className="bg-gradient-to-r from-primary-900 via-primary-800 to-slate-900 p-8 rounded-3xl shadow-xl text-white border border-primary-700/50 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-left">
            <span className="bg-amber-500/20 text-[#C59B4B] text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-[#C59B4B]/30 inline-block mb-2">
              Economia Exclusiva
            </span>
            <h4 className="text-lg font-serif font-black">Plano Anual - R$ 990,00/ano</h4>
            <p className="text-xs text-slate-300 mt-1">Garanta 2 meses grátis e suporte prioritário vitalício para sua igreja.</p>
          </div>
          <a
            href="https://wa.me/5514981570008?text=Olá!%20Gostaria%20de%20assinar%20o%20Plano%20Anual%20do%20ICM%20Connect."
            target="_blank"
            rel="noreferrer"
            className="whitespace-nowrap bg-[#C59B4B] hover:bg-[#B48A3A] text-white font-black text-xs uppercase tracking-wider py-4 px-8 rounded-2xl transition-all shadow-lg shadow-[#C59B4B]/20"
          >
            Assinar Plano Anual via WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
