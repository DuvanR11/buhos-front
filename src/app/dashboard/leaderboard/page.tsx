'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Trophy, Medal, Flame, Crown } from 'lucide-react';
import Cookies from 'js-cookie';

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<string>('');

  useEffect(() => {
    // Obtenemos el usuario actual para resaltarlo en la lista si aparece
    const userCookie = Cookies.get('buhos_user');
    if (userCookie) {
      try {
        const user = JSON.parse(userCookie);
        setCurrentUser(user.email.split('@')[0]);
      } catch (e) {
        console.error(e);
      }
    }

    const fetchLeaderboard = async () => {
      try {
        const { data } = await api.get('/dashboard/leaderboard');
        setLeaders(data);
      } catch (error) {
        console.error('Error cargando el leaderboard', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchLeaderboard();
  }, []);

  if (loading) return <div className="text-center text-buhos-muted animate-pulse mt-10">Cargando el Salón de la Fama...</div>;

  // Función para renderizar el icono/color según la posición
  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return { icon: Crown, color: 'text-yellow-400', bg: 'bg-yellow-400/20', border: 'border-yellow-400/50' };
      case 2:
        return { icon: Medal, color: 'text-slate-300', bg: 'bg-slate-300/20', border: 'border-slate-300/50' };
      case 3:
        return { icon: Medal, color: 'text-amber-600', bg: 'bg-amber-600/20', border: 'border-amber-600/50' };
      default:
        return { icon: null, color: 'text-buhos-muted', bg: 'bg-gray-800/50', border: 'border-transparent' };
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* Cabecera */}
      <div className="text-center bg-gradient-to-b from-buhos-surface to-buhos-bg border border-gray-800 p-8 rounded-3xl mb-8 shadow-xl">
        <Trophy size={48} className="text-yellow-400 mx-auto mb-4 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]" />
        <h1 className="text-3xl font-black text-buhos-text uppercase tracking-widest">Salón de la Fama</h1>
        <p className="text-buhos-muted mt-2">Los búhos más sabios y activos de la campaña.</p>
      </div>

      {/* Lista de Clasificación */}
      <div className="space-y-3">
        {leaders.length === 0 ? (
          <div className="text-center text-buhos-muted p-10 border border-gray-800 rounded-2xl bg-buhos-surface">
            Aún no hay puntos registrados. ¡Sé el primero en liderar la tabla!
          </div>
        ) : (
          leaders.map((leader) => {
            const badge = getRankBadge(leader.rank);
            const Icon = badge.icon;
            const isMe = leader.username === currentUser;

            return (
              <div 
                key={leader.rank} 
                className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                  isMe ? 'bg-buhos-primary/10 border-buhos-primary/50 scale-[1.02]' : 'bg-buhos-surface border-gray-800 hover:border-gray-700'
                }`}
              >
                <div className="flex items-center gap-4">
                  {/* Posición y Medalla */}
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black text-lg border-2 ${badge.bg} ${badge.color} ${badge.border}`}>
                    {Icon ? <Icon size={20} /> : leader.rank}
                  </div>
                  
                  {/* Nombre de Usuario */}
                  <div>
                    <span className={`font-bold text-lg flex items-center gap-2 ${isMe ? 'text-buhos-text' : 'text-gray-300'}`}>
                      {leader.username} {isMe && <span className="text-xs bg-buhos-primary text-white px-2 py-0.5 rounded-full">Tú</span>}
                    </span>
                  </div>
                </div>

                {/* Estadísticas Derecha */}
                <div className="flex items-center gap-6">
                  {/* Racha */}
                  {leader.streak > 0 && (
                    <div className="hidden sm:flex items-center gap-1 text-orange-500 font-bold" title="Racha Diaria">
                      <Flame size={18} /> {leader.streak}
                    </div>
                  )}
                  
                  {/* Puntos */}
                  <div className="text-right">
                    <span className="block font-black text-xl text-buhos-accent leading-none">
                      {leader.score}
                    </span>
                    <span className="text-[10px] uppercase text-buhos-muted font-bold tracking-wider">
                      Puntos
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}