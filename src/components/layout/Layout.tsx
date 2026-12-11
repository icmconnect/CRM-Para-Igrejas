import React from "react";
import { Outlet, NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
// Importe seus ícones e componentes existentes aqui
// import { ThemeSwitcher } from './ThemeSwitcher';
// import { TrialBanner } from './TrialBanner';

const navItems = [
  { path: "/", label: "Dashboard", icon: "📊" },
  { path: "/membros", label: "Membros", icon: "👥" },
  { path: "/financeiro", label: "Financeiro", icon: "💰" },
  { path: "/eventos", label: "Eventos", icon: "📅" },
  { path: "/configuracoes", label: "Configurações", icon: "⚙️" },
];

export function Layout() {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900 overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col relative z-20">
        <div className="p-6">
          <h1 className="text-xl font-bold text-slate-800 dark:text-white">ICM Connect</h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className="relative flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                {/* AQUI ESTÁ A MÁGICA DA ANIMAÇÃO DO MENU */}
                {isActive && (
                  <motion.div
                    layoutId="active-nav-pill"
                    className="absolute inset-0 bg-blue-50 dark:bg-blue-900/30 rounded-lg z-0"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-3">
                  <span>{item.icon}</span>
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {/* ÁREA DE CONTEÚDO PRINCIPAL */}
      <main className="flex-1 flex flex-col relative overflow-y-auto overflow-x-hidden">
        {/* TOPBAR (Seu componente existente) */}
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between px-6">
          <div className="text-sm text-slate-500">Bem-vindo de volta</div>
          {/* <ThemeSwitcher /> */}
        </header>

        {/* AQUI ESTÁ A TRANSIÇÃO DE PÁGINA */}
        <div className="p-6 flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -15, filter: "blur(4px)" }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
