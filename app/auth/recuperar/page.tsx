'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ThemeToggle } from '@/components/ui/theme-toggle';

export default function RecuperarPage() {
  const [correo, setCorreo] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // UI only — backend not implemented
    setSent(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <div className="fixed top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md">
        <div className="rounded-xl p-8 shadow-sm" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
          <div className="mb-8 text-center">
            <Link href="/" className="inline-flex items-center gap-2 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl text-white font-bold" style={{ backgroundColor: 'var(--blue)' }}>
                TW
              </div>
              <span className="font-bold text-xl" style={{ color: 'var(--text)' }}>TecnoWorld</span>
            </Link>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Recuperar contraseña</h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              Ingresa tu correo y te enviaremos instrucciones
            </p>
          </div>

          {sent ? (
            <div className="rounded-lg px-4 py-4 text-sm text-center" style={{ backgroundColor: 'var(--success-bg)', color: 'var(--success)', border: '1px solid var(--success)' }}>
              <p className="font-semibold">Correo enviado</p>
              <p className="mt-1 text-xs">Revisa tu bandeja de entrada y sigue las instrucciones.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="correo" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
                  Correo electrónico
                </label>
                <input
                  id="correo"
                  type="email"
                  required
                  value={correo}
                  onChange={e => setCorreo(e.target.value)}
                  className="input"
                  placeholder="tu@correo.com"
                />
              </div>
              <button type="submit" className="btn-primary w-full py-2.5">
                Enviar instrucciones
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            <Link href="/auth/login" className="font-semibold" style={{ color: 'var(--blue)' }}>
              ← Volver al login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
