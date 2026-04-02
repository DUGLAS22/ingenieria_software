'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { ThemeToggle } from '@/components/ui/theme-toggle';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    correo: '',
    telefono: '',
    contrasena: '',
    confirmarContrasena: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (formData.contrasena !== formData.confirmarContrasena) {
      setError('Las contraseñas no coinciden');
      return;
    }
    if (formData.contrasena.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    setIsLoading(true);
    const result = await register({
      nombre: formData.nombre,
      apellido: formData.apellido,
      correo: formData.correo,
      telefono: formData.telefono || undefined,
      contrasena: formData.contrasena,
    });
    if (result.success) {
      router.push('/');
    } else {
      setError(result.error || 'Error al registrarse');
    }
    setIsLoading(false);
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-12"
      style={{ backgroundColor: 'var(--bg-secondary)' }}
    >
      <div className="fixed top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md">
        <div
          className="rounded-xl p-8 shadow-sm"
          style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}
        >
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
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Crea tu cuenta</h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              Únete a nuestra comunidad de compradores
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                className="rounded-lg px-4 py-3 text-sm"
                style={{ backgroundColor: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid var(--danger)' }}
              >
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="nombre" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
                  Nombre
                </label>
                <input
                  id="nombre"
                  type="text"
                  required
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  className="input"
                  placeholder="Juan"
                />
              </div>
              <div>
                <label htmlFor="apellido" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
                  Apellido
                </label>
                <input
                  id="apellido"
                  type="text"
                  required
                  value={formData.apellido}
                  onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                  className="input"
                  placeholder="Pérez"
                />
              </div>
            </div>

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
              <label htmlFor="telefono" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
                Teléfono <span style={{ color: 'var(--text-muted)' }}>(opcional)</span>
              </label>
              <input
                id="telefono"
                type="tel"
                value={formData.telefono}
                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                className="input"
                placeholder="+504 9999-9999"
              />
            </div>

            <div>
              <label htmlFor="contrasena" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
                Contraseña
              </label>
              <input
                id="contrasena"
                type="password"
                required
                value={formData.contrasena}
                onChange={(e) => setFormData({ ...formData, contrasena: e.target.value })}
                className="input"
                placeholder="Mínimo 6 caracteres"
              />
            </div>

            <div>
              <label htmlFor="confirmarContrasena" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
                Confirmar contraseña
              </label>
              <input
                id="confirmarContrasena"
                type="password"
                required
                value={formData.confirmarContrasena}
                onChange={(e) => setFormData({ ...formData, confirmarContrasena: e.target.value })}
                className="input"
                placeholder="Repite tu contraseña"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-2.5 mt-2"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creando cuenta...
                </span>
              ) : 'Crear cuenta'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            ¿Ya tienes cuenta?{' '}
            <Link href="/auth/login" className="font-semibold" style={{ color: 'var(--blue)' }}>
              Inicia sesión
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
