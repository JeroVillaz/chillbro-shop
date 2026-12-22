import { useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import CartDrawer from './components/CartDrawer'
import CheckoutModal from './components/CheckoutModal'
import Footer from './components/Footer'
import ProductModal from './components/ProductModal'
import { CATEGORIES, PRODUCTS, formatARS } from './data/products'
import { useCartStore } from './store/useCartStore'
import type { Category, Product } from './types/store'

type SortOption = 'destacados' | 'precio-asc' | 'precio-desc'

function ProductCard({
  product,
  onSelect,
}: {
  product: Product
  onSelect: (product: Product, colorIndex: number) => void
}) {
  const [colorIndex, setColorIndex] = useState(0)
  const variant = product.variants[colorIndex]
  const previewImage = variant.images[0]
  const sizes = Object.keys(variant.stockBySize)
  const sizeLabel =
    sizes.length === 1 ? sizes[0] : `${sizes[0]}–${sizes[sizes.length - 1]}`

  return (
    <article className="group flex flex-col">
      {/* Zona cliqueable para abrir el detalle */}
      <button
        type="button"
        onClick={() => onSelect(product, colorIndex)}
        className="relative flex aspect-[3/4] w-full cursor-pointer items-end justify-between overflow-hidden rounded-xl border border-grafito/10 p-4 text-left transition duration-300 group-hover:shadow-md"
        style={{ backgroundColor: variant.colorHex }}
      >
        {previewImage && (
          <img
            src={previewImage}
            alt={`${product.name} - ${variant.colorName}`}
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        )}

        {product.badge && (
          <span
            className={`absolute top-3 left-3 z-10 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${
              product.badge === 'nuevo'
                ? 'bg-oceano text-arena'
                : 'bg-terracota text-arena'
            }`}
          >
            {product.badge === 'nuevo' ? 'Nuevo' : 'Últimas'}
          </span>
        )}

        <span className="relative z-10 rounded-full bg-arena/90 px-2.5 py-1 text-xs font-medium text-grafito backdrop-blur-sm">
          {variant.colorName}
        </span>

        <span className="relative z-10 rounded-full bg-arena/90 px-2.5 py-1 text-xs font-medium text-grafito/80 backdrop-blur-sm">
          {sizeLabel}
        </span>
      </button>

      {/* Info de la prenda */}
      <div className="mt-3 flex flex-1 flex-col justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelect(product, colorIndex)}
          className="cursor-pointer text-left"
        >
          <h2 className="text-sm font-semibold leading-snug text-grafito transition-colors group-hover:text-oceano">
            {product.name}
          </h2>
          <p className="mt-0.5 text-sm font-medium text-grafito/70">
            {formatARS(product.price)}
          </p>
        </button>

        {/* Selector de colores (no abre el modal) */}
        <div className="flex items-center gap-2">
          {product.variants.map((v, idx) => (
            <button
              key={v.colorName}
              type="button"
              onClick={() => setColorIndex(idx)}
              title={v.colorName}
              aria-label={`Color ${v.colorName}`}
              className={`h-5 w-5 rounded-full border transition ${
                idx === colorIndex
                  ? 'border-grafito ring-2 ring-grafito/25 ring-offset-2 ring-offset-arena'
                  : 'border-grafito/25 hover:scale-110'
              }`}
              style={{ backgroundColor: v.colorHex }}
            />
          ))}
        </div>
      </div>
    </article>
  )
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState<Category | 'todo'>('todo')
  const [sortBy, setSortBy] = useState<SortOption>('destacados')
  const [selected, setSelected] = useState<{
    product: Product
    colorIndex: number
  } | null>(null)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)

  const openCart = useCartStore((s) => s.openCart)
  const totalItems = useCartStore((s) =>
    s.items.reduce((acc, item) => acc + item.quantity, 0)
  )

  const handleSelectCategory = (category: Category | 'todo') => {
    setActiveCategory(category)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const filtered =
    activeCategory === 'todo'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeCategory)

  const visibleProducts = [...filtered].sort((a, b) => {
    if (sortBy === 'precio-asc') return a.price - b.price
    if (sortBy === 'precio-desc') return b.price - a.price
    return 0
  })

  const currentLabel =
    activeCategory === 'todo'
      ? 'Cápsula 01'
      : CATEGORIES.find((c) => c.value === activeCategory)?.label

  return (
    <div className="flex min-h-screen flex-col bg-arena text-grafito">
      {/* Barra superior con CHILLBRO centrado y botón de carrito a la derecha */}
      <header className="sticky top-0 z-30 border-b border-grafito/10 bg-arena/95 px-6 py-4 backdrop-blur-sm">
        <div className="relative mx-auto flex max-w-7xl items-center justify-center">
          <button
            type="button"
            onClick={() => handleSelectCategory('todo')}
            aria-label="Ir al inicio"
            className="flex cursor-pointer justify-center"
          >
            <img
              src="/images/logo-chillbro.png"
              alt="ChillBro"
              className="h-11 w-auto max-w-[65%] object-contain mix-blend-multiply sm:h-16 sm:max-w-none md:h-20"
            />
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label="Abrir carrito"
            className="absolute right-0 flex cursor-pointer items-center gap-2 rounded-full border border-grafito/15 bg-piedra px-3.5 py-2 text-sm font-semibold text-grafito transition hover:border-oceano hover:text-oceano"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Carrito</span>
            {totalItems > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-oceano px-1.5 text-xs font-bold text-arena">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Cuerpo principal: columna izquierda + grilla */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-6 py-8 md:flex-row">
        {/* Barra izquierda fija en escritorio */}
        <aside className="flex w-full shrink-0 flex-col items-center md:sticky md:top-32 md:w-56 md:self-start md:items-start">
          <button
            type="button"
            onClick={() => handleSelectCategory('todo')}
            aria-label="Mostrar todo el catálogo"
            className="mb-8 cursor-pointer"
          >
            <img
              src="/images/logo-cb-circle.png"
              alt="CB"
              className="h-32 w-32 object-contain mix-blend-multiply"
            />
          </button>

          <nav className="flex w-full flex-wrap justify-center gap-2 md:flex-col md:items-start">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.value
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => handleSelectCategory(cat.value)}
                  className={`w-auto cursor-pointer rounded-lg px-3.5 py-2 text-sm font-medium transition md:w-full md:text-left ${
                    isActive
                      ? 'bg-oceano text-arena'
                      : 'text-grafito hover:bg-piedra'
                  }`}
                >
                  {cat.label}
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Zona de prendas */}
        <main className="flex-1">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-semibold text-oceano">
                {currentLabel}
              </h1>
              <p className="mt-0.5 text-sm text-grafito/60">
                {visibleProducts.length}{' '}
                {visibleProducts.length === 1 ? 'prenda' : 'prendas'}
              </p>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Ordenar prendas"
              className="rounded-lg border border-grafito/15 bg-piedra px-3 py-2 text-sm font-medium text-grafito focus:border-oceano focus:outline-none"
            >
              <option value="destacados">Ordenar: Destacados</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={(prod, colorIdx) =>
                  setSelected({ product: prod, colorIndex: colorIdx })
                }
              />
            ))}
          </div>
        </main>
      </div>

      {/* Footer */}
      <Footer onSelectCategory={handleSelectCategory} onOpenCart={openCart} />

      {/* Modal de detalle (la key resetea color y talle al cambiar de prenda) */}
      {selected && (
        <ProductModal
          key={`${selected.product.id}-${selected.colorIndex}`}
          product={selected.product}
          initialColorIndex={selected.colorIndex}
          onClose={() => setSelected(null)}
        />
      )}

      {/* Carrito lateral */}
      <CartDrawer onCheckout={() => setIsCheckoutOpen(true)} />

      {/* Checkout simulado */}
      {isCheckoutOpen && (
        <CheckoutModal onClose={() => setIsCheckoutOpen(false)} />
      )}
    </div>
  )
}