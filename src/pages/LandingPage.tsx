import { Button } from "@/components/ui/Button";
import { motion } from "motion/react";
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import PlanosCards from '../components/features/PlanosCards';
import { Logo } from '../components/ui/Logo';
import { 
  Shield, MessageSquare, Menu, X, CheckCircle, 
  ChevronDown, ChevronUp, BarChart3, Users, Calendar, Brain, 
  ArrowRight, Building, FileText
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [faqOpenIdx, setFaqOpenIdx] = useState<number | null>(null);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : 'unset';
  }, [mobileMenuOpen]);

  const toggleFaq = (idx: number) => {
    setFaqOpenIdx(faqOpenIdx === idx ? null : idx);
  };

  const handleSelectPlano = (planoId: string) => navigate(`/cadastro?plano=${planoId}`);
  const handleAgendarDemo = () => window.open('https://wa.me/5514981570008?text=Olá!%20Gostaria%20de%20agendar%20uma%20demonstração%20completa%20do%20ICM%20Connect.', '_blank');

  const faqItems = [
    { q: 'Como o ICM Connect protege os dados da minha igreja?', a: 'Utilizamos criptografia AES-256 de padrão militar, servidores em nuvem com backup diário automático e isolamento estrito de dados por igreja (multitenancy com ACL no Firestore).' },
    { q: 'Consigo migrar dados de planilhas ou sistemas antigos?', a: 'Sim! Nossa equipe auxilia na importação de cadastros de membros, históricos financeiros e dados de planilhas Excel ou CSV com total segurança e rapidez.' },
    { q: 'Como funciona o suporte para Federações e Dioceses?', a: 'Oferecemos suporte VIP dedicado, gerente de conta exclusivo e treinamento ao vivo para todos os administradores e secretários das filiais e paróquias.' },
    { q: 'Posso ter múltiplas filiais com um único login master?', a: 'Com o plano Federação, o pastor sênior ou bispo possui um painel unificado para alternar instantaneamente entre todas as igrejas e templos subordinados.' },
    { q: 'A IA de leitura de comprovantes funciona no celular?', a: 'Sim! Ao fotografar um recibo ou extrato de dízimo direto pelo celular, nossa inteligência artificial do Google extrai os valores e preenche os lançamentos automaticamente.' },
    { q: 'O aplicativo funciona offline no celular?', a: 'Sim, como um PWA moderno, o ICM Connect permite acesso rápido a dados essenciais mesmo em locais com sinal instável de internet.' },
  ];

  // ANIMAÇÕES AVANÇADAS (ESTILO APPLE)
  const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
  };

  // Efeito 3D de inclinação para os cards
  const cardHover3D = {
    rest: { scale: 1, y: 0, rotateX: 0, rotateY: 0, boxShadow: "0px 4px 6px rgba(0,0,0,0.05)" },
    hover: { 
      scale: 1.03, 
      y: -8, 
      rotateX: 2, 
      rotateY: 2,
      boxShadow: "0px 20px 30px rgba(0,0,0,0.1)",
      transition: { type: "spring", stiffness: 300, damping: 20 }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-[#C59B4B]/20 scroll-smooth">
      
      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="flex items-center justify-between w-full max-w-7xl mx-auto px-6 h-20 flex-nowrap">
          <img src="https://res.cloudinary.com/omdvcma9/image/upload/v1791392161/Sidebar__Menu__Rodap%C3%A9_transparente.png" alt="ICM Connect" className="w-64 sm:w-72 lg:w-80 h-auto object-contain" />

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-700">
            <a href="#funcionalidades" className="hover:text-[#1E3A8A] transition-colors whitespace-nowrap">Funcionalidades</a>
            <a href="#como-funciona" className="hover:text-[#1E3A8A] transition-colors whitespace-nowrap">Como Funciona</a>
            <a href="#planos" className="hover:text-[#1E3A8A] transition-colors whitespace-nowrap">Planos</a>
            <Link to="/login" className="text-slate-500 hover:text-slate-700 transition-colors whitespace-nowrap">Já Tenho Acesso</Link>
          </nav>

          <div className="hidden lg:flex items-center">
            <Button onClick={handleAgendarDemo} className="px-6 py-2.5 bg-[#C59B4B] hover:bg-[#B08A3E] text-white rounded-lg font-bold text-sm whitespace-nowrap shadow-md">
              Agendar Demonstração
            </Button>
          </div>

          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden text-slate-600 focus:outline-none p-2">
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* MOBILE MENU */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-[60] bg-white px-4 py-8 flex flex-col items-center justify-center space-y-6">
            <button onClick={() => setMobileMenuOpen(false)} className="absolute top-6 right-6 p-2 text-slate-600"><X size={32} /></button>
            <Logo variant="horizontal" className="h-12 w-auto mb-8" />
            <a href="#diferenciais" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold text-slate-700">Diferenciais</a>
            <a href="#funcionalidades" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold text-slate-700">Funcionalidades</a>
            <a href="#como-funciona" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold text-slate-700">Como Funciona</a>
            <a href="#planos" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold text-slate-700">Planos</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold text-slate-700">FAQ</a>
            <div className="flex flex-col gap-3 w-full max-w-xs mt-6">
              <Link to="/login" className="text-center text-sm font-bold tracking-wider uppercase text-slate-600 py-3 block">Já tenho acesso</Link>
              <Button onClick={() => { setMobileMenuOpen(false); handleAgendarDemo(); }} className="w-full bg-[#C59B4B] hover:bg-[#B48A3A] text-white font-bold text-sm py-4 rounded-xl shadow-md">Agendar Demonstração</Button>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden py-24 sm:py-32 bg-gradient-to-b from-white via-slate-50 to-slate-100">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[#C59B4B]/5 rounded-full blur-3xl pointer-events-none -z-10" />
        
        <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.span variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black tracking-widest uppercase bg-amber-50 text-[#C59B4B] border border-[#C59B4B]/30 mb-8 shadow-sm">
            ⭐ Escolhido por líderes que não abrem mão de excelência
          </motion.span>

          <motion.h1 variants={fadeUp} className="text-3xl sm:text-5xl lg:text-7xl font-serif font-black text-slate-900 tracking-tight max-w-5xl mx-auto leading-tight">
            A plataforma que Pastores e Padres escolhem para administrar com <span className="text-[#1E3A8A] underline decoration-[#C59B4B] decoration-wavy decoration-1">excelência</span>
          </motion.h1>

          <motion.p variants={fadeUp} className="text-slate-600 text-base sm:text-xl mt-6 max-w-3xl mx-auto leading-relaxed">
            Gestão eclesiástica de alto padrão para líderes que exigem o melhor. Organize membros, dízimos, eventos e relatórios com a tecnologia mais avançada do país.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button onClick={handleAgendarDemo} className="w-full sm:w-auto bg-[#C59B4B] hover:bg-[#B48A3A] text-white font-black px-10 py-5 rounded-2xl shadow-xl shadow-[#C59B4B]/20 text-xs tracking-widest uppercase flex items-center justify-center gap-2">
              Agendar Demonstração <ArrowRight size={16} />
            </Button>
            <Button onClick={() => navigate('/cadastro')} variant="secondary" className="w-full sm:w-auto bg-white border border-slate-200 hover:border-[#1E3A8A] text-slate-800 font-bold px-8 py-5 rounded-2xl text-xs tracking-widest uppercase flex items-center justify-center gap-2 shadow-sm">
              Começar Teste Grátis de 7 Dias
            </Button>
          </motion.div>
        </motion.div>
      </section>

      {/* DIFERENCIAIS */}
      <section id="diferenciais" className="py-24 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp} className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-black tracking-widest text-[#C59B4B] uppercase bg-amber-50 px-3 py-1 rounded-full border border-amber-200">Diferenciais Exclusivos</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-slate-900 mt-3">O sistema mais completo para gestão eclesiástica do Brasil</h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* CARD 1 */}
            <motion.div variants={fadeUp} initial="rest" whileHover="hover" animate="rest" custom={cardHover3D} className="bg-white border border-slate-200 p-8 rounded-3xl flex flex-col justify-between cursor-pointer" whileHover={cardHover3D.hover}>
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#1E3A8A] flex items-center justify-center mb-6 shadow-sm"><Brain size={28} /></div>
                <h3 className="text-base font-bold text-slate-900 uppercase tracking-wide">IA que lê comprovantes</h3>
                <p className="text-xs text-slate-600 mt-3 leading-relaxed font-medium">Tire foto de recibos e extratos. Nossa IA cadastra automaticamente os lançamentos no Livro Caixa.</p>
              </div>
            </motion.div>
            {/* CARD 2 */}
            <motion.div variants={fadeUp} initial="rest" whileHover="hover" animate="rest" custom={cardHover3D} className="bg-white border border-slate-200 p-8 rounded-3xl flex flex-col justify-between cursor-pointer" whileHover={cardHover3D.hover}>
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#1E3A8A] flex items-center justify-center mb-6 shadow-sm"><Shield size={28} /></div>
                <h3 className="text-base font-bold text-slate-900 uppercase tracking-wide">Segurança de banco</h3>
                <p className="text-xs text-slate-600 mt-3 leading-relaxed font-medium">Criptografia AES-256, backup diário em nuvem e conformidade total com a LGPD.</p>
              </div>
            </motion.div>
            {/* CARD 3 */}
            <motion.div variants={fadeUp} initial="rest" whileHover="hover" animate="rest" custom={cardHover3D} className="bg-white border border-slate-200 p-8 rounded-3xl flex flex-col justify-between cursor-pointer" whileHover={cardHover3D.hover}>
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#1E3A8A] flex items-center justify-center mb-6 shadow-sm"><Building size={28} /></div>
                <h3 className="text-base font-bold text-slate-900 uppercase tracking-wide">Multi-igrejas nativo</h3>
                <p className="text-xs text-slate-600 mt-3 leading-relaxed font-medium">Federações e Dioceses gerenciam todas as filiais com um único login master.</p>
              </div>
            </motion.div>
            {/* CARD 4 */}
            <motion.div variants={fadeUp} initial="rest" whileHover="hover" animate="rest" custom={cardHover3D} className="bg-white border border-slate-200 p-8 rounded-3xl flex flex-col justify-between cursor-pointer" whileHover={cardHover3D.hover}>
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#1E3A8A] flex items-center justify-center mb-6 shadow-sm"><FileText size={28} /></div>
                <h3 className="text-base font-bold text-slate-900 uppercase tracking-wide">Relatórios com sua identidade</h3>
                <p className="text-xs text-slate-600 mt-3 leading-relaxed font-medium">PDFs profissionais com a logo e o nome da sua igreja em cada página.</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FUNCIONALIDADES */}
      <section id="funcionalidades" className="py-24 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-black tracking-widest text-[#1E3A8A] uppercase">Controle Total</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-slate-900 mt-2">Todas as ferramentas que sua Igreja precisa para prosperar</h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* CARD FINANCEIRO */}
            <motion.div variants={fadeUp} initial="rest" whileHover="hover" animate="rest" custom={cardHover3D} className="bg-white border border-slate-200 p-8 rounded-3xl cursor-pointer" whileHover={cardHover3D.hover}>
              <div className="p-4 bg-[#EFF6FF] text-[#1E3A8A] rounded-2xl w-fit mb-6"><BarChart3 size={24} /></div>
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Gestão Financeira</h4>
              <p className="text-xs text-slate-600 mt-3 leading-relaxed font-medium">Controle o livro caixa de forma precisa: dízimos de membros, doações, despesas com eventos e manutenções, tudo catalogado com relatórios em PDF.</p>
            </motion.div>

            {/* CARD MEMBROS */}
            <motion.div variants={fadeUp} initial="rest" whileHover="hover" animate="rest" custom={cardHover3D} className="bg-white border border-slate-200 p-8 rounded-3xl cursor-pointer" whileHover={cardHover3D.hover}>
              <div className="p-4 bg-[#EFF6FF] text-[#1E3A8A] rounded-2xl w-fit mb-6"><Users size={24} /></div>
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Cadastro de Membros</h4>
              <p className="text-xs text-slate-600 mt-3 leading-relaxed font-medium">Ficha completa de membros: data de batismo, cargo eclesiástico, telefone, endereço e histórico de contribuições individuais.</p>
            </motion.div>

            {/* CARD EVENTOS */}
            <motion.div variants={fadeUp} initial="rest" whileHover="hover" animate="rest" custom={cardHover3D} className="bg-white border border-slate-200 p-8 rounded-3xl cursor-pointer" whileHover={cardHover3D.hover}>
              <div className="p-4 bg-[#EFF6FF] text-[#1E3A8A] rounded-2xl w-fit mb-6"><Calendar size={24} /></div>
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Eventos e Obrigações</h4>
              <p className="text-xs text-slate-600 mt-3 leading-relaxed font-medium">Organize cultos, missas, retiros e congressos anuais. Defina metas financeiras e monte listas de materiais necessários.</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section id="como-funciona" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-black tracking-widest text-[#C59B4B] uppercase">Jornada Simples</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-slate-900 mt-2">Sua igreja estruturada em 3 passos fáceis</h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            <div className="hidden md:block absolute top-1/2 left-[15%] right-[15%] h-0.5 bg-slate-200 -translate-y-1/2 -z-10" />
            
            <motion.div variants={fadeUp} className="text-center flex flex-col items-center">
              <motion.div whileHover={{ scale: 1.1, rotate: 5 }} className="w-14 h-14 rounded-full bg-[#1E3A8A] text-white font-serif font-black flex items-center justify-center text-lg mb-4 shadow-md ring-8 ring-slate-100">1</motion.div>
              <h4 className="text-xs font-black uppercase text-slate-900 tracking-wider">Cadastre com Segurança</h4>
              <p className="text-xs text-slate-600 mt-3 max-w-xs leading-relaxed font-medium">Crie sua conta em 1 minuto informando o nome da sua igreja. Sem necessidade de cadastrar cartões de crédito.</p>
            </motion.div>
            <motion.div variants={fadeUp} className="text-center flex flex-col items-center">
              <motion.div whileHover={{ scale: 1.1, rotate: 5 }} className="w-14 h-14 rounded-full bg-[#1E3A8A] text-white font-serif font-black flex items-center justify-center text-lg mb-4 shadow-md ring-8 ring-slate-100">2</motion.div>
              <h4 className="text-xs font-black uppercase text-slate-900 tracking-wider">Cadastre sua Comunidade</h4>
              <p className="text-xs text-slate-600 mt-3 max-w-xs leading-relaxed font-medium">Adicione os membros da sua igreja e lance os primeiros dízimos ou ofertas arrecadados no Livro Caixa digital.</p>
            </motion.div>
            <motion.div variants={fadeUp} className="text-center flex flex-col items-center">
              <motion.div whileHover={{ scale: 1.1, rotate: 5 }} className="w-14 h-14 rounded-full bg-[#C59B4B] text-white font-serif font-black flex items-center justify-center text-lg mb-4 shadow-md ring-8 ring-amber-50">3</motion.div>
              <h4 className="text-xs font-black uppercase text-[#C59B4B] tracking-wider">Aproveite os Benefícios</h4>
              <p className="text-xs text-slate-600 mt-3 max-w-xs leading-relaxed font-medium">Acompanhe o dízimo da igreja, gere balancetes em PDF profissionais, configure obrigações espirituais e controle os materiais.</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* PLANOS */}
      <section id="planos" className="py-24 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-black tracking-widest text-[#C59B4B] uppercase bg-amber-50 px-3 py-1 rounded-full border border-amber-200">Investimento por nível de estrutura</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-slate-900 mt-3">Planos para Igrejas que levam gestão a sério</h2>
            <p className="text-sm text-slate-600 mt-3 font-medium">Ativação em minutos. Sem contratos longos. Cancele quando quiser.</p>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <PlanosCards onSelectPlano={handleSelectPlano} />
          </motion.div>
        </div>
      </section>

      {/* BLOCO DE SEGURANÇA - CORRIGIDO PARA AZUL ESCURO (SLATE-900) */}
      <section className="py-20 bg-slate-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <span className="text-xs font-black tracking-widest text-[#C59B4B] uppercase bg-amber-500/20 px-3 py-1 rounded-full border border-[#C59B4B]/35">Blindagem de Dados</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight mt-3 mb-12">Seus dados protegidos como um cofre digital</h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-left">
            <motion.div variants={fadeUp} className="bg-slate-800 border border-slate-700 p-6 rounded-2xl hover:bg-slate-800/80 transition-colors">
              <span className="text-2xl mb-3 block">🔒</span>
              <h4 className="font-bold text-sm uppercase text-[#C59B4B]">Criptografia AES-256</h4>
              <p className="text-xs text-slate-300 mt-1 font-medium">Padrão militar de proteção para todas as informações confidenciais.</p>
            </motion.div>
            <motion.div variants={fadeUp} className="bg-slate-800 border border-slate-700 p-6 rounded-2xl hover:bg-slate-800/80 transition-colors">
              <span className="text-2xl mb-3 block">🇧🇷</span>
              <h4 className="font-bold text-sm uppercase text-[#C59B4B]">Servidores no Brasil</h4>
              <p className="text-xs text-slate-300 mt-1 font-medium">Dados armazenados em infraestrutura nacional segura e de alta disponibilidade.</p>
            </motion.div>
            <motion.div variants={fadeUp} className="bg-slate-800 border border-slate-700 p-6 rounded-2xl hover:bg-slate-800/80 transition-colors">
              <span className="text-2xl mb-3 block">✓</span>
              <h4 className="font-bold text-sm uppercase text-[#C59B4B]">Conformidade LGPD</h4>
              <p className="text-xs text-slate-300 mt-1 font-medium">Sua igreja em total conformidade com as leis de privacidade de dados.</p>
            </motion.div>
            <motion.div variants={fadeUp} className="bg-slate-800 border border-slate-700 p-6 rounded-2xl hover:bg-slate-800/80 transition-colors">
              <span className="text-2xl mb-3 block">💾</span>
              <h4 className="font-bold text-sm uppercase text-[#C59B4B]">Backup diário</h4>
              <p className="text-xs text-slate-300 mt-1 font-medium">Cópias de segurança automáticas em nuvem para garantir que nada se perca.</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 bg-slate-50 border-t border-slate-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-16">
            <span className="text-xs font-black tracking-widest text-[#C59B4B] uppercase">Esclarecimentos</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-slate-900 mt-2">Perguntas Frequentes</h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="space-y-4">
            {faqItems.map((item, idx) => {
              const isOpen = faqOpenIdx === idx;
              return (
                <motion.div variants={fadeUp} key={idx} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  <button onClick={() => toggleFaq(idx)} className="w-full px-6 py-5 text-left flex justify-between items-center hover:bg-slate-50 transition-colors focus:outline-none">
                    <span className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wide">{item.q}</span>
                    <span className="text-[#C59B4B]">{isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</span>
                  </button>
                  {isOpen && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="px-6 pb-5 pt-1 text-xs text-slate-600 leading-relaxed font-semibold border-t border-slate-100">
                      {item.a}
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* CTA FINAL - CORRIGIDO PARA SLATE-900 */}
      <section className="py-24 bg-slate-900 text-white overflow-hidden relative">
        <div className="absolute right-0 bottom-0 opacity-15 pointer-events-none transform translate-y-1/3 translate-x-1/3">
          <div className="w-[500px] h-[500px] rounded-full border-[30px] border-[#C59B4B]" />
        </div>

        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-8">
          <h2 className="text-3xl sm:text-5xl font-serif font-black leading-tight">Sua igreja merece uma gestão à altura da sua missão</h2>
          <p className="text-slate-300 text-sm sm:text-lg max-w-2xl mx-auto font-medium">Junte-se aos líderes que transformaram a administração das suas comunidades com o ICM Connect.</p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button onClick={handleAgendarDemo} className="w-full sm:w-auto bg-[#C59B4B] hover:bg-[#B48A3A] text-white font-black px-10 py-5 rounded-2xl text-xs tracking-widest uppercase shadow-xl shadow-[#C59B4B]/20">
              Agendar Demonstração
            </Button>
            <Button onClick={() => navigate('/cadastro')} variant="secondary" className="w-full sm:w-auto bg-transparent hover:bg-white/10 text-white border border-white/30 font-bold px-8 py-5 rounded-2xl text-xs tracking-widest uppercase">
              Testar 7 Dias Grátis
            </Button>
          </div>
        </motion.div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400 py-16 pb-24 border-t border-slate-900 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-start gap-3">
            <Logo variant="inverted" className="h-16 sm:h-20 w-auto object-contain drop-shadow" />
            <p className="text-xs text-slate-400 font-medium max-w-sm">ICM Connect — Tecnologia para Gestão e Conexão Ministerial</p>
            <div className="flex items-center gap-2 text-[11px] text-[#C59B4B] bg-[#C59B4B]/10 px-3 py-1 rounded-md border border-[#C59B4B]/20 mt-1">
              <Shield size={14} className="text-[#C59B4B]" /> Em conformidade com a LGPD
            </div>
          </div>
          <div className="flex flex-col items-center md:items-end gap-3 text-center md:text-right">
            <div className="flex flex-wrap justify-center md:justify-end gap-6 text-slate-300 font-bold">
              <a href="#diferenciais" className="hover:text-[#C59B4B] transition-colors">Diferenciais</a>
              <a href="#funcionalidades" className="hover:text-[#C59B4B] transition-colors">Funcionalidades</a>
              <a href="#planos" className="hover:text-[#C59B4B] transition-colors">Planos</a>
              <a href="https://wa.me/5514981570008?text=Olá!%20Gostaria%20de%20tirar%20uma%20dúvida%20sobre%20o%20ICM%20Connect." target="_blank" rel="noreferrer" className="hover:text-emerald-400 transition-colors">Suporte WhatsApp</a>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">© 2026 ICM Connect. Todos os direitos reservados. CNPJ 45.892.123/0001-88</p>
          </div>
        </div>
      </footer>

      <a href="https://wa.me/5514981570008?text=Olá!%20Gostaria%20de%20saber%20mais%20sobre%20o%20ICM%20Connect." target="_blank" rel="noreferrer" className="fixed bottom-6 right-6 z-50 bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-full shadow-2xl transition-all hover:scale-110 flex items-center justify-center ring-4 ring-emerald-500/30" title="Fale conosco no WhatsApp">
        <MessageSquare size={24} />
      </a>
    </div>
  );
}
