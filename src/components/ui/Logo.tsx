interface LogoProps {
  className?: string;
  variant?: 'vertical' | 'horizontal' | 'inverted' | 'dash' | 'lp' | 'menu' | 'rodape';
}

export function Logo({ className = '', variant = 'vertical' }: LogoProps) {
  let imgSrc = 'https://res.cloudinary.com/omdvcma9/image/upload/v1791392161/Landing_Page__Login_transparente.png';
  let imgWidth = 'w-48';
  let isVertical = true;

  if (variant === 'horizontal' || variant === 'dash' || variant === 'inverted' || variant === 'menu' || variant === 'rodape') {
    imgSrc = 'https://res.cloudinary.com/omdvcma9/image/upload/v1791392161/Sidebar__Menu__Rodap%C3%A9_transparente.png';
    imgWidth = variant === 'menu' ? 'w-32' : 'w-40';
    isVertical = false;
  } else if (variant === 'lp' || variant === 'vertical') {
    imgSrc = 'https://res.cloudinary.com/omdvcma9/image/upload/v1791392161/Landing_Page__Login_transparente.png';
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
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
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
    </div>
  );
}
