'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

import { 
  FaFacebook as Facebook, 
  FaInstagram as Instagram, 
  FaXTwitter as Twitter, 
  FaLinkedin as Linkedin 
} from 'react-icons/fa6';

import { 
  Video, 
  ExternalLink, 
  Send, 
  X,         
  Coins,
  User as UserIcon,
  Trash2,           
  Plus
} from 'lucide-react';

// Mapeo de iconos y colores por red social
const platformConfig: Record<string, { icon: any, color: string, name: string }> = {
  FACEBOOK: { icon: Facebook, color: 'text-blue-500', name: 'Facebook' },
  INSTAGRAM: { icon: Instagram, color: 'text-pink-500', name: 'Instagram' },
  X: { icon: Twitter, color: 'text-gray-300', name: 'X (Twitter)' },
  LINKEDIN: { icon: Linkedin, color: 'text-blue-400', name: 'LinkedIn' },
  TIKTOK: { icon: Video, color: 'text-teal-400', name: 'TikTok' },
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estados para el Modal de envío
  const [selectedTask, setSelectedTask] = useState<any | null>(null);
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const { data } = await api.get('/tasks/active');
      setTasks(data);
    } catch (error) {
      console.error('Error cargando misiones', error);
    } finally {
      setLoading(false);
    }
  };

  const openTaskModal = (task: any) => {
    setSelectedTask(task);
    setSelectedPlatform(''); // Reiniciar plataforma al abrir
    setEvidenceUrl('');
    setFeedback(null);
  };

  const handleSubmitEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedPlatform) {
      setFeedback({ type: 'error', text: 'Por favor, selecciona una red social primero.' });
      return;
    }

    setFeedback(null);
    setSubmitLoading(true);

    try {
      await api.post('/audit/submit', {
        taskId: selectedTask.id,
        platform: selectedPlatform, // Enviamos la plataforma seleccionada
        evidenceUrl: evidenceUrl
      });
      
      setFeedback({ type: 'success', text: '¡Evidencia enviada! Ganarás los puntos tras la revisión.' });
      setEvidenceUrl('');
      
      // Cerramos el modal después de 2 segundos
      setTimeout(() => {
        setSelectedTask(null);
        setFeedback(null);
        // NOTA: Como es Omnicanal (Opción B), NO eliminamos la tarea de la lista.
        // Así el usuario puede volver a hacer clic y completarla en otra red social.
      }, 2000);

    } catch (err: any) {
      setFeedback({ 
        type: 'error', 
        text: err.response?.data?.message || 'Hubo un error al enviar la evidencia' 
      });
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) return <div className="text-center text-buhos-muted animate-pulse mt-10">Buscando misiones disponibles...</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-buhos-text">Misiones Disponibles</h1>
        <p className="text-buhos-muted">Completa estas tareas en tus redes favoritas. ¡Puedes participar en varias redes para multiplicar tus puntos!</p>
      </div>

      {tasks.length === 0 ? (
        <div className="bg-buhos-surface border border-gray-800 rounded-xl p-10 text-center">
          <p className="text-buhos-muted">No hay misiones disponibles en este momento. ¡Vuelve más tarde!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tasks.map((task) => {
            // Asegurarnos de que platforms sea un array (por si hay datos viejos en BD)
            const platformsArray = Array.isArray(task.platforms) ? task.platforms : [task.platform].filter(Boolean);

            return (
              <div key={task.id} className="bg-buhos-surface border border-gray-800 rounded-xl p-5 hover:border-buhos-primary transition-colors flex flex-col shadow-lg">
                <div className="flex justify-between items-start mb-4">
                  {/* Renderizar todos los iconos de las plataformas disponibles */}
                  <div className="flex flex-wrap gap-2">
                    {platformsArray.map((p: string) => {
                      const PlatformIcon = platformConfig[p]?.icon || ExternalLink;
                      const platformColor = platformConfig[p]?.color || 'text-buhos-muted';
                      return (
                        <div key={p} className={`p-2 bg-gray-800/50 rounded-lg ${platformColor}`} title={platformConfig[p]?.name}>
                          <PlatformIcon size={20} />
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1 bg-buhos-accent/10 text-buhos-accent px-3 py-1 rounded-full text-sm font-bold shadow-sm border border-buhos-accent/20">
                    <Coins size={16} />
                    +{task.rewardPoints}
                  </div>
                </div>
                
                <h3 className="text-lg font-semibold text-buhos-text mb-2 line-clamp-2">{task.title}</h3>
                <p className="text-buhos-muted text-sm mb-6 flex-1 line-clamp-3">{task.description}</p>
                
                <button 
                  onClick={() => openTaskModal(task)}
                  className="w-full bg-buhos-bg border border-gray-700 hover:bg-buhos-primary hover:border-buhos-primary hover:text-white text-buhos-text font-medium py-2.5 rounded-lg transition-all"
                >
                  Realizar Misión
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de Envío de Evidencia */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-buhos-surface border border-gray-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            
            {/* Cabecera del Modal */}
            <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-900/50">
              <h3 className="font-bold text-buhos-text">Completar Misión</h3>
              <button onClick={() => setSelectedTask(null)} className="text-buhos-muted hover:text-white transition-colors p-1">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6">
              {/* Instrucciones */}
              <div className="mb-6 p-4 bg-buhos-bg rounded-xl border border-gray-800">
                <h4 className="text-sm font-bold text-buhos-text mb-2">Instrucciones:</h4>
                <p className="text-sm text-buhos-muted mb-1">1. Ve a la publicación oficial usando el botón.</p>
                <p className="text-sm text-buhos-muted mb-1">2. Selecciona en qué red social participaste.</p>
                <p className="text-sm text-buhos-muted">3. Pega el enlace de tu evidencia.</p>
                
                <a 
                  href={selectedTask.targetUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="mt-4 flex items-center justify-center gap-2 w-full bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium py-2.5 rounded-lg transition-colors border border-gray-600"
                >
                  <ExternalLink size={16} />
                  Abrir Publicación Oficial
                </a>
              </div>

              {/* Feedback Alert */}
              {feedback && (
                <div className={`p-3 rounded-lg text-sm mb-4 border font-medium ${feedback.type === 'success' ? 'bg-green-500/10 border-green-500/50 text-green-400' : 'bg-red-500/10 border-red-500/50 text-red-400'}`}>
                  {feedback.text}
                </div>
              )}

              <form onSubmit={handleSubmitEvidence}>
                
                {/* Selector de Plataforma */}
                <div className="mb-5">
                  <label className="block text-sm font-medium text-buhos-text mb-2">¿En qué red completaste la misión?</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(Array.isArray(selectedTask.platforms) ? selectedTask.platforms : [selectedTask.platform]).map((platform: string) => {
                      const platData = platformConfig[platform] || { icon: ExternalLink, name: platform };
                      const Icon = platData.icon;
                      const isSelected = selectedPlatform === platform;
                      
                      return (
                        <button
                          key={platform}
                          type="button"
                          onClick={() => setSelectedPlatform(platform)}
                          className={`flex items-center justify-center gap-2 py-2.5 rounded-lg border transition-all text-sm font-medium ${
                            isSelected 
                              ? 'border-buhos-primary bg-buhos-primary/20 text-buhos-text' 
                              : 'border-gray-700 bg-buhos-bg text-buhos-muted hover:border-gray-500 hover:text-gray-300'
                          }`}
                        >
                          <Icon size={16} className={isSelected ? platformConfig[platform]?.color : ''} />
                          {platData.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Input de Evidencia */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-buhos-text mb-2">URL de tu Evidencia</label>
                  <input
                    type="url"
                    required
                    value={evidenceUrl}
                    onChange={(e) => setEvidenceUrl(e.target.value)}
                    placeholder="Ej: https://x.com/miusuario/status/123"
                    className="w-full bg-buhos-bg border border-gray-700 rounded-lg px-4 py-3 text-buhos-text focus:outline-none focus:border-buhos-primary focus:ring-1 focus:ring-buhos-primary transition-colors"
                  />
                </div>

                {/* Botón Enviar */}
                <button
                  type="submit"
                  disabled={submitLoading || feedback?.type === 'success' || !selectedPlatform}
                  className="w-full flex items-center justify-center gap-2 bg-buhos-primary hover:bg-violet-600 text-white font-bold py-3.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-buhos-primary/20"
                >
                  {submitLoading ? 'Procesando...' : (
                    <>
                      <Send size={18} />
                      Enviar para Revisión
                    </>
                  )}
                </button>

              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}