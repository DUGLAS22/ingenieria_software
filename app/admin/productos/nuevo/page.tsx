'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Categoria, Marca, ApiResponse, Producto } from '@/types';
import { apiFetch } from '@/lib/api-fetch';

export default function NuevoProductoPage() {
  const router = useRouter();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1); // 1 = info, 2 = imagen
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    nombre: '', descripcion: '', id_categoria: '', id_marca: '', activo: true,
  });
  const [imagenFile, setImagenFile] = useState<File | null>(null);
  const [imagenPreview, setImagenPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const [catRes, marcasRes] = await Promise.all([apiFetch('/api/categorias'), apiFetch('/api/marcas')]);
        const catData: ApiResponse<Categoria[]> = await catRes.json();
        const marcasData: ApiResponse<Marca[]> = await marcasRes.json();
        if (catData.success && catData.data) setCategorias(catData.data);
        if (marcasData.success && marcasData.data) setMarcas(marcasData.data);
      } catch { setError('Error al cargar datos'); }
    }
    fetchData();
  }, []);

  const handleFile = (file: File) => {
    setImagenFile(file);
    setImagenPreview(URL.createObjectURL(file));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) handleFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (!formData.nombre || !formData.id_categoria || !formData.id_marca) {
      setError('Nombre, categoría y marca son requeridos'); return;
    }
    setIsLoading(true);
    try {
      const prodRes = await apiFetch('/api/productos', {
        method: 'POST',
        body: JSON.stringify({
          nombre: formData.nombre,
          descripcion: formData.descripcion || null,
          id_categoria: Number(formData.id_categoria),
          id_marca: Number(formData.id_marca),
          activo: formData.activo,
        }),
      });
      const prodData: ApiResponse<Producto> = await prodRes.json();
      if (!prodData.success || !prodData.data) { setError(prodData.error || 'Error al crear el producto'); return; }
      const productoId = prodData.data.id;
      if (imagenFile) {
        const form = new FormData();
        form.append('file', imagenFile); form.append('folder', 'productos');
        const token = localStorage.getItem('token');
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          headers: token ? { 'Authorization': `Bearer ${token}` } : {},
          body: form,
        });
        const uploadData: ApiResponse<{ url: string; publicId: string }> = await uploadRes.json();
        if (uploadData.success && uploadData.data) {
          await apiFetch('/api/productos', {
            method: 'PUT',
            body: JSON.stringify({ id: productoId, imagen_url: uploadData.data.url, cloudinary_public_id: uploadData.data.publicId }),
          });
        }
      }
      router.push('/admin/productos');
    } catch (err) {
      console.error(err); setError('Error al crear el producto');
    } finally { setIsLoading(false); }
  };

  const steps = [
    { n: 1, label: 'Información básica', icon: 'M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z' },
    { n: 2, label: 'Imagen del producto', icon: 'm2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z' },
  ];

  return (
    <div className="mx-auto max-w-2xl pb-12">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Link href="/admin/productos" className="btn-icon">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Nuevo producto</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>Agrega un nuevo producto al catálogo de TecnoWorld</p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-0 mb-8">
        {steps.map((s, i) => (
          <div key={s.n} className="flex items-center flex-1">
            <button
              type="button"
              onClick={() => s.n < step || (s.n === 2 && formData.nombre) ? setStep(s.n) : null}
              className="flex items-center gap-2.5 group"
            >
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all"
                style={step >= s.n
                  ? { backgroundColor: 'var(--blue)', color: '#fff', boxShadow: '0 0 0 4px var(--blue-light)' }
                  : { backgroundColor: 'var(--bg-secondary)', color: 'var(--text-muted)', border: '2px solid var(--border)' }
                }
              >
                {step > s.n ? (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="h-3.5 w-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                ) : s.n}
              </div>
              <span className="text-sm font-medium hidden sm:block" style={{ color: step >= s.n ? 'var(--text)' : 'var(--text-muted)' }}>
                {s.label}
              </span>
            </button>
            {i < steps.length - 1 && (
              <div className="flex-1 mx-3 h-px" style={{ backgroundColor: step > s.n ? 'var(--blue)' : 'var(--border)' }} />
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm" style={{ backgroundColor: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid var(--danger)' }}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4 shrink-0">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
            </svg>
            {error}
          </div>
        )}

        {/* STEP 1 — Información básica */}
        {step === 1 && (
          <div className="card p-6 space-y-5">
            <div className="flex items-center gap-3 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: 'var(--blue-light)' }}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="var(--blue)" className="h-4 w-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z" />
                </svg>
              </div>
              <div>
                <h2 className="text-sm font-semibold" style={{ color: 'var(--text)' }}>Información básica</h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Datos principales del producto</p>
              </div>
            </div>

            <div>
              <label htmlFor="nombre" className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
                Nombre del producto <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <input
                id="nombre" type="text" required value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                className="input"
                placeholder="Ej: Samsung Galaxy S25 Ultra"
              />
            </div>

            <div>
              <label htmlFor="descripcion" className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
                Descripción
              </label>
              <textarea
                id="descripcion" rows={4} value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                className="input resize-none"
                placeholder="Describe las características principales del producto..."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="id_categoria" className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Categoría <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <select id="id_categoria" required value={formData.id_categoria}
                  onChange={(e) => setFormData({ ...formData, id_categoria: e.target.value })}
                  className="select">
                  <option value="">Seleccionar categoría</option>
                  {categorias.map((cat) => <option key={cat.id} value={cat.id}>{cat.nombre}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="id_marca" className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Marca <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <select id="id_marca" required value={formData.id_marca}
                  onChange={(e) => setFormData({ ...formData, id_marca: e.target.value })}
                  className="select">
                  <option value="">Seleccionar marca</option>
                  {marcas.map((marca) => <option key={marca.id} value={marca.id}>{marca.nombre}</option>)}
                </select>
              </div>
            </div>

            {/* Toggle activo */}
            <div
              className="flex items-center justify-between rounded-xl p-4 cursor-pointer transition-all"
              style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
              onClick={() => setFormData({ ...formData, activo: !formData.activo })}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: formData.activo ? 'var(--success-bg)' : 'var(--bg-secondary)' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={formData.activo ? 'var(--success)' : 'var(--text-muted)'} className="h-4 w-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 1 1 9 0v3.75M3.75 21.75h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H3.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>Producto activo</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Visible en la tienda para los clientes</p>
                </div>
              </div>
              <div
                className="relative h-6 w-11 rounded-full transition-colors duration-200"
                style={{ backgroundColor: formData.activo ? 'var(--blue)' : 'var(--border)' }}
              >
                <div
                  className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200"
                  style={{ transform: formData.activo ? 'translateX(20px)' : 'translateX(2px)' }}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Link href="/admin/productos" className="btn-secondary flex-1 text-center py-2.5">Cancelar</Link>
              <button
                type="button"
                onClick={() => {
                  if (!formData.nombre || !formData.id_categoria || !formData.id_marca) {
                    setError('Nombre, categoría y marca son requeridos'); return;
                  }
                  setError(''); setStep(2);
                }}
                className="btn-primary flex-1 py-2.5"
              >
                Siguiente
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* STEP 2 — Imagen */}
        {step === 2 && (
          <div className="card p-6 space-y-5">
            <div className="flex items-center gap-3 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: 'var(--blue-light)' }}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="var(--blue)" className="h-4 w-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                </svg>
              </div>
              <div>
                <h2 className="text-sm font-semibold" style={{ color: 'var(--text)' }}>Imagen del producto</h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Se sube a Cloudinary automáticamente</p>
              </div>
            </div>

            {/* Drop zone */}
            <div
              className="relative rounded-2xl transition-all duration-200 cursor-pointer"
              style={{
                border: `2px dashed ${dragOver ? 'var(--blue)' : imagenPreview ? 'var(--success)' : 'var(--border)'}`,
                backgroundColor: dragOver ? 'var(--blue-light)' : 'var(--bg-secondary)',
                minHeight: 220,
              }}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
              />
              {imagenPreview ? (
                <div className="flex flex-col items-center justify-center p-6 gap-4">
                  <div className="relative">
                    <img
                      src={imagenPreview} alt="Preview"
                      className="h-40 w-40 rounded-2xl object-contain shadow-lg"
                      style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', padding: 8 }}
                    />
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setImagenFile(null); setImagenPreview(null); }}
                      className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full text-white text-xs shadow"
                      style={{ backgroundColor: 'var(--danger)' }}
                    >✕</button>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold" style={{ color: 'var(--success)' }}>✓ Imagen seleccionada</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{imagenFile?.name}</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Haz clic para cambiar</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-10 gap-3 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="var(--text-muted)" className="h-8 w-8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
                      {dragOver ? 'Suelta la imagen aquí' : 'Arrastra una imagen o haz clic'}
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>JPEG, PNG o WebP — máx. 5MB</p>
                  </div>
                  <span className="btn-secondary text-xs px-4 py-2 pointer-events-none">Seleccionar archivo</span>
                </div>
              )}
            </div>

            {/* Resumen del producto */}
            <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>Resumen del producto</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Nombre</span>
                  <p className="font-semibold truncate" style={{ color: 'var(--text)' }}>{formData.nombre}</p>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Estado</span>
                  <p>
                    <span className={formData.activo ? 'badge badge-success' : 'badge badge-muted'}>
                      {formData.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </p>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Categoría</span>
                  <p className="font-semibold" style={{ color: 'var(--text)' }}>
                    {categorias.find(c => String(c.id) === formData.id_categoria)?.nombre || '—'}
                  </p>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Marca</span>
                  <p className="font-semibold" style={{ color: 'var(--text)' }}>
                    {marcas.find(m => String(m.id) === formData.id_marca)?.nombre || '—'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1 py-2.5">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                </svg>
                Atrás
              </button>
              <button type="submit" disabled={isLoading} className="btn-primary flex-1 py-2.5">
                {isLoading ? (
                  <><span className="spinner h-4 w-4 border-2" />Creando...</>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                    Crear producto
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
