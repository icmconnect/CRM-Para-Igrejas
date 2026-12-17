/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ReactNode } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { ShieldOff, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Role } from '../../types/roles';

interface ProtectedRouteProps {
  children: ReactNode;
  nivelMinimo: Role;
  fallback?: ReactNode;
}

export default function ProtectedRoute({ children, nivelMinimo, fallback }: ProtectedRouteProps) {
  const { user, userRole, igreja, loading, temPermissao } = useAuth();
  const navigate = useNavigate();

  // 1. Mostrar Spinner Centralizado de Carregamento
  if (loading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 gap-3">
        <Loader2 className="h-10 w-10 animate-spin text-primary-600" />
        <span className="text-sm font-medium text-slate-600">Verificando credenciais e permissões...</span>
      </div>
    );
  }

  // Igreja suspensa ou trial de 7 dias expirado (master nunca bloqueia)
  const trialExpirado = igreja?.status === 'trial' && !!igreja.trial_ate
    && new Date(igreja.trial_ate).getTime() < Date.now();
  if ((igreja?.status === 'suspenso' || trialExpirado) && userRole?.role !== Role.MASTER) {
    return <Navigate to="/suspenso" replace />;
  }

  // 2. Se não estiver autenticado de forma alguma
  if (!user || !userRole) {
    return <div className="min-h-screen w-full flex items-center justify-center bg-slate-50">Acesso negado. Por favor, faça login.</div>;
  }

  // Verificar se precisa de onboarding
  if (!userRole.id_igreja && userRole.role !== Role.MASTER && window.location.pathname !== '/cadastro-igreja' && window.location.pathname !== '/configuracoes') {
    return <Navigate to="/cadastro-igreja" replace />;
  }

  // 3. Se possui permissão, renderizar children normalmente
  if (temPermissao(nivelMinimo)) {
    return <>{children}</>;
  }

  // 4. Se houver um fallback customizado, renderizar
  if (fallback) {
    return <>{fallback}</>;
  }

  // 5. Exibir tela de acesso restrito estilizada de alta qualidade (Aesthetic Design)
  return (
    <div className="min-h-[80vh] w-full flex items-center justify-center p-4">
      <div id="restrito-card" className="bg-white border border-primary-200 shadow-xl hover:shadow-2xl transition-all rounded-3xl p-8 max-w-md w-full text-center flex flex-col items-center gap-6">
        <div className="bg-primary-100 p-4 rounded-2xl text-primary-600">
          <ShieldOff size={48} strokeWidth={1.5} />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Acesso Restrito</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Seu nível de acesso atual, <span className="font-semibold text-primary-600">{userRole.role}</span>, não possui as credenciais necessárias para visualizar este conteúdo. Esta área exige nível mínimo de <span className="font-semibold text-primary-700">{nivelMinimo}</span>.
          </p>
        </div>

        <button
          onClick={() => navigate('/')}
          className="w-full bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-600 hover:to-accent-700 text-white py-3 px-6 rounded-xl font-bold tracking-wide shadow-md transition-all active:scale-[0.98]"
        >
          Voltar ao Início
        </button>
      </div>
    </div>
  );
}
