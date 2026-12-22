import { ArrowUp } from 'lucide-react'
import { CATEGORIES } from '../data/products'
import type { Category } from '../types/store'

interface FooterProps {
  onSelectCategory: (category: Category | 'todo') => void
  onOpenCart: () => void
}

export default function Footer({ onSelectCategory, onOpenCart }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="mt-16 border-t border-grafito/10 bg-piedra/60">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
          {/* Identidad */}
          <div className="flex flex-col items-start gap-3">
            <img
              src="/images/logo-cb-circle.png"
              alt="CB"
              className="h-14 w-14 object-contain mix-blend-multiply"
            />
            <div>
              <p className="font-display text-lg font-semibold text-oceano">
                ChillBro
              </p>
              <p className="mt-1 text-xs leading-relaxed text-grafito/70">
                Surf &amp; Goods · Cápsula 01 (CB26).
                <br />
                Indumentaria pensada para el verano y la vida cerca del agua.
              </p>
            </div>
          </div>

          {/* Navegación rápida */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-grafito/60">
              Catálogo
            </h3>
            <ul className="space-y-2 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.value}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.value)}
                    className="cursor-pointer text-grafito/80 transition hover:text-oceano"
                  >
                    {cat.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="cursor-pointer text-grafito/80 transition hover:text-oceano"
                >
                  Ver carrito
                </button>
              </li>
            </ul>
          </div>

          {/* Info de la demo */}
          <div className="flex flex-col items-start justify-between gap-4">
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-grafito/60">
                Sobre esta tienda
              </h3>
              <p className="text-xs leading-relaxed text-grafito/70">
                Proyecto demostrativo sin fines comerciales. Los precios, el stock,
                los costos de envío y los medios de pago son simulados: no se
                procesan compras reales.
              </p>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-grafito/15 bg-arena px-3.5 py-2 text-xs font-semibold text-grafito transition hover:border-oceano hover:text-oceano"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              Volver arriba
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-grafito/10 pt-5 text-xs text-grafito/55 sm:flex-row">
          <p>© 2026 ChillBro · by vz</p>
          <p>Hecho con React, Vite y Tailwind</p>
        </div>
      </div>
    </footer>
  )
}