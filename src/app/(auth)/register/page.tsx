'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Bird } from 'lucide-react'; // Icono temporal de búho

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [referralCode, setReferralCode] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Llamada al backend en NestJS
      await api.post('/auth/register', { 
        email, 
        password, 
        referralCode: referralCode.trim() || undefined 
      });
      
      // Si es exitoso, lo enviamos al login
      router.push('/login?registered=true');
    } catch (err: any) {
      // Capturamos el error (ej. si el correo ya existe)
      setError(err.response?.data?.message || 'Error al registrar la cuenta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-buhos-surface w-full max-w-md rounded-2xl p-8 shadow-2xl border border-gray-800">
        
        <div className="flex flex-col items-center mb-8">
          <div className="bg-buhos-primary/20 p-3 rounded-full mb-4 text-buhos-primary">
            <Bird size={40} />
          </div>
          <h1 className="text-2xl font-bold text-buhos-text">Únete a Buhos</h1>
          <p className="text-buhos-muted text-sm mt-1">Crea tu cuenta para empezar a ganar recompensas</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 text-sm p-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-buhos-muted mb-1">Correo Electrónico</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-buhos-bg border border-gray-700 rounded-lg px-4 py-3 text-buhos-text focus:outline-none focus:border-buhos-primary focus:ring-1 focus:ring-buhos-primary transition-colors"
              placeholder="duvan@ejemplo.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-buhos-muted mb-1">Contraseña</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-buhos-bg border border-gray-700 rounded-lg px-4 py-3 text-buhos-text focus:outline-none focus:border-buhos-primary focus:ring-1 focus:ring-buhos-primary transition-colors"
              placeholder="Mínimo 6 caracteres"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-buhos-muted mb-1">Código de Referido (Opcional)</label>
            <input
              type="text"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              className="w-full bg-buhos-bg border border-gray-700 rounded-lg px-4 py-3 text-buhos-text focus:outline-none focus:border-buhos-accent uppercase"
              placeholder="Ej: BUHO-DUVAN-1234"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-buhos-primary hover:bg-violet-500 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Creando cuenta...' : 'Registrarse'}
          </button>
        </form>

        <p className="text-center text-buhos-muted text-sm mt-6">
          ¿Ya tienes cuenta?{' '}
          <Link href="/login" className="text-buhos-accent hover:underline font-medium">
            Inicia Sesión
          </Link>
        </p>
      </div>
    </div>
  );
}