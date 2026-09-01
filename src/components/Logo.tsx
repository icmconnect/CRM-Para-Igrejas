import { Church } from 'lucide-react';

interface LogoProps {
  className?: string;
  variant?: 'vertical' | 'horizontal' | 'inverted';
}

export function Logo({ className = '', variant = 'vertical' }: LogoProps) {
  const isHorizontal = variant === 'horizontal' || variant === 'inverted';
  
  const baseColor = variant === 'inverted' ? 'text-white' : 'text-primary-700 dark:text-primary-400';
  const textColor = variant === 'inverted' ? 'text-white' : 'text-slate-800 dark:text-white';
  const tagColor = variant === 'inverted' ? 'text-primary-100' : 'text-primary-600 dark:text-primary-500';
  const iconBg = variant === 'inverted' ? 'bg-white/10' : 'bg-primary-50 dark:bg-primary-900/20';
  
  if (isHorizontal) {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div className={`flex items-center justify-center rounded-xl p-2.5 ${iconBg}`}>
          <Church className={`w-8 h-8 sm:w-10 sm:h-10 ${baseColor}`} strokeWidth={1.5} />
        </div>
        <div className="flex flex-col justify-center">
          <span className={`text-xl sm:text-2xl font-serif font-black tracking-tight leading-none ${textColor}`}>
            Portal da Fé
          </span>
          <span className={`text-[10px] sm:text-[11px] font-bold tracking-widest uppercase mt-1 ${tagColor}`}>
            Gestão Eclesiástica
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center gap-5 ${className}`}>
      <div className={`flex items-center justify-center rounded-[2rem] p-5 ${iconBg}`}>
        <Church className={`w-16 h-16 sm:w-20 sm:h-20 ${baseColor}`} strokeWidth={1.5} />
      </div>
      <div className="flex flex-col items-center text-center">
        <span className={`text-3xl sm:text-4xl font-serif font-black tracking-tight leading-none ${textColor}`}>
          Portal da Fé
        </span>
        <span className={`text-xs sm:text-sm font-bold tracking-widest uppercase mt-2 ${tagColor}`}>
          Gestão Eclesiástica
        </span>
      </div>
    </div>
  );
}
