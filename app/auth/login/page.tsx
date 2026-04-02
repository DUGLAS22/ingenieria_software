'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { ThemeToggle } from '@/components/ui/theme-toggle';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ correo: '', contrasena: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    const result = await login(formData);
    if (result.success && result.redirect) {
      router.push(result.redirect);
    } else {
      setError(result.error || 'Error al iniciar sesión');
    }
    setIsLoading(false);
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4"
      style={{ backgroundColor: 'var(--bg-secondary)' }}
    >
      {/* Theme toggle top-right */}
      <div className="fixed top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md">
        {/* Card */}
        <div
          className="rounded-xl p-8 shadow-sm"
          style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}
        >
          {/* Header */}
          <div className="mb-8 text-center">
            <Link href="/" className="inline-flex items-center gap-2 mb-6">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl text-white font-bold"
                style={{ backgroundColor: 'var(--blue)' }}
              >
                TW
              </div>
              <span className="font-bold text-xl" style={{ color: 'var(--text)' }}>TecnoWorld</span>
            </Link>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Bienvenido</h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              Ingresa tus credenciales para continuar
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div
                className="rounded-lg px-4 py-3 text-sm"
                style={{ backgroundColor: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid var(--danger)' }}
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="correo" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
                Correo electrónico
              </label>
              <input
                id="correo"
                type="email"
                required
                value={formData.correo}
                onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                className="input"
                placeholder="tu@correo.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="contrasena" className="block text-sm font-medium" style={{ color: 'var(--text)' }}>
                  Contraseña
                </label>
                <Link href="/auth/recuperar" className="text-xs font-medium" style={{ color: 'var(--blue)' }}>
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
              <input
                id="contrasena"
                type="password"
                required
                value={formData.contrasena}
                onChange={(e) => setFormData({ ...formData, contrasena: e.target.value })}
                className="input"
                placeholder="Tu contraseña"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-2.5"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Iniciando sesión...
                </span>
              ) : 'Iniciar sesión'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            ¿No tienes cuenta?{' '}
            <Link href="/auth/registro" className="font-semibold" style={{ color: 'var(--blue)' }}>
              Regístrate aquí
            </Link>
          </p>
        </div>

        <p className="mt-4 text-center">
          <Link href="/" className="text-sm" style={{ color: 'var(--text-muted)' }}>
            ← Volver al inicio
          </Link>
        </p>
      </div>
    </div>
  );
}
