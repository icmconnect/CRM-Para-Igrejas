import { Outlet, NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { LayoutDashboard, Users, DollarSign, Calendar, FileText, Settings, LogOut, Menu } from "lucide-react";
// Ajuste os imports abaixo conforme os seus componentes reais
// import { ThemeSwitcher } from './ThemeSwitcher';
// import { useAuth } from '../../contexts/AuthContext';

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/membros", label: "Membros", icon: Users },
  { path: "/financeiro", label: "Financeiro", icon: DollarSign },
  { path: "/eventos", label: "Eventos", icon: Calendar },
  { path: "/relatorios", label: "Relatórios", icon: FileText },
  { path: "/configuracoes", label: "Configurações", icon: Settings },
];

export function Layout() {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900 overflow-hidden font-sans">
      
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden md:flex w-64 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex-col relative z-20">
        <div className="p-6 flex items-center gap-3">
           <img src="https://res.cloudinary.com/omdvcma9/image/upload/v1791392161/Sidebar__Menu__Rodap%C3%A9_transparente.png" alt="ICM Connect" className="w-40 object-contain" />
        </div>
        
        <nav className="flex-1 px-4 space-y-1 mt-4">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className="relative flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                {/* A MÁGICA DO MENU DESLIZANTE ESTÁ AQUI */}
                {isActive && (
                  <motion.div
                    layoutId="active-nav-pill"
                    className="absolute inset-0 bg-[#EFF6FF] dark:bg-slate-800 rounded-xl z-0"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-3">
                  <item.icon size={20} className={isActive ? "text-[#1E3A8A] dark:text-blue-400" : ""} />
                  <span className={isActive ? "text-[#1E3A8A] dark:text-blue-400 font-bold" : ""}>{item.label}</span>
                </span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
          <button className="flex items-center gap-3 px-4 py-3 w-full text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors">
            <LogOut size={20} />
            Sair da Conta
          </button>
        </div>
      </aside>

      {/* ÁREA DE CONTEÚDO PRINCIPAL */}
      <main className="flex-1 flex flex-col relative overflow-y-auto overflow-x-hidden">
        
        {/* TOPBAR MOBILE E DESKTOP */}
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-4">
            <button className="md:hidden text-slate-600"><Menu size={24} /></button>
            <div className="text-sm font-medium text-slate-500">Igreja São o Senhor Salva</div>
          </div>
          <div className="flex items-center gap-4">
             {/* <ThemeSwitcher /> */}
             <div className="w-8 h-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold text-xs">G</div>
          </div>
        </header>

        {/* TRANSIÇÃO SUAVE ENTRE PÁGINAS */}
        <div className="p-4 md:p-6 flex-1 max-w-7xl mx-auto w-full pb-24 md:pb-6">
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

      {/* MENU INFERIOR MOBILE (Glassmorphism) */}
      <nav className="md:hidden fixed bottom-0 w-full bg-white/80 backdrop-blur-lg border-t border-slate-200 z-50 flex justify-around py-3 px-2">
        {navItems.slice(0, 5).map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink key={item.path} to={item.path} className={`flex flex-col items-center gap-1 p-2 ${isActive ? 'text-[#1E3A8A]' : 'text-slate-400'}`}>
              <item.icon size={22} className={isActive ? "stroke-[2.5px]" : ""} />
              <span className="text-[10px] font-bold">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
