interface LogoProps {
  className?: string;
  variant?: 'vertical' | 'horizontal' | 'inverted' | 'dash' | 'lp' | 'menu' | 'rodape';
}

export function Logo({ className = '', variant = 'vertical' }: LogoProps) {
  let imgSrc = '/assets/images/logo-lp.png';
  let imgWidth = 'w-48';
  let isVertical = true;

  if (variant === 'horizontal' || variant === 'dash' || variant === 'inverted') {
    imgSrc = '/assets/images/logo-dash.png';
    imgWidth = 'w-40';
    isVertical = false;
  } else if (variant === 'menu') {
    imgSrc = '/assets/images/logo-menu.png';
    imgWidth = 'w-32';
    isVertical = false;
  } else if (variant === 'rodape') {
    imgSrc = '/assets/images/logo-rodape.png';
    imgWidth = 'w-40';
    isVertical = false;
  } else if (variant === 'lp' || variant === 'vertical') {
    imgSrc = '/assets/images/logo-lp.png';
    imgWidth = 'w-48';
    isVertical = true;
  }

  if (isVertical) {
    return (
      <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
        <img 
          src={imgSrc} 
          alt="ICM Connect" 
          className={`${imgWidth} object-contain`} 
          onError={(e) => {
            // Fallback if image fails to load
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
        <div className="flex flex-col items-center text-center">
          <span className="text-2xl sm:text-3xl font-serif font-black tracking-tight leading-none text-slate-900 dark:text-white">
            ICM Connect
          </span>
          <span className="text-[11px] sm:text-xs font-semibold tracking-wide uppercase mt-1.5 text-primary-600 dark:text-primary-400">
            Tecnologia para Gestão e Conexão Ministerial
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img 
        src={imgSrc} 
        alt="ICM Connect" 
        className={`${imgWidth} object-contain`}
        onError={(e) => {
          (e.target as HTMLElement).style.display = 'none';
        }}
      />
      <div className="flex flex-col justify-center">
        <span className="text-lg sm:text-xl font-serif font-black tracking-tight leading-none text-slate-900 dark:text-white">
          ICM Connect
        </span>
        <span className="text-[10px] font-semibold tracking-wide uppercase mt-1 text-primary-600 dark:text-primary-400">
          Tecnologia para Gestão e Conexão Ministerial
        </span>
      </div>
    </div>
  );
}
