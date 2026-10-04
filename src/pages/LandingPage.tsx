import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import PlanosCards from '../components/features/PlanosCards';
import { Logo } from '../components/ui/Logo';
import { 
  Shield, Sparkles, Phone, MessageSquare, Menu, X, Check, Globe, HelpCircle, 
  ChevronDown, ChevronUp, BarChart3, Users, Calendar, Brain, Smartphone, Landmark,
  ArrowRight
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // FAQ State
  const [faqOpenIdx, setFaqOpenIdx] = useState<number | null>(null);

  const toggleFaq = (idx: number) => {
    if (faqOpenIdx === idx) {
      setFaqOpenIdx(null);
    } else {
      setFaqOpenIdx(idx);
    }
  };

  const handleSelectPlano = (planoId: string) => {
    navigate(`/cadastro?plano=${planoId}`);
  };

  const faqItems = [
    {
      q: 'Preciso cadastrar cartão de crédito para fazer o teste grátis?',
      a: 'Não! Você pode usar a plataforma livremente por 7 dias para testar todas as funcionalidades. Somente ao término do período você escolhe um plano para continuar.',
    },
    {
      q: 'É possível gerenciar mais de um igreja ou igreja no mesmo sistema?',
      a: 'Sim, absolutamente! Com o plano Federação, um pastor sênior pode alternar instantaneamente entre múltiplas igrejas no mesmo painel unificado.',
    },
    {
      q: 'Os dados do meu igreja estão de fato protegidos contra olhares curiosos?',
      a: 'A segurança é nossa maior prioridade. Adotamos o isolamento estrito de dados (multitenancy hermético via ACL no Firestore). Nenhuma igreja ou usuário comum possui meios de ler dados de outro igreja.',
    },
    {
      q: 'O aplicativo funciona no celular mesmo offline?',
      a: 'Sim! Nosso sistema é um PWA (Progressive Web App). Você pode adicioná-lo na tela inicial do seu celular, e os dados essenciais permanecem disponíveis offline para leitura rápida.',
    },
    {
      q: 'Como funciona a leitura automática de comprovantes por IA?',
      a: 'Basta tirar uma foto do recibo físico ou anexar o PDF de um comprovante no menu Financeiro. Nossa inteligência artificial do Google analisa o texto e preenche os campos de valor, data e descrição automaticamente!',
    },
    {
      q: 'Como posso cancelar minha assinatura se eu mudar de ideia?',
      a: 'A assinatura é mensal e sem fidelidade obrigatória. Você pode solicitar o cancelamento a qualquer hora diretamente pelo painel e exportar seus relatórios.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-[#FDE68A] scroll-smooth">
      {/* HEADER / NAVIGATION BAR */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 sm:h-24 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo variant="horizontal" className="h-16 sm:h-20 w-auto object-contain" />
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-bold tracking-wider text-slate-500 uppercase">
            <a href="#funcionalidades" className="hover:text-primary-600 transition-colors">Funcionalidades</a>
            <a href="#como-funciona" className="hover:text-primary-600 transition-colors">Como Funciona</a>
            <a href="#planos" className="hover:text-primary-600 transition-colors">Planos</a>
            <a href="#depoimentos" className="hover:text-primary-600 transition-colors">Depoimentos</a>
            <a href="#faq" className="hover:text-primary-600 transition-colors">Perguntas</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Link 
              to="/login" 
              className="text-xs font-bold tracking-wider uppercase text-slate-600 hover:text-primary-600 transition-colors"
            >
              Já tenho acesso
            </Link>
            <button
              onClick={() => navigate('/cadastro')}
              className="bg-accent-500 hover:bg-accent-600 text-white font-bold text-xs tracking-wider uppercase py-4 px-6 rounded-2xl transition-all shadow-md"
            >
              Experimentar Grátis
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="md:hidden text-slate-600 focus:outline-none p-2"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Nav Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50 bg-white/95 backdrop-blur-md px-4 py-24 space-y-6 animate-in fade-in duration-300">
            <a 
              href="#funcionalidades"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-left text-xs font-bold uppercase tracking-wider text-slate-600 focus:outline-none"
            >
              Funcionalidades
            </a>
            <a 
              href="#como-funciona"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-left text-xs font-bold uppercase tracking-wider text-slate-600 focus:outline-none"
            >
              Como Funciona
            </a>
            <a 
              href="#planos"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-left text-xs font-bold uppercase tracking-wider text-slate-600 focus:outline-none"
            >
              Planos
            </a>
            <a 
              href="#depoimentos"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-left text-xs font-bold uppercase tracking-wider text-slate-600 focus:outline-none"
            >
              Depoimentos
            </a>
            <a 
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-left text-xs font-bold uppercase tracking-wider text-slate-600 focus:outline-none"
            >
              Perguntas frequentes
            </a>
            <hr className="border-slate-100" />
            <div className="flex flex-col gap-3">
              <Link 
                to="/login"
                className="text-center text-xs font-bold tracking-wider uppercase text-slate-600 py-3 block"
              >
                Já tenho acesso
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/cadastro');
                }}
                className="w-full bg-accent-500 hover:bg-accent-600 text-white font-bold text-xs py-4 rounded-xl uppercase tracking-wider text-center"
              >
                Criar Minha Conta Grátis
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 sm:py-32">
        {/* Adorno de fundo */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-100/30 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase bg-primary-100 text-primary-700 border border-[#C59B4B]/30 mb-6 shadow-sm">
            Desenvolvido para Igrejas e Ministérios
          </span>

          <h2 className="text-3xl sm:text-4xl lg:text-6xl font-serif font-black text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight">
            Gestão Integral, Unificada e Segura para sua <span className="text-primary-600 relative">Igreja</span>
          </h2>

          <p className="text-slate-500 text-sm sm:text-lg mt-6 max-w-2xl mx-auto leading-relaxed">
            Organize membros, dízimos, doações e as eventos da sua comunidade religiosa. Tudo em um só lugar com relatórios em PDF de excelência corporativa.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/cadastro')}
              className="w-full sm:w-auto bg-accent-500 hover:bg-accent-600 text-white font-bold px-10 py-5 rounded-2xl shadow-md transition-all active:scale-[0.98] duration-200 text-xs tracking-widest uppercase flex items-center justify-center gap-2"
            >
              Começar Teste Grátis de 7 Dias
              <ArrowRight size={16} />
            </button>
            
            <a
              href="https://wa.me/5514981570008?text=Olá!%20Gostaria%20de%20saber%20mais%20sobre%20o%20ICM%20Connect." 
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto bg-white border border-slate-200 hover:border-emerald-500 text-slate-700 hover:text-emerald-600 font-bold px-8 py-5 rounded-2xl transition-all duration-200 text-xs tracking-widest uppercase flex items-center justify-center gap-2 shadow-sm"
            >
              <Phone size={16} className="text-emerald-500" />
              Chamar no WhatsApp
            </a>
          </div>

          <div className="mt-4 flex items-center justify-center gap-4 text-[11px] text-slate-400 font-medium">
            <span>• Sem cartão de crédito</span>
            <span>• Cancele quando quiser</span>
            <span>• Dados privados e criptografados</span>
          </div>
        </div>
      </section>

      {/* Seção 2: Grid de Funcionalidades */}
      <section id="funcionalidades" className="py-20 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h3 className="text-xs font-black tracking-widest text-primary-600 uppercase">Controle Total</h3>
            <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-slate-900 mt-2">
              Todas as ferramentas que sua Igreja precisa para prosperar
            </h2>
            <p className="text-sm text-slate-500 mt-3 font-medium">
              Esqueça os cadernos antigos e planilhas confusas. Tenha controle total na palma da sua mão com absoluto sigilo.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Funcionalidade 1 */}
            <div className="bg-slate-50 border border-slate-100 p-8 rounded-3xl hover:shadow-xl transition-all duration-300">
              <div className="p-4 bg-primary-100 text-primary-600 rounded-2xl w-fit mb-6">
                <BarChart3 size={24} />
              </div>
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                Gestão Financeira
              </h4>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed font-semibold">
                Controle o livro caixa de forma precisa: dízimos de membros, doações, despesas com eventos e manutenções, tudo catalogado com relatórios em PDF.
              </p>
            </div>

            {/* Funcionalidade 2 */}
            <div className="bg-slate-50 border border-slate-100 p-8 rounded-3xl hover:shadow-xl transition-all duration-300">
              <div className="p-4 bg-primary-100 text-primary-600 rounded-2xl w-fit mb-6">
                <Users size={24} />
              </div>
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                Cadastro de Membros
              </h4>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed font-semibold">
                Ficha completa de membros: data de batismo, cargo eclesiástico (Diácono, Presbítero, Pastor), telefone, endereço e histórico de contribuições individuais.
              </p>
            </div>

            {/* Funcionalidade 3 */}
            <div className="bg-slate-50 border border-slate-100 p-8 rounded-3xl hover:shadow-xl transition-all duration-300">
              <div className="p-4 bg-primary-100 text-primary-600 rounded-2xl w-fit mb-6">
                <Calendar size={24} />
              </div>
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                Eventos e Obrigações
              </h4>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed font-semibold">
                Organize cultos, encontros de casais, retiros e congressos anuais. Defina metas financeiras de arrecadação e monte listas de materiais necessários sob controle da diretoria.
              </p>
            </div>

            {/* Funcionalidade 4 */}
            <div className="bg-slate-50 border border-slate-100 p-8 rounded-3xl hover:shadow-xl transition-all duration-300">
              <div className="p-4 bg-primary-100 text-primary-600 rounded-2xl w-fit mb-6">
                <Brain size={24} />
              </div>
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                IA de Comprovantes
              </h4>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed font-semibold">
                Tire foto de recibos, comprovantes bancários ou extratos de PIX. Nossa inteligência artificial lê e extrai na hora os campos para criação automática de lançamentos financeiros.
              </p>
            </div>

            {/* Funcionalidade 5 */}
            <div className="bg-slate-50 border border-slate-100 p-8 rounded-3xl hover:shadow-xl transition-all duration-300">
              <div className="p-4 bg-primary-100 text-primary-600 rounded-2xl w-fit mb-6">
                <Shield size={24} />
              </div>
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                Privacidade Absoluta
              </h4>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed font-semibold">
                Cada igreja possui um container de dados perfeitamente selado via ACL do Firebase. Pastores e diretores de outras igrejas não conseguem visualizar nenhuma informação do seu templo.
              </p>
            </div>

            {/* Funcionalidade 06 */}
            <div className="bg-slate-50 border border-slate-100 p-8 rounded-3xl hover:shadow-xl transition-all duration-300">
              <div className="p-4 bg-primary-100 text-primary-600 rounded-2xl w-fit mb-6">
                <Smartphone size={24} />
              </div>
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                Instale no Celular (PWA)
              </h4>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed font-semibold">
                Instale o Portal como um aplicativo direto na tela principal do seu celular Android ou iOS. Acesse rapidamente com segurança biométrica e sem ocupar espaço físico de memória.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Como Funciona Section */}
      <section id="como-funciona" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h3 className="text-xs font-black tracking-widest text-primary-600 uppercase">Jornada Simples</h3>
            <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-slate-900 mt-2">
              Sua igreja estruturada em 3 passos fáceis
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {/* Linha de conexão visual para desktop */}
            <div className="hidden md:block absolute top-1/2 left-[15%] right-[15%] h-0.5 bg-slate-200/60 -translate-y-1/2 -z-10" />

            {/* Passo 1 */}
            <div className="text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-[#0F172A] text-[#FFFDF7] font-serif font-black flex items-center justify-center text-lg mb-4 shadow-md ring-8 ring-slate-100">
                1
              </div>
              <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">Cadastre com Segurança</h4>
              <p className="text-xs text-slate-500 mt-3 max-w-xs leading-relaxed font-semibold">
                Crie sua conta em 1 minuto informando o nome da sua igreja. Sem necessidade de cadastrar cartões de crédito.
              </p>
            </div>

            {/* Passo 2 */}
            <div className="text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-[#0F172A] text-[#FFFDF7] font-serif font-black flex items-center justify-center text-lg mb-4 shadow-md ring-8 ring-slate-100">
                2
              </div>
              <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">Cadastre sua Comunidade</h4>
              <p className="text-xs text-slate-500 mt-3 max-w-xs leading-relaxed font-semibold">
                Adicione os membros da sua igreja e lance os primeiros dízimos ou ofertas arrecadados no Livro Caixa digital.
              </p>
            </div>

            {/* Passo 3 */}
            <div className="text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-primary-600 text-white font-serif font-black flex items-center justify-center text-lg mb-4 shadow-md ring-8 ring-primary-100">
                3
              </div>
              <h4 className="text-xs font-black uppercase text-primary-600 tracking-wider">Aproveite os Benefícios</h4>
              <p className="text-xs text-slate-500 mt-3 max-w-xs leading-relaxed font-semibold">
                Acompanhe o dízimo da igreja, gere balancetes em PDF profissionais, configure obrigações espirituais e controle os materiais.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Planos Section */}
      <section id="planos" className="py-20 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h3 className="text-xs font-black tracking-widest text-primary-600 uppercase">Valores Acessíveis</h3>
            <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-slate-900 mt-2">
              Planos que cabem na realidade de cada Igreja
            </h2>
            <p className="text-sm text-slate-500 mt-3 font-medium">
              Faça a adesão sem taxas de setup. Você só paga se gostar ao fim dos 7 dias experimentais.
            </p>
          </div>

          <PlanosCards onSelectPlano={handleSelectPlano} />
        </div>
      </section>

      {/* Depoimentos Section */}
      <section id="depoimentos" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h3 className="text-xs font-black tracking-widest text-primary-600 uppercase">Relatos Reais</h3>
            <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-slate-900 mt-2">
              O que dizem os Líderes parceiros
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Depoimento 1 - Padre */}
            <div className="bg-slate-50 border border-slate-100 p-8 rounded-3xl shadow-sm relative">
              <span className="text-4xl text-[#FEF3C7] font-serif absolute top-4 left-6 pointer-events-none">“</span>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold relative z-10 italic mt-4">
                "A gestão das pastorais e do dízimo paroquial ficou incomparavelmente mais simples e transparente. Conseguimos emitir os relatórios para o Conselho Econômico Paroquial com agilidade e total clareza."
              </p>
              <hr className="my-6 border-slate-100" />
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 font-serif font-black text-sm flex items-center justify-center">
                  A
                </div>
                <div>
                  <h5 className="text-xs font-black text-slate-900 leading-none">Padre Antônio Silva</h5>
                  <span className="text-[10px] text-slate-400 mt-1 block">Pároco - Paróquia Nossa Senhora Aparecida</span>
                </div>
              </div>
            </div>

            {/* Depoimento 2 - Padre */}
            <div className="bg-slate-50 border border-slate-100 p-8 rounded-3xl shadow-sm relative">
              <span className="text-4xl text-[#FEF3C7] font-serif absolute top-4 left-6 pointer-events-none">“</span>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold relative z-10 italic mt-4">
                "O controle das quermesses e festas patronais no módulo de eventos revolucionou nossa comunidade. Acompanhamos as doações de insumos e as rendas das barracas em tempo real com facilidade."
              </p>
              <hr className="my-6 border-slate-100" />
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 font-serif font-black text-sm flex items-center justify-center">
                  M
                </div>
                <div>
                  <h5 className="text-xs font-black text-slate-900 leading-none">Padre Marcelo Ramos</h5>
                  <span className="text-[10px] text-slate-400 mt-1 block">Pároco - Paróquia São José</span>
                </div>
              </div>
            </div>

            {/* Depoimento 3 - Padre */}
            <div className="bg-slate-50 border border-slate-100 p-8 rounded-3xl shadow-sm relative">
              <span className="text-4xl text-[#FEF3C7] font-serif absolute top-4 left-6 pointer-events-none">“</span>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold relative z-10 italic mt-4">
                "Com as fichas organizadas de dizimistas e a emissão de comprovantes e relatórios, nossa secretaria paroquial ganhou eficiência. É uma excelente solução para a Igreja Católica."
              </p>
              <hr className="my-6 border-slate-100" />
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 font-serif font-black text-sm flex items-center justify-center">
                  F
                </div>
                <div>
                  <h5 className="text-xs font-black text-slate-900 leading-none">Padre Francisco Lima</h5>
                  <span className="text-[10px] text-slate-400 mt-1 block">Pároco - Paróquia Santo Antônio</span>
                </div>
              </div>
            </div>

            {/* Depoimento 4 */}
            <div className="bg-slate-50 border border-slate-100 p-8 rounded-3xl shadow-sm relative">
              <span className="text-4xl text-[#FEF3C7] font-serif absolute top-4 left-6 pointer-events-none">“</span>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold relative z-10 italic mt-4">
                "O Portal organizou integralmente a saúde financeira de nossa igreja. Antes anotávamos as doações e dízimos em cadernos velhos que se perdiam facilmente. Hoje prestamos contas à liderança e aos membros com relatórios impressos profissionais."
              </p>
              <hr className="my-6 border-slate-100" />
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 font-serif font-black text-sm flex items-center justify-center">
                  M
                </div>
                <div>
                  <h5 className="text-xs font-black text-slate-900 leading-none">Pastora Maria</h5>
                  <span className="text-[10px] text-slate-400 mt-1 block">Pastora - Igreja da Graça</span>
                </div>
              </div>
            </div>

            {/* Depoimento 5 */}
            <div className="bg-slate-50 border border-slate-100 p-8 rounded-3xl shadow-sm relative">
              <span className="text-4xl text-[#FEF3C7] font-serif absolute top-4 left-6 pointer-events-none">“</span>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold relative z-10 italic mt-4">
                "A funcionalidade de leitura inteligente de comprovantes por IA nos poupa horas de trabalho. Meus diretores financeiros apenas fotografam os extratos recebidos no grupo da igreja e a inteligência do sistema cadastra os lançamentos sozinhos."
              </p>
              <hr className="my-6 border-slate-100" />
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 font-serif font-black text-sm flex items-center justify-center">
                  J
                </div>
                <div>
                  <h5 className="text-xs font-black text-slate-900 leading-none">Pastor José</h5>
                  <span className="text-[10px] text-slate-400 mt-1 block">Pastor - Igreja Monte Sinai</span>
                </div>
              </div>
            </div>

            {/* Depoimento 6 */}
            <div className="bg-slate-50 border border-slate-100 p-8 rounded-3xl shadow-sm relative">
              <span className="text-4xl text-[#FEF3C7] font-serif absolute top-4 left-6 pointer-events-none">“</span>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold relative z-10 italic mt-4">
                "Finalmente criaram uma ferramenta desenvolvida de verdade para a realidade social e ministerial de uma igreja. Consigo gerenciar os eventos anuais dos membros sabendo exatamente quem já contribuiu com os dízimos e ofertas."
              </p>
              <hr className="my-6 border-slate-100" />
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 font-serif font-black text-sm flex items-center justify-center">
                  C
                </div>
                <div>
                  <h5 className="text-xs font-black text-slate-900 leading-none">Pastor Carlos</h5>
                  <span className="text-[10px] text-slate-400 mt-1 block">Pastor - Igreja Batista Renovada</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-slate-50 border-t border-slate-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h3 className="text-xs font-black tracking-widest text-primary-600 uppercase">Dúvidas Frequentes</h3>
            <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-slate-900 mt-2">
              Perguntas Frequentes
            </h2>
            <p className="text-sm text-slate-500 mt-3 font-medium">
              Selecione as perguntas abaixo para sanar suas dúvidas sobre o Portal das Igrejas.
            </p>
          </div>

          <div className="space-y-4">
            {faqItems.map((item, idx) => {
              const isOpen = faqOpenIdx === idx;
              return (
                <div 
                  key={idx} 
                  id={`faq-item-${idx}`}
                  className="bg-white rounded-2xl border border-slate-200/60 overflow-hidden shadow-sm"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full px-6 py-5 text-left flex justify-between items-center hover:bg-slate-55/40 transition-colors focus:outline-none"
                  >
                    <span className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wide">
                      {item.q}
                    </span>
                    <span className="text-primary-600">
                      {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-xs text-slate-500 leading-relaxed font-semibold border-t border-slate-50">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-24 bg-[#0F172A] text-white overflow-hidden relative">
        <div className="absolute right-0 bottom-0 opacity-15 pointer-events-none transform translate-y-1/3 translate-x-1/3">
          <div className="w-[500px] h-[500px] rounded-full border-[30px] border-primary-600" />
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-8">
          <h2 className="text-3xl sm:text-5xl font-serif font-black leading-tight">
            Pronto para levar organização profissional à sua igreja?
          </h2>
          <p className="text-slate-400 text-sm sm:text-lg max-w-2xl mx-auto">
            Abandone os riscos de perda de dados e gerencie dízimos, eventos religiosos e relatórios financeiros com a melhor inteligência de mercado.
          </p>
          <div className="pt-4">
            <button
              onClick={() => navigate('/cadastro')}
              className="bg-accent-500 hover:bg-accent-600 text-white font-bold px-12 py-5 rounded-2xl text-xs tracking-widest uppercase transition-all duration-200 shadow-md"
            >
              Criar Minha Conta Gratuita
            </button>
          </div>
          <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">
            7 dias livres de cobrança • Cancele em um clique
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400 py-16 pb-24 border-t border-slate-900 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <Logo variant="inverted" className="h-16 sm:h-20 w-auto object-contain drop-shadow" />
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-slate-400 font-bold">
            <a href="#funcionalidades" className="hover:text-primary-600 transition-colors">Funcionalidades</a>
            <a href="#planos" className="hover:text-primary-600 transition-colors">Planos</a>
            <a href="https://wa.me/5514981570008?text=Olá!%20Gostaria%20de%20tirar%20uma%20dúvida%20sobre%20o%20ICM%20Connect." target="_blank" rel="noreferrer" className="hover:text-emerald-500 transition-colors">Contato</a>
            <span className="text-slate-700">|</span>
            <span className="text-[10px] leading-relaxed text-slate-600">WhatsApp Suporte: (14) 98157-0008</span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-8 border-t border-slate-900/60 text-center text-[10px] text-slate-700 font-medium">
          <p>© 2026 ICM Connect. Tecnologia e Gestão Ministerial com Excelência. Amém!</p>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href="https://wa.me/5514981570008?text=Olá!%20Gostaria%20de%20saber%20mais%20sobre%20o%20ICM%20Connect."
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-50 bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-full shadow-2xl transition-all hover:scale-110 flex items-center justify-center ring-4 ring-emerald-500/30"
        title="Fale conosco no WhatsApp"
      >
        <MessageSquare size={24} />
      </a>
    </div>
  );
}
