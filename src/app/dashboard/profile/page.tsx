'use client';

import { useEffect, useState } from 'react';
import Cookies from 'js-cookie'; // Asegúrate de tener instalado: npm install js-cookie
import { api } from '@/lib/api';

// 1. Iconos de Interfaz (Lucide)
import { 
  Video, 
  ExternalLink, 
  Send, 
  X,         
  Coins,
  User as UserIcon, // Importado como UserIcon
  Trash2,           // Para el botón de eliminar
  Plus              // Para el botón de agregar
} from 'lucide-react';

// 2. Iconos de Redes Sociales (React Icons)
import { 
  FaFacebook as Facebook, 
  FaInstagram as Instagram, 
  FaXTwitter as Twitter, 
  FaLinkedin as Linkedin 
} from 'react-icons/fa6';

// 3. Mapeo de plataformas convertido a Array (para poder usar .find y .filter)
const platforms = [
  { id: 'FACEBOOK', name: 'Facebook', icon: Facebook, color: 'text-[#1877F2]', bg: 'bg-[#1877F2]/10' },
  { id: 'INSTAGRAM', name: 'Instagram', icon: Instagram, color: 'text-[#E4405F]', bg: 'bg-[#E4405F]/10' },
  { id: 'X', name: 'X (Twitter)', icon: Twitter, color: 'text-gray-300', bg: 'bg-gray-800' }, // Usamos el logo oficial de X aquí
  { id: 'LINKEDIN', name: 'LinkedIn', icon: Linkedin, color: 'text-[#0077B5]', bg: 'bg-[#0077B5]/10' },
  { id: 'TIKTOK', name: 'TikTok', icon: Video, color: 'text-gray-300', bg: 'bg-gray-800' },
];

export default function ProfilePage() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Evitamos que explote si la cookie no existe
  const cookieData = Cookies.get('buhos_user');
  const user = cookieData ? JSON.parse(cookieData) : {};

  // Estado para el formulario de agregar cuenta
  const [selectedPlatform, setSelectedPlatform] = useState('X');
  const [username, setUsername] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const { data } = await api.get('/social-accounts');
      setAccounts(data);
    } catch (error) {
      console.error('Error cargando cuentas', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username) return;
    
    setSubmitLoading(true);
    try {
      await api.post('/social-accounts', {
        platform: selectedPlatform,
        username: username.startsWith('@') ? username : `@${username}` // Forzamos el formato @
      });
      setUsername('');
      fetchAccounts(); // Recargamos la lista
    } catch (error) {
      console.error('Error vinculando cuenta', error);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleRemoveAccount = async (platformId: string) => {
    if (!confirm('¿Seguro que deseas desvincular esta cuenta?')) return;
    
    try {
      await api.delete(`/social-accounts/${platformId}`);
      setAccounts(accounts.filter(acc => acc.platform !== platformId));
    } catch (error) {
      console.error('Error eliminando cuenta', error);
    }
  };

  // Filtrar plataformas que el usuario aún no ha vinculado para el select
  const availablePlatforms = platforms.filter(
    p => !accounts.find(acc => acc.platform === p.id)
  );

  if (loading) return <div className="text-center text-buhos-muted animate-pulse mt-10">Cargando tu perfil...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Tarjeta de Información Básica */}
      <div className="bg-buhos-surface border border-gray-800 rounded-xl p-6 flex items-center gap-6">
        <div className="bg-buhos-bg p-4 rounded-full border border-gray-700">
          <UserIcon size={40} className="text-buhos-primary" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-buhos-text">{user.email || 'Usuario'}</h2>
          <p className="text-buhos-muted flex items-center gap-2 mt-1">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
            Miembro Activo
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Lista de Cuentas Vinculadas */}
        <div className="bg-buhos-surface border border-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-bold text-buhos-text mb-4">Mis Redes Sociales</h3>
          
          {accounts.length === 0 ? (
            <p className="text-buhos-muted text-sm italic border border-dashed border-gray-700 p-4 rounded-lg text-center">
              No tienes cuentas vinculadas aún.
            </p>
          ) : (
            <div className="space-y-3">
              {accounts.map((acc) => {
                const platformData = platforms.find(p => p.id === acc.platform);
                const Icon = platformData?.icon || UserIcon;
                
                return (
                  <div key={acc.platform} className="flex items-center justify-between bg-buhos-bg border border-gray-800 p-3 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-md ${platformData?.bg} ${platformData?.color}`}>
                        <Icon size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-buhos-text">{platformData?.name}</p>
                        <p className="text-xs text-buhos-muted">{acc.username}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleRemoveAccount(acc.platform)}
                      className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                      title="Desvincular cuenta"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Formulario para Vincular Nueva Cuenta */}
        <div className="bg-buhos-surface border border-gray-800 rounded-xl p-6 h-fit">
          <h3 className="text-lg font-bold text-buhos-text mb-4 flex items-center gap-2">
            <Plus size={20} className="text-buhos-primary" />
            Vincular Nueva Cuenta
          </h3>

          {availablePlatforms.length === 0 ? (
            <div className="bg-green-500/10 border border-green-500/20 p-4 rounded-lg text-center">
              <p className="text-green-400 text-sm font-medium">¡Increíble! Ya has vinculado todas las redes sociales posibles.</p>
            </div>
          ) : (
            <form onSubmit={handleAddAccount} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-buhos-muted mb-1">Selecciona la Red Social</label>
                <select 
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value)}
                  className="w-full bg-buhos-bg border border-gray-700 rounded-lg px-4 py-3 text-buhos-text focus:outline-none focus:border-buhos-primary appearance-none"
                >
                  {availablePlatforms.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-buhos-muted mb-1">Nombre de Usuario (Handle)</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ej: @usuario"
                  className="w-full bg-buhos-bg border border-gray-700 rounded-lg px-4 py-3 text-buhos-text focus:outline-none focus:border-buhos-primary"
                />
              </div>

              <button
                type="submit"
                disabled={submitLoading || !username}
                className="w-full bg-buhos-primary hover:bg-violet-500 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50"
              >
                {submitLoading ? 'Vinculando...' : 'Guardar Cuenta'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}