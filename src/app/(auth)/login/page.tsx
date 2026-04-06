'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Cookies from 'js-cookie';
import { api } from '@/lib/api';
import { Bird, Loader2 } from 'lucide-react';

// 1. Extraemos toda la lógica a un sub-componente
function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Mostrar mensaje si viene redirigido desde el registro
  useEffect(() => {
    if (searchParams.get('registered')) {
      setSuccessMsg('¡Cuenta creada con éxito! Ahora puedes iniciar sesión.');
    }
  }, [searchParams]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      
      const { access_token, user } = response.data;

      // Guardamos el token en las cookies (expira en 1 día)
      Cookies.set('buhos_token', access_token, { expires: 1 });
      
      // Guardamos los datos básicos del usuario para usarlos rápido en la UI
      Cookies.set('buhos_user', JSON.stringify(user), { expires: 1 });
      
      // ¡Redirigimos al Dashboard!
      router.push('/dashboard');
      
    } catch (err: any) {
      setError(err.response?.data?.message || 'Credenciales inválidas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-buhos-surface w-full max-w-md rounded-2xl p-8 shadow-2xl border border-gray-800">
      
      <div className="flex flex-col items-center mb-8">
        <div className="bg-buhos-primary/20 p-3 rounded-full mb-4 text-buhos-primary">
          <Bird size={40} />
        </div>
        <h1 className="text-2xl font-bold text-buhos-text">Bienvenido a Buhos</h1>
        <p className="text-buhos-muted text-sm mt-1">Inicia sesión para ver tus misiones</p>
      </div>

      {successMsg && (
        <div className="bg-green-500/10 border border-green-500 text-green-400 text-sm p-3 rounded-lg mb-6 text-center">
          {successMsg}
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500 text-red-500 text-sm p-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-buhos-muted mb-1">Correo Electrónico</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-buhos-bg border border-gray-700 rounded-lg px-4 py-3 text-buhos-text focus:outline-none focus:border-buhos-primary focus:ring-1 focus:ring-buhos-primary transition-colors"
            placeholder="tu@correo.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-buhos-muted mb-1">Contraseña</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-buhos-bg border border-gray-700 rounded-lg px-4 py-3 text-buhos-text focus:outline-none focus:border-buhos-primary focus:ring-1 focus:ring-buhos-primary transition-colors"
            placeholder="••••••"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-buhos-primary hover:bg-violet-500 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? <><Loader2 size={18} className="animate-spin" /> Ingresando...</> : 'Iniciar Sesión'}
        </button>
      </form>

      <p className="text-center text-buhos-muted text-sm mt-6">
        ¿No tienes una cuenta?{' '}
        <Link href="/register" className="text-buhos-accent hover:underline font-medium">
          Regístrate aquí
        </Link>
      </p>
    </div>
  );
}

// 2. Exportamos el componente principal envuelto en Suspense
export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* El fallback es lo que se muestra mientras Next.js resuelve los parámetros de la URL */}
      <Suspense fallback={
        <div className="bg-buhos-surface w-full max-w-md rounded-2xl p-16 shadow-2xl border border-gray-800 flex flex-col items-center justify-center">
          <Loader2 size={40} className="animate-spin text-buhos-primary mb-4" />
          <p className="text-buhos-muted">Cargando...</p>
        </div>
      }>
        <LoginContent />
      </Suspense>
    </div>
  );
}