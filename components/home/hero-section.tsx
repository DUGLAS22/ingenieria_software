import Link from 'next/link';

export function HeroSection() {
  return (
    <section style={{ backgroundColor: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <div className="text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold mb-6" style={{ backgroundColor: 'var(--blue-light)', color: 'var(--blue)', border: '1px solid var(--blue-muted)' }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--blue)' }} />
            Tecnología de calidad para Honduras
          </div>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl" style={{ color: 'var(--text)' }}>
            <span className="block">Tu tienda de</span>
            <span className="block mt-1" style={{ color: 'var(--blue)' }}>tecnología online</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg" style={{ color: 'var(--text-muted)' }}>
            Descubre nuestra selección de productos tecnológicos cuidadosamente elegidos.
            Compra en línea con envío a todo Honduras o visítanos en nuestras tiendas físicas.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/productos" className="btn-primary px-8 py-3 w-full sm:w-auto">
              Ver productos
            </Link>
            <Link
              href="/tiendas"
              className="btn-secondary px-8 py-3 w-full sm:w-auto"
            >
              Encontrar tienda
            </Link>
          </div>

          {/* Stats row */}
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
            {[
              { value: '500+', label: 'Productos' },
              { value: '5', label: 'Tiendas' },
              { value: '24/7', label: 'Soporte' },
            ].map(stat => (
              <div key={stat.label}>
                <div className="text-2xl font-bold" style={{ color: 'var(--blue)' }}>{stat.value}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
