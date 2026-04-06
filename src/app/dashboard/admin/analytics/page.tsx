'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts';
import { Activity, PieChart as PieIcon, BarChart3, TrendingUp, Coins, Target, Download } from 'lucide-react';

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get('/dashboard/analytics');
        setData(response.data);
      } catch (error) {
        console.error('Error cargando analíticas', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const handleExportCSV = async () => {
    try {
      // Pedimos el archivo especificando que la respuesta será un "blob" (archivo binario/texto)
      const response = await api.get('/dashboard/export/users', { responseType: 'blob' });
      
      // Creamos un enlace invisible en el navegador para forzar la descarga
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'buhos_reporte_usuarios.csv'); // Nombre del archivo
      document.body.appendChild(link);
      link.click();
      
      // Limpiamos el enlace
      link.parentNode?.removeChild(link);
    } catch (error) {
      console.error('Error descargando el reporte', error);
      alert('Hubo un problema al descargar el archivo.');
    }
  };

  if (loading) return <div className="text-center text-buhos-muted animate-pulse mt-10">Generando métricas en tiempo real...</div>;

  // Colores para las gráficas
  const COLORS = ['#7C3AED', '#F59E0B', '#10B981', '#3B82F6', '#EC4899'];
  const STATUS_COLORS = { PENDING: '#3B82F6', APPROVED: '#10B981', REJECTED: '#EF4444' };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
        {/* Cabecera con Botón de Exportar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
            <h1 className="text-2xl font-bold text-buhos-text flex items-center gap-2">
                <Activity className="text-buhos-primary" />
                Rendimiento y Analíticas
            </h1>
            <p className="text-buhos-muted mt-1">Métricas en tiempo real del comportamiento de los usuarios y las campañas.</p>
            </div>
            
            <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 bg-buhos-primary hover:bg-violet-600 text-white px-5 py-2.5 rounded-lg font-medium transition-colors shadow-lg shadow-buhos-primary/20 w-full md:w-auto justify-center"
            >
            <Download size={18} />
            Exportar Reporte (CSV)
            </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Gráfica 1: Actividad de los últimos 7 días */}
            <div className="bg-buhos-surface border border-gray-800 rounded-2xl p-6 lg:col-span-2 shadow-lg">
            <h3 className="text-lg font-bold text-buhos-text mb-6 flex items-center gap-2">
                <BarChart3 className="text-buhos-accent" size={20} />
                Auditorías (Últimos 7 días)
            </h3>
            <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data?.dailyActivity}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} tickMargin={10} />
                    <YAxis stroke="#94A3B8" fontSize={12} />
                    <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', color: '#F8FAFC', borderRadius: '8px' }}
                    itemStyle={{ color: '#F8FAFC' }}
                    />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    <Line type="monotone" name="Aprobadas" dataKey="APPROVED" stroke={STATUS_COLORS.APPROVED} strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    <Line type="monotone" name="Rechazadas" dataKey="REJECTED" stroke={STATUS_COLORS.REJECTED} strokeWidth={3} dot={{ r: 4 }} />
                    <Line type="monotone" name="Pendientes" dataKey="PENDING" stroke={STATUS_COLORS.PENDING} strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
                </ResponsiveContainer>
            </div>
            </div>

            {/* Gráfica 2: Rendimiento por Plataforma */}
            <div className="bg-buhos-surface border border-gray-800 rounded-2xl p-6 shadow-lg">
            <h3 className="text-lg font-bold text-buhos-text mb-6 flex items-center gap-2">
                <PieIcon className="text-buhos-primary" size={20} />
                Evidencias por Red Social
            </h3>
            <div className="h-64 w-full">
                {data?.platformStats?.length === 0 ? (
                <div className="h-full flex items-center justify-center text-buhos-muted italic">Sin datos suficientes</div>
                ) : (
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                    <Pie
                        data={data?.platformStats}
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {data?.platformStats.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <RechartsTooltip 
                        contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', color: '#F8FAFC', borderRadius: '8px' }}
                        itemStyle={{ color: '#F8FAFC' }}
                    />
                    <Legend />
                    </PieChart>
                </ResponsiveContainer>
                )}
            </div>
            </div>

            {/* Gráfica 3: Tasa de Aprobación */}
            <div className="bg-buhos-surface border border-gray-800 rounded-2xl p-6 shadow-lg">
            <h3 className="text-lg font-bold text-buhos-text mb-6 flex items-center gap-2">
                <Activity className="text-green-500" size={20} />
                Tasa de Aprobación Global
            </h3>
            <div className="h-64 w-full">
                {data?.statusStats?.length === 0 ? (
                <div className="h-full flex items-center justify-center text-buhos-muted italic">Sin datos suficientes</div>
                ) : (
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.statusStats} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={true} vertical={false} />
                    <XAxis type="number" stroke="#94A3B8" fontSize={12} />
                    <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={12} width={80} />
                    <RechartsTooltip 
                        cursor={{ fill: '#334155', opacity: 0.4 }}
                        contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', color: '#F8FAFC', borderRadius: '8px' }}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={30}>
                        {data?.statusStats.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name as keyof typeof STATUS_COLORS] || '#7C3AED'} />
                        ))}
                    </Bar>
                    </BarChart>
                </ResponsiveContainer>
                )}
            </div>
            </div>

        </div>

        {/* Tabla de ROI por Plataforma */}
        <div className="bg-buhos-surface border border-gray-800 rounded-2xl p-6 shadow-lg mt-6">
            <h3 className="text-lg font-bold text-buhos-text mb-6 flex items-center gap-2">
            <TrendingUp className="text-buhos-accent" size={20} />
            Retorno de Inversión (ROI) por Red Social
            </h3>
            
            <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-buhos-muted">
                <thead className="bg-buhos-bg/50 text-xs uppercase text-buhos-text border-b border-gray-800">
                <tr>
                    <th className="px-4 py-3 rounded-tl-lg">Plataforma</th>
                    <th className="px-4 py-3 text-center">Interacciones Totales</th>
                    <th className="px-4 py-3 text-center">Tasa de Efectividad</th>
                    <th className="px-4 py-3 text-right rounded-tr-lg">Puntos Invertidos</th>
                </tr>
                </thead>
                <tbody>
                {data?.platformROI?.length === 0 ? (
                    <tr>
                    <td colSpan={4} className="text-center py-8 italic">No hay datos de ROI registrados aún.</td>
                    </tr>
                ) : (
                    data?.platformROI?.map((roi: any, index: number) => (
                    <tr key={index} className="border-b border-gray-800/50 hover:bg-gray-800/20 transition-colors">
                        <td className="px-4 py-4 font-bold text-buhos-text flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                        {roi.platform}
                        </td>
                        <td className="px-4 py-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                            <Target size={14} className="text-gray-500" />
                            {roi.totalInteractions}
                        </div>
                        </td>
                        <td className="px-4 py-4 text-center">
                        <div className="w-full bg-gray-800 rounded-full h-2.5 max-w-[100px] mx-auto relative">
                            <div 
                            className="h-2.5 rounded-full" 
                            style={{ 
                                width: `${roi.approvalRate}%`,
                                backgroundColor: roi.approvalRate > 70 ? '#10B981' : roi.approvalRate > 40 ? '#F59E0B' : '#EF4444'
                            }}
                            ></div>
                        </div>
                        <span className="text-xs font-bold mt-1 inline-block">{roi.approvalRate}%</span>
                        </td>
                        <td className="px-4 py-4 text-right font-bold text-buhos-accent">
                        <div className="flex items-center justify-end gap-1">
                            <Coins size={14} />
                            {roi.pointsInvested.toLocaleString()} pts
                        </div>
                        </td>
                    </tr>
                    ))
                )}
                </tbody>
            </table>
            </div>
        </div>
    </div>
  );
}