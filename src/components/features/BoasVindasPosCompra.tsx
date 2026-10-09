import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, X, ShieldCheck, Mail, CreditCard } from 'lucide-react';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db, auth } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';

export default function BoasVindasPosCompra() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [showResumo, setShowResumo] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const success = searchParams.get('success');
  const emailParam = searchParams.get('email');

  useEffect(() => {
    async function checkUserStatus() {
      if (success === 'true') {
        try {
          if (user || auth.currentUser) {
            const uid = user?.uid || auth.currentUser?.uid;
            if (uid) {
              const userRef = doc(db, 'users', uid);
              const userSnap = await getDoc(userRef);
              if (userSnap.exists()) {
                setUserData(userSnap.data());
                setIsOpen(true);
                return;
              }
            }
          }
          if (emailParam) {
            const q = query(collection(db, 'users'), where('email', '==', emailParam.toLowerCase()));
            const snap = await getDocs(q);
            if (!snap.empty) {
              setUserData(snap.docs[0].data());
              setIsOpen(true);
              return;
            }
          }
          // Fallback caso não tenha documento ainda ou acabou de voltar do checkout
          setUserData({
            nome: auth.currentUser?.displayName || auth.currentUser?.email?.split('@')[0] || 'Membro',
            email: auth.currentUser?.email || emailParam || '',
            planId: 'Ativo',
            needsPasswordSetup: !auth.currentUser,
          });
          setIsOpen(true);
        } catch (err) {
          console.error('Erro ao buscar status pós-compra:', err);
          setUserData({
            nome: auth.currentUser?.displayName || 'Membro',
            email: auth.currentUser?.email || emailParam || '',
            planId: 'Ativo',
            needsPasswordSetup: false,
          });
          setIsOpen(true);
        }
      }
    }
    checkUserStatus();
  }, [success, user, emailParam]);

  const handleClose = () => {
    setIsOpen(false);
    setShowResumo(false);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('success');
    setSearchParams(nextParams);
  };

  if (!isOpen || !userData) return null;

  const isNovo = userData.needsPasswordSetup === true;
  const planoFormatado =
    userData.planId === 'price_1UNxo3BejuJh61udAwPl81gB'
      ? 'Essencial'
      : userData.planId === 'price_1UNxqPBejuJh61udL41oFvVb'
      ? 'Avançado'
      : userData.planId === 'price_1UNxr9BejuJh61ud81kGf812'
      ? 'Igreja Completa'
      : userData.plano || 'ICM Connect';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white border-2 border-[#C59B4B] rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-8 relative text-center animate-in fade-in zoom-in duration-200">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
          aria-label="Fechar"
        >
          <X size={22} />
        </button>

        {/* Ícone grande de check dourado no topo */}
        <div className="mx-auto w-20 h-20 rounded-full bg-amber-50 border border-[#C59B4B]/40 flex items-center justify-center text-[#C59B4B] mb-5 shadow-inner">
          <CheckCircle2 size={46} strokeWidth={2.2} />
        </div>

        {!showResumo ? (
          isNovo ? (
            <>
              <h2 className="text-2xl font-black text-slate-900 mb-2">
                🎉 Bem-vindo ao ICM Connect!
              </h2>
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                Sua compra foi aprovada. Agora só falta criar sua senha de acesso.
              </p>

              <div className="flex flex-col gap-3">
                <button
                  onClick={() =>
                    navigate(
                      `/recuperar-senha?email=${encodeURIComponent(
                        userData.email || ''
                      )}&novo=true`
                    )
                  }
                  className="w-full py-3.5 bg-[#C59B4B] hover:bg-[#b0883e] text-white font-bold rounded-xl shadow-md transition-all active:scale-95"
                >
                  Criar Minha Senha
                </button>
                <button
                  onClick={() => setShowResumo(true)}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-all"
                >
                  Ver Meus Dados
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-black text-slate-900 mb-2">
                ✅ Bem-vindo de volta, {userData.nome || 'Membro'}!
              </h2>
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                Sua assinatura do plano <strong className="text-[#C59B4B]">{planoFormatado}</strong> está ativa. Obrigado pela confiança!
              </p>

              <div className="flex flex-col gap-3">
                <button
                  onClick={handleClose}
                  className="w-full py-3.5 bg-[#C59B4B] hover:bg-[#b0883e] text-white font-bold rounded-xl shadow-md transition-all active:scale-95"
                >
                  Acessar o Dashboard
                </button>
                <button
                  onClick={() => {
                    handleClose();
                    navigate('/planos');
                  }}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-all"
                >
                  Ver Plano
                </button>
              </div>
            </>
          )
        ) : (
          <div className="text-left space-y-4">
            <h3 className="text-lg font-bold text-slate-900 text-center">
              Resumo da Sua Assinatura
            </h3>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Mail size={14} className="text-[#C59B4B]" /> E-mail:
                </span>
                <span className="font-bold text-slate-800">{userData.email || '—'}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <CreditCard size={14} className="text-[#C59B4B]" /> Plano:
                </span>
                <span className="font-bold text-[#C59B4B] uppercase">{planoFormatado}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-emerald-600" /> Status:
                </span>
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-md uppercase text-[10px]">
                  Ativo
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              {isNovo && (
                <button
                  onClick={() =>
                    navigate(
                      `/recuperar-senha?email=${encodeURIComponent(
                        userData.email || ''
                      )}&novo=true`
                    )
                  }
                  className="w-full py-3 bg-[#C59B4B] hover:bg-[#b0883e] text-white font-bold rounded-xl shadow-md transition-all"
                >
                  Criar Minha Senha Agora
                </button>
              )}
              <button
                onClick={() => setShowResumo(false)}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-all text-xs"
              >
                Voltar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
