'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { PlusCircle, Target, Check } from 'lucide-react';

const AVAILABLE_PLATFORMS = ['FACEBOOK', 'INSTAGRAM', 'X', 'TIKTOK', 'LINKEDIN'];

export default function AdminTasksPage() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    platforms: [...AVAILABLE_PLATFORMS], // Por defecto, habilitamos todas
    targetUrl: '',
    rewardPoints: 10,
  });
  
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Función para agregar o quitar una red social del arreglo
  const togglePlatform = (platform: string) => {
    setFormData((prev) => {
      const isSelected = prev.platforms.includes(platform);
      if (isSelected) {
        return { ...prev, platforms: prev.platforms.filter(p => p !== platform) };
      } else {
        return { ...prev, platforms: [...prev.platforms, platform] };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validación de seguridad
    if (formData.platforms.length === 0) {
      setFeedback({ type: 'error', text: 'Debes seleccionar al menos una red social para la misión.' });
      return;
    }

    setLoading(true);
    setFeedback(null);

    try {
      // Enviamos el arreglo 'platforms' al backend
      await api.post('/tasks', {
        title: formData.title,
        description: formData.description,
        targetUrl: formData.targetUrl,
        platforms: formData.platforms, 
        rewardPoints: Number(formData.rewardPoints),
      });
      
      setFeedback({ type: 'success', text: '¡Misión multicanal creada y publicada con éxito!' });
      
      // Limpiamos el formulario
      setFormData({ 
        title: '', 
        description: '', 
        platforms: [...AVAILABLE_PLATFORMS], 
        targetUrl: '', 
        rewardPoints: 10 
      });
    } catch (error: any) {
      setFeedback({ type: 'error', text: error.response?.data?.message || 'Error al crear la misión' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-buhos-text flex items-center gap-2">
          <Target className="text-buhos-primary" />
          Crear Misión Multicanal
        </h1>
        <p className="text-buhos-muted mt-1">Configura una nueva tarea y elige en qué redes sociales se podrá completar.</p>
      </div>

      <div className="bg-buhos-surface border border-gray-800 rounded-xl p-6 shadow-lg">
        {feedback && (
          <div className={`p-4 rounded-lg text-sm mb-6 border font-medium ${feedback.type === 'success' ? 'bg-green-500/10 border-green-500/50 text-green-400' : 'bg-red-500/10 border-red-500/50 text-red-400'}`}>
            {feedback.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-buhos-muted mb-1">Título de la Misión</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Ej: Dale Like y RT al nuevo comunicado"
              className="w-full bg-buhos-bg border border-gray-700 rounded-lg px-4 py-3 text-buhos-text focus:outline-none focus:border-buhos-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-buhos-muted mb-1">Descripción / Instrucciones</label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Ej: Entra al enlace, interactúa de forma positiva y pega aquí la URL de tu evidencia."
              className="w-full bg-buhos-bg border border-gray-700 rounded-lg px-4 py-3 text-buhos-text focus:outline-none focus:border-buhos-primary resize-none"
            />
          </div>

          {/* NUEVO: Selector Múltiple de Plataformas */}
          <div className="bg-buhos-bg p-4 rounded-lg border border-gray-800">
            <label className="block text-sm font-bold text-buhos-text mb-3">
              ¿En qué redes se puede completar? <span className="text-xs text-buhos-muted font-normal">(Selecciona al menos una)</span>
            </label>
            <div className="flex flex-wrap gap-3">
              {AVAILABLE_PLATFORMS.map((platform) => {
                const isSelected = formData.platforms.includes(platform);
                return (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => togglePlatform(platform)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-bold transition-all ${
                      isSelected 
                        ? 'bg-buhos-primary/20 border-buhos-primary text-buhos-text shadow-[0_0_10px_rgba(124,58,237,0.2)]' 
                        : 'bg-transparent border-gray-700 text-buhos-muted hover:border-gray-500'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded flex items-center justify-center border ${isSelected ? 'bg-buhos-primary border-buhos-primary text-white' : 'border-gray-600'}`}>
                      {isSelected && <Check size={12} strokeWidth={4} />}
                    </div>
                    {platform === 'X' ? 'X (Twitter)' : platform}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-buhos-muted mb-1">URL Objetivo (El post oficial)</label>
              <input
                type="url"
                required
                value={formData.targetUrl}
                onChange={(e) => setFormData({ ...formData, targetUrl: e.target.value })}
                placeholder="https://..."
                className="w-full bg-buhos-bg border border-gray-700 rounded-lg px-4 py-3 text-buhos-text focus:outline-none focus:border-buhos-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-buhos-muted mb-1">Recompensa (Puntos por red)</label>
              <input
                type="number"
                required
                min="1"
                value={formData.rewardPoints}
                onChange={(e) => setFormData({ ...formData, rewardPoints: Number(e.target.value) })}
                className="w-full bg-buhos-bg border border-gray-700 rounded-lg px-4 py-3 text-buhos-text focus:outline-none focus:border-buhos-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-buhos-primary hover:bg-violet-600 text-white font-bold py-3.5 rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-buhos-primary/20 mt-4"
          >
            {loading ? 'Publicando...' : (
              <>
                <PlusCircle size={20} />
                Crear y Publicar Misión
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}