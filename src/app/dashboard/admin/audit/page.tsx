'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { ShieldCheck, ShieldAlert, Shield, Check, X, ExternalLink } from 'lucide-react';

export default function AdminAuditPage() {
  const [audits, setAudits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingAudits();
  }, []);

  const fetchPendingAudits = async () => {
    try {
      const { data } = await api.get('/audit/pending');
      setAudits(data);
    } catch (error) {
      console.error('Error cargando auditorías', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (auditId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await api.patch(`/audit/${auditId}/review`, { status, adminNotes: '' });
      // Removemos la tarea de la lista localmente para que sea instantáneo
      setAudits(audits.filter(a => a.id !== auditId));
    } catch (error) {
      console.error(`Error al actualizar a ${status}`, error);
      alert('Hubo un error al procesar la auditoría');
    }
  };

  // Componente interno para renderizar el "Trust Score"
  const TrustBadge = ({ user }: { user: any }) => {
    const isNew = user.history.totalResolved === 0;
    
    if (isNew) {
      return (
        <div className="flex items-center gap-1 text-xs font-medium text-blue-400 bg-blue-400/10 px-2 py-1 rounded-md border border-blue-400/20">
          <Shield size={14} /> Nuevo (100%)
        </div>
      );
    }

    if (user.trustScore >= 80) {
      return (
        <div className="flex items-center gap-1 text-xs font-medium text-green-500 bg-green-500/10 px-2 py-1 rounded-md border border-green-500/20" title={`${user.history.approved} Aprobadas / ${user.history.rejected} Rechazadas`}>
          <ShieldCheck size={14} /> Confiable ({user.trustScore}%)
        </div>
      );
    }

    if (user.trustScore >= 50) {
      return (
        <div className="flex items-center gap-1 text-xs font-medium text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded-md border border-yellow-500/20" title={`${user.history.approved} Aprobadas / ${user.history.rejected} Rechazadas`}>
          <ShieldAlert size={14} /> Precaución ({user.trustScore}%)
        </div>
      );
    }

    return (
      <div className="flex items-center gap-1 text-xs font-medium text-red-500 bg-red-500/10 px-2 py-1 rounded-md border border-red-500/20" title={`${user.history.approved} Aprobadas / ${user.history.rejected} Rechazadas`}>
        <ShieldAlert size={14} /> Riesgo Alto ({user.trustScore}%)
      </div>
    );
  };

  if (loading) return <div className="text-center text-buhos-muted animate-pulse mt-10">Buscando tareas pendientes...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-buhos-text flex items-center gap-2">
          <ShieldCheck className="text-buhos-accent" />
          Centro de Auditoría
        </h1>
        <p className="text-buhos-muted mt-1">Revisa las evidencias enviadas y aprueba las recompensas.</p>
      </div>

      {audits.length === 0 ? (
        <div className="bg-buhos-surface border border-gray-800 rounded-2xl p-10 text-center">
          <p className="text-buhos-text font-bold text-lg">¡Todo al día!</p>
          <p className="text-buhos-muted">No hay tareas pendientes por auditar en este momento.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {audits.map((audit) => (
            <div key={audit.id} className="bg-buhos-surface border border-gray-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
              
              {/* Cabecera de la Tarjeta */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-buhos-text font-bold text-lg">{audit.task.title}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs bg-gray-800 text-buhos-muted px-2 py-1 rounded uppercase tracking-wide">
                      {audit.task.platform}
                    </span>
                    <span className="text-xs bg-buhos-accent/20 text-buhos-accent px-2 py-1 rounded font-bold">
                      +{audit.task.rewardPoints} pts
                    </span>
                  </div>
                </div>
              </div>

              {/* Información del Usuario y Trust Score */}
              <div className="bg-buhos-bg p-3 rounded-lg border border-gray-800 mb-4 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-xs text-buhos-muted uppercase font-bold tracking-wider mb-1">Usuario</span>
                  <span className="text-sm text-buhos-text">{audit.user.email}</span>
                </div>
                <TrustBadge user={audit.user} />
              </div>

              {/* Evidencia */}
              <div className="mb-6">
                <a 
                  href={audit.evidenceUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border border-blue-500/30 py-2 rounded-lg transition-colors text-sm font-medium"
                >
                  <ExternalLink size={16} /> Ver Evidencia Enviada
                </a>
              </div>

              {/* Acciones */}
              <div className="grid grid-cols-2 gap-3 mt-auto">
                <button 
                  onClick={() => handleReview(audit.id, 'REJECTED')}
                  className="flex items-center justify-center gap-2 py-2 rounded-lg text-red-400 border border-red-500/30 hover:bg-red-500/10 transition-colors text-sm font-bold"
                >
                  <X size={16} /> Rechazar
                </button>
                <button 
                  onClick={() => handleReview(audit.id, 'APPROVED')}
                  className="flex items-center justify-center gap-2 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors text-sm font-bold shadow-lg shadow-green-500/20"
                >
                  <Check size={16} /> Aprobar
                </button>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}