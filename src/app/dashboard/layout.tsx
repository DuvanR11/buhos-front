'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, CheckSquare, User, LogOut, Bird, ShieldCheck, Target, BarChart3, Trophy } from 'lucide-react';
import Cookies from 'js-cookie';
import { useEffect, useState } from 'react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  
  // Estado para controlar si el usuario es admin (evita errores de hidratación en Next.js)
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const userCookie = Cookies.get('buhos_user');
    if (userCookie) {
      try {
        const user = JSON.parse(userCookie);
        setIsAdmin(user.role === 'ADMIN');
      } catch (error) {
        console.error('Error al parsear la cookie del usuario', error);
      }
    }
  }, []);

  const handleLogout = () => {
    Cookies.remove('buhos_token');
    Cookies.remove('buhos_user');
    router.push('/login');
  };

  // Enlaces para usuarios regulares
  const navItems = [
    { name: 'Resumen', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Misiones', href: '/dashboard/tasks', icon: CheckSquare },
    { name: 'Clasificación', href: '/dashboard/leaderboard', icon: Trophy },
    { name: 'Mi Perfil', href: '/dashboard/profile', icon: User },
  ];

  // Enlaces exclusivos para administradores
  const adminItems = [
    { name: 'Crear Misión', href: '/dashboard/admin/tasks', icon: Target },
    { name: 'Auditoría', href: '/dashboard/admin/audit', icon: ShieldCheck },
    { name: 'Analíticas', href: '/dashboard/admin/analytics', icon: BarChart3 }, // <-- NUEVO
  ];

  // Combinar los ítems para la barra de navegación móvil
  const mobileNavItems = isAdmin ? [...navItems, ...adminItems] : navItems;

  return (
    <div className="min-h-screen bg-buhos-bg flex flex-col md:flex-row">
      {/* Sidebar para Escritorio */}
      <aside className="hidden md:flex flex-col w-64 bg-buhos-surface border-r border-gray-800 p-4 z-10">
        <div className="flex items-center gap-3 text-buhos-text font-bold text-xl mb-10 px-2 mt-4">
          <Bird className="text-buhos-primary" size={28} />
          <span>Buhos</span>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto">
          {/* Sección Usuario */}
          <div>
            <p className="px-4 text-xs font-bold text-buhos-muted uppercase tracking-wider mb-2">Usuario</p>
            <div className="space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link key={item.name} href={item.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive ? 'bg-buhos-primary/10 text-buhos-primary font-medium' : 'text-buhos-muted hover:bg-gray-800 hover:text-buhos-text'
                    }`}
                  >
                    <Icon size={20} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Sección Administrador (Solo visible si isAdmin es true) */}
          {isAdmin && (
            <div>
              <p className="px-4 text-xs font-bold text-buhos-accent uppercase tracking-wider mb-2">Administración</p>
              <div className="space-y-1">
                {adminItems.map((item) => {
                  const isActive = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link key={item.name} href={item.href}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        isActive ? 'bg-buhos-accent/10 text-buhos-accent font-medium' : 'text-buhos-muted hover:bg-gray-800 hover:text-buhos-text'
                      }`}
                    >
                      <Icon size={20} />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </nav>

        <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors mt-4">
          <LogOut size={20} />
          Cerrar Sesión
        </button>
      </aside>

      {/* Contenido Principal (Lo que cambia) */}
      <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 overflow-y-auto">
        <header className="md:hidden flex items-center justify-between mb-6 bg-buhos-surface p-4 rounded-xl border border-gray-800">
           <div className="flex items-center gap-2 text-buhos-text font-bold text-lg">
              <Bird className="text-buhos-primary" size={24} />
              <span>Buhos</span>
           </div>
           <button onClick={handleLogout} className="text-red-400 hover:bg-red-400/10 p-2 rounded-lg transition-colors">
             <LogOut size={20} />
           </button>
        </header>

        {children}
      </main>

      {/* Bottom Navigation para Móviles */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-buhos-surface border-t border-gray-800 flex justify-around p-3 pb-safe z-50 shadow-2xl">
        {mobileNavItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link key={item.name} href={item.href} className={`flex flex-col items-center gap-1 p-1 ${isActive ? 'text-buhos-primary' : 'text-buhos-muted hover:text-buhos-text'}`}>
              <Icon size={22} />
              <span className="text-[10px] font-medium text-center truncate max-w-[65px]">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}