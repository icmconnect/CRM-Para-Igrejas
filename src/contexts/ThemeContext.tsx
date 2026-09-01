import React, { createContext, useContext, useEffect, useState } from 'react';

export type Theme = 'azul-celestial' | 'vinho-tradicional' | 'verde-esperanca' | 'dark';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem('app-theme');
    return (saved as Theme) || 'azul-celestial';
  });

  const isDark = theme === 'dark';

  useEffect(() => {
    const root = window.document.documentElement;
    
    // Remove all possible theme variants
    root.classList.remove('dark');
    root.removeAttribute('data-theme');
    
    let themeColor = '#1e3a8a'; // default blue
    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      themeColor = '#0f172a';
    } else {
      root.setAttribute('data-theme', theme);
      if (theme === 'vinho-tradicional') {
        themeColor = '#881337';
      } else if (theme === 'verde-esperanca') {
        themeColor = '#134e4a';
      } else {
        themeColor = '#1e3a8a';
      }
    }

    // Dynamic browser status bar color to match current application theme
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', themeColor);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'theme-color';
      meta.content = themeColor;
      document.getElementsByTagName('head')[0].appendChild(meta);
    }
    
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

