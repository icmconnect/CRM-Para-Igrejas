import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { X, Clock, ArrowRight } from 'lucide-react';

export default function TrialBanner() {
  const { igreja } = useAuth();
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const dismissedUntil = localStorage.getItem('trial_banner_dismissed_until');
    if (dismissedUntil && Number(dismissedUntil) > Date.now()) {
      setDismissed(true);
    }
  }, []);

  if (dismissed) return null;

  const trialAte = igreja?.trial_ate ? new Date(igreja.trial_ate) : null;
  const status = igreja?.status;

  if (!trialAte || status === 'ativo') return null;

  const now = new Date();
  const diffTime = trialAte.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return null;

  const handleClose = () => {
    const twentyFourHours = Date.now() + 24 * 60 * 60 * 1000;
    localStorage.setItem('trial_banner_dismissed_until', twentyFourHours.toString());
    setDismissed(true);
  };

  return (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2 text-xs font-medium flex items-center justify-between z-40 relative">
      <div className="flex items-center gap-2 mx-auto">
        <Clock size={16} className="text-amber-600 animate-pulse" />
        <span>⏱️ <strong>Trial Grátis:</strong> {diffDays} {diffDays === 1 ? 'dia restante' : 'dias restantes'}.</span>
        <button
          onClick={() => navigate('/planos')}
          className="ml-2 bg-[#C59B4B] hover:bg-[#B48A3A] text-white px-3 py-1 rounded-lg font-bold flex items-center gap-1 transition-colors shadow-sm"
        >
          Atualizar Plano <ArrowRight size={12} />
        </button>
      </div>
      <button
        onClick={handleClose}
        className="text-amber-700 hover:text-amber-900 p-1"
        title="Fechar por 24h"
      >
        <X size={16} />
      </button>
    </div>
  );
}
