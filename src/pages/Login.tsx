import { motion } from "motion/react";
import { signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../config/firebase';
import { doc, setDoc, serverTimestamp, addDoc, collection } from 'firebase/firestore';
import { Info, Share2, Check, Mail, Lock, UserPlus, LogIn, ArrowLeft } from 'lucide-react';
import { Logo } from '../components/ui/Logo';
import { useState, useEffect } from 'react';
import React from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get('compra') === 'sucesso' && user) {
      navigate('/dashboard?success=true');
    }
  }, [searchParams, user, navigate]);

  const handleCopyLink = () => {
    const url = window.location.origin + window.location.pathname;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const saveUserToFirestore = async (user: any) => {
    const userDocRef = doc(db, 'users', user.uid);
    const updateData: any = {
      uid: user.uid,
      ultimo_login: serverTimestamp()
    };
    if (user.displayName) updateData.nome = user.displayName;
    if (user.email) updateData.email = user.email;
    if (user.photoURL) updateData.foto = user.photoURL;

    await setDoc(userDocRef, updateData, { merge: true });

    try {
      const now = new Date();
      await addDoc(collection(db, 'audit_logs'), {
        data: now.toISOString(),
        usuario_email: user.email || 'Desconhecido',
        acao: 'LOGIN',
        resumo: `Usuário acessou o sistema às ${now.toLocaleTimeString('pt-BR')}`
      });
    } catch (e) {
      console.error('Erro ao registrar log de login', e);
    }
  };

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, provider);
      await saveUserToFirestore(result.user);
    } catch (error: any) {
      console.error('Login failed', error);
      setError('Falha ao entrar com Google.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegistering) {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        await saveUserToFirestore(result.user);
      } else {
        const result = await signInWithEmailAndPassword(auth, email, password);
        await saveUserToFirestore(result.user);
      }
    } catch (error: any) {
      console.error('Auth error', error);
      if (error.code === 'auth/user-not-found') setError('E-mail não cadastrado. Clique em "Cadastre-se".');
      else if (error.code === 'auth/wrong-password') setError('Senha incorreta.');
      else if (error.code === 'auth/email-already-in-use') setError('Este e-mail já está cadastrado. Tente fazer login.');
      else if (error.code === 'auth/weak-password') setError('A senha deve ter pelo menos 6 caracteres.');
      else if (error.code === 'auth/invalid-email') setError('E-mail inválido.');
      else if (error.code === 'auth/operation-not-allowed') setError('O login por e-mail não está ativado no Firebase Console.');
      else setError('Erro: ' + (error.message || 'Tente novamente.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FCFBF8] p-4 font-sans">
      <Link 
        to="/" 
        className="absolute top-6 left-6 text-sm text-slate-500 hover:text-slate-800 flex items-center gap-2"
      >
        <ArrowLeft size={16} /> Voltar para Apresentação
      </Link>

      <div className="w-full max-w-sm flex flex-col items-center bg-white p-6 sm:p-8 rounded-[2rem] shadow-2xl shadow-orange-100/50 border border-orange-50/50 space-y-4">
        {/* Logo */}
        <div className="mb-2">
          <Logo variant="vertical" className="h-24 w-auto mx-auto object-contain drop-shadow-xl" />
        </div>

        {/* Google Login Button */}
        <div className="w-full text-center">
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full bg-white border-2 border-slate-200 hover:border-[#E87000] text-slate-700 font-bold py-3 px-6 rounded-2xl transition-all duration-200 flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-70"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
            Entrar com Google
          </button>
        </div>

        <div className="w-full flex items-center gap-4 my-2">
          <div className="h-px bg-slate-200 flex-1"></div>
          <span className="text-slate-400 text-[10px] font-medium uppercase tracking-widest">ou use e-mail</span>
          <div className="h-px bg-slate-200 flex-1"></div>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleEmailAuth} className="w-full space-y-4">
          {searchParams.get('compra') === 'sucesso' && !user && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-6 rounded-2xl mb-6 text-sm shadow-sm space-y-4">
              <p className="font-bold text-center">✅ Pagamento aprovado!</p>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => navigate(`/recuperar-senha?email=${email}&novo=true`)}
                  className="bg-[#C59B4B] hover:bg-[#b08a3d] text-white font-bold py-3 px-4 rounded-xl transition-all"
                >
                  ✅ Criar Minha Senha Agora
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-3 px-4 rounded-xl transition-all"
                >
                  Já tenho senha - Fazer Login
                </button>
              </div>
            </div>
          )}
          {searchParams.get('senha') === 'criada' && (
            <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-2xl text-sm font-medium text-center shadow-sm">
              ✅ Senha criada com sucesso! Faça login abaixo.
            </div>
          )}

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="email"
              placeholder="Seu e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-accent-500 focus:border-accent-500 outline-none transition-all text-sm"
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="password"
              placeholder="Sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-accent-500 focus:border-accent-500 outline-none transition-all text-sm"
              required
            />
          </div>

          {error && <p className="text-amber-800 text-sm font-medium px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl mb-4">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0F172A] hover:bg-slate-800 text-white font-bold py-3 rounded-2xl shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70 text-sm"
          >
            {loading ? (
              <span className="animate-pulse">Processando...</span>
            ) : isRegistering ? (
              <><UserPlus size={18} /> Criar Conta</>
            ) : (
              <><LogIn size={18} /> Entrar no Sistema</>
            )}
          </button>

          {!isRegistering && (
            <div className="text-right pt-1">
              <Link
                to="/recuperar-senha"
                className="text-xs text-[#E87000] hover:underline font-bold"
              >
                Esqueci minha senha?
              </Link>
            </div>
          )}
        </form>

        <button
          onClick={() => setIsRegistering(!isRegistering)}
          className="text-[#E87000] font-bold text-xs hover:underline"
        >
          {isRegistering ? 'Já tenho uma conta? Entrar' : 'Não tem conta? Cadastre-se'}
        </button>

        {/* Share Button */}
        <button
          onClick={handleCopyLink}
          className="w-full bg-slate-50 text-slate-500 hover:text-[#E87000] font-semibold py-3 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 text-sm"
        >
          {copied ? (
            <><Check size={18} className="text-emerald-500" /> Link Copiado!</>
          ) : (
            <><Share2 size={18} /> Compartilhar Acesso</>
          )}
        </button>

        {/* Tip Card - Neutral */}
        <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-sm flex gap-3">
          <Info size={18} className="text-slate-400 shrink-0 mt-0.5" />
          <p className="text-slate-600 text-xs leading-relaxed font-medium">
            Para melhor funcionamento, abra este link diretamente no Chrome ou Safari. Evite usar o navegador interno do WhatsApp.
          </p>
        </div>
      </div>
    </div>
  );
}
