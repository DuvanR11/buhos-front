'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Trophy, Clock, CheckCircle, XCircle, Flame, Medal, Star, Crown, Copy, Share2 } from 'lucide-react';
import Cookies from 'js-cookie';

// Función para determinar el nivel basado en los puntos
const getUserTier = (score: number) => {
  if (score < 500) {
    return {
      name: 'Búho Explorador',
      icon: Medal,
      color: 'text-amber-600', // Bronce
      bg: 'bg-amber-600/10',
      border: 'border-amber-600/30',
      nextTier: 500,
    };
  }
  if (score < 2000) {
    return {
      name: 'Búho Cazador',
      icon: Star,
      color: 'text-slate-300', // Plata
      bg: 'bg-slate-300/10',
      border: 'border-slate-300/30',
      nextTier: 2000,
    };
  }
  return {
    name: 'Búho Sabio',
    icon: Crown,
    color: 'text-yellow-400', // Oro
    bg: 'bg-yellow-400/10',
    border: 'border-yellow-400/30',
    nextTier: null, // Nivel Máximo
  };
};

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userCookie = Cookies.get('buhos_user');
    if (userCookie) {
      try {
        setUser(JSON.parse(userCookie));
      } catch (error) {
        console.error('Error parseando la cookie del usuario', error);
      }
    }

    const fetchStats = async () => {
      try {
        const { data } = await api.get('/dashboard/my-stats');
        setStats(data);
      } catch (error) {
        console.error('Error cargando estadísticas', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
  }, []);

  const handleCopyCode = () => {
    if (stats?.referralCode) {
      navigator.clipboard.writeText(stats.referralCode);
      alert('¡Código copiado al portapapeles!');
    }
  };

  if (loading) return <div className="text-center text-buhos-muted animate-pulse mt-10">Calculando tu nivel actual...</div>;

  const userName = user?.email ? user.email.split('@')[0] : 'Búho';
  const currentScore = stats?.currentScore || 0;
  
  // Obtenemos la configuración visual del nivel actual
  const currentTier = getUserTier(currentScore);
  const TierIcon = currentTier.icon;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Banner Principal con Nivel y Racha */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-buhos-surface border border-gray-800 p-6 rounded-2xl gap-6">
        
        {/* Sección Izquierda: Identidad y Nivel */}
        <div className="flex items-center gap-4">
          {/* Avatar del Nivel */}
          <div className={`p-4 rounded-full border-2 ${currentTier.bg} ${currentTier.border} ${currentTier.color} flex-shrink-0`}>
            <TierIcon size={32} />
          </div>
          
          <div>
            <h1 className="text-2xl font-bold text-buhos-text">Hola, {userName} 👋</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded bg-buhos-bg border ${currentTier.border} ${currentTier.color}`}>
                {currentTier.name}
              </span>
              
              {/* Barra de progreso visual sutil (Opcional, si no está en nivel máximo) */}
              {currentTier.nextTier && (
                <span className="text-xs text-buhos-muted">
                  {currentScore} / {currentTier.nextTier} pts
                </span>
              )}
            </div>
          </div>
        </div>
        
        {/* Sección Derecha: Racha (Daily Streak) */}
        <div className="flex items-center gap-3 bg-orange-500/10 border border-orange-500/30 px-5 py-3 rounded-xl w-full md:w-auto justify-center">
          <Flame className="text-orange-500 animate-bounce" size={28} />
          <div className="flex flex-col">
            <span className="text-2xl font-black text-buhos-text leading-none">
              {stats?.streakCount || 0}
            </span>
            <span className="text-[10px] uppercase font-bold text-orange-500 tracking-wider">Días de racha</span>
          </div>
        </div>

      </div>

      {/* Tarjetas de Estadísticas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-buhos-surface border border-gray-800 p-5 rounded-xl flex flex-col items-center text-center transition-transform hover:scale-105">
          <Trophy className="text-buhos-accent mb-2" size={32} />
          <span className="text-buhos-muted text-sm font-medium">Puntos Totales</span>
          <span className="text-2xl font-bold text-buhos-text">{currentScore}</span>
        </div>

        <div className="bg-buhos-surface border border-gray-800 p-5 rounded-xl flex flex-col items-center text-center transition-transform hover:scale-105">
          <Clock className="text-blue-400 mb-2" size={32} />
          <span className="text-buhos-muted text-sm font-medium">En Revisión</span>
          <span className="text-2xl font-bold text-buhos-text">{stats?.tasks?.pending || 0}</span>
        </div>

        <div className="bg-buhos-surface border border-gray-800 p-5 rounded-xl flex flex-col items-center text-center transition-transform hover:scale-105">
          <CheckCircle className="text-green-400 mb-2" size={32} />
          <span className="text-buhos-muted text-sm font-medium">Aprobadas</span>
          <span className="text-2xl font-bold text-buhos-text">{stats?.tasks?.approved || 0}</span>
        </div>

        <div className="bg-buhos-surface border border-gray-800 p-5 rounded-xl flex flex-col items-center text-center transition-transform hover:scale-105">
          <XCircle className="text-red-400 mb-2" size={32} />
          <span className="text-buhos-muted text-sm font-medium">Rechazadas</span>
          <span className="text-2xl font-bold text-buhos-text">{stats?.tasks?.rejected || 0}</span>
        </div>
      </div>
      
      {/* Tarjeta de Referidos (Viral Loop) */}
      {stats?.referralCode && (
        <div className="bg-gradient-to-r from-buhos-surface to-buhos-primary/20 border border-buhos-primary/50 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6 mt-6">
          <div>
            <h3 className="text-xl font-bold text-buhos-text flex items-center gap-2">
              <Share2 className="text-buhos-accent" />
              Invita y Gana
            </h3>
            <p className="text-buhos-muted mt-2 text-sm max-w-md">
              Comparte tu código con amigos. Cuando se registren y completen su primera misión, ¡<span className="text-buhos-accent font-bold">ambos ganarán 200 puntos extra</span> al instante!
            </p>
          </div>
          
          <div className="bg-buhos-bg border border-gray-700 p-2 rounded-xl flex items-center gap-3 w-full md:w-auto">
            <span className="font-mono font-bold text-lg text-buhos-text px-4 tracking-wider">
              {stats.referralCode}
            </span>
            <button 
              onClick={handleCopyCode}
              className="bg-buhos-primary hover:bg-violet-500 text-white p-3 rounded-lg transition-colors flex items-center gap-2 font-medium"
            >
              <Copy size={18} />
              <span className="hidden md:inline">Copiar</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}