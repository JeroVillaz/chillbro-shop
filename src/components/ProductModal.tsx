import { useEffect, useState } from 'react'
import { Ruler, ShoppingBag, X } from 'lucide-react'
import { formatARS } from '../data/products'
import { useCartStore } from '../store/useCartStore'
import type { Category, Product } from '../types/store'

interface ProductModalProps {
  product: Product
  initialColorIndex: number
  onClose: () => void
}

const SIZE_GUIDES: Partial<Record<Category, { headers: string[]; rows: string[][] }>> = {
  remeras: {
    headers: ['Talle', 'Ancho (cm)', 'Largo (cm)'],
    rows: [
      ['S', '54', '70'],
      ['M', '57', '72'],
      ['L', '60', '74'],
      ['XL', '63', '76'],
    ],
  },
  buzos: {
    headers: ['Talle', 'Ancho (cm)', 'Largo (cm)'],
    rows: [
      ['S', '56', '68'],
      ['M', '59', '70'],
      ['L', '62', '72'],
      ['XL', '65', '74'],
    ],
  },
  boardshorts: {
    headers: ['Talle', 'Cintura (cm)', 'Largo (cm)'],
    rows: [
      ['28', '76–79', '43'],
      ['30', '80–83', '44'],
      ['32', '84–87', '45'],
      ['34', '88–91', '46'],
      ['36', '92–95', '47'],
    ],
  },
}

function getFirstAvailableSize(stockBySize: Record<string, number>): string {
  const available = Object.entries(stockBySize).find(([, qty]) => qty > 0)
  return available ? available[0] : ''
}

export default function ProductModal({
  product,
  initialColorIndex,
  onClose,
}: ProductModalProps) {
  const [colorIndex, setColorIndex] = useState(initialColorIndex)
  const [selectedSize, setSelectedSize] = useState(() =>
    getFirstAvailableSize(product.variants[initialColorIndex].stockBySize)
  )
  const [showSizeGuide, setShowSizeGuide] = useState(false)

  const cartItems = useCartStore((s) => s.items)
  const addItem = useCartStore((s) => s.addItem)

  const variant = product.variants[colorIndex]
  const previewImage = variant.images[0]
  const sizes = Object.keys(variant.stockBySize)
  const totalStockForSize = selectedSize ? (variant.stockBySize[selectedSize] ?? 0) : 0

  const alreadyInCart =
    cartItems.find(
      (i) =>
        i.productId === product.id &&
        i.colorName === variant.colorName &&
        i.size === selectedSize
    )?.quantity ?? 0

  const remainingStock = Math.max(0, totalStockForSize - alreadyInCart)
  const sizeGuide = SIZE_GUIDES[product.category]

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  const handleSelectColor = (idx: number) => {
    setColorIndex(idx)
    const nextStock = product.variants[idx].stockBySize
    if (selectedSize && (nextStock[selectedSize] ?? 0) > 0) return
    setSelectedSize(getFirstAvailableSize(nextStock))
  }

  const handleAddToCart = () => {
    if (!selectedSize || remainingStock <= 0) return
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      colorName: variant.colorName,
      size: selectedSize,
      image: previewImage ?? '',
      maxStock: totalStockForSize,
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-grafito/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
    >
      <div
        className="relative grid max-h-[90vh] w-full max-w-3xl grid-cols-1 overflow-y-auto rounded-2xl border border-grafito/10 bg-arena shadow-xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle"
          className="absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-arena/90 text-grafito transition hover:bg-piedra"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Foto de la prenda o fondo de color si no hay imagen */}
        <div
          className="relative flex aspect-[3/4] items-end justify-between overflow-hidden p-5 transition-colors duration-300 md:aspect-auto md:min-h-[420px]"
          style={{ backgroundColor: variant.colorHex }}
        >
          {previewImage && (
            <img
              src={previewImage}
              alt={`${product.name} - ${variant.colorName}`}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          )}

          {product.badge && (
            <span
              className={`absolute top-4 left-4 z-10 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                product.badge === 'nuevo'
                  ? 'bg-oceano text-arena'
                  : 'bg-terracota text-arena'
              }`}
            >
              {product.badge === 'nuevo' ? 'Nuevo' : 'Últimas'}
            </span>
          )}

          <span className="relative z-10 rounded-full bg-arena/90 px-3 py-1 text-xs font-medium text-grafito backdrop-blur-sm">
            {variant.colorName}
          </span>
        </div>

        {/* Información y selectores */}
        <div className="flex flex-col justify-between gap-6 p-6">
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-grafito/50">
                {product.category}
              </p>
              <h2
                id="modal-product-title"
                className="mt-1 font-display text-2xl font-semibold text-oceano"
              >
                {product.name}
              </h2>
              <p className="mt-1 text-xl font-bold text-grafito">
                {formatARS(product.price)}
              </p>
            </div>

            <p className="text-sm leading-relaxed text-grafito/80">
              {product.description}
            </p>

            {/* Color */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-grafito/60">
                Color: <span className="text-grafito">{variant.colorName}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v, idx) => (
                  <button
                    key={v.colorName}
                    type="button"
                    onClick={() => handleSelectColor(idx)}
                    title={v.colorName}
                    aria-label={`Color ${v.colorName}`}
                    className={`h-7 w-7 rounded-full border transition ${
                      idx === colorIndex
                        ? 'border-grafito ring-2 ring-grafito/25 ring-offset-2 ring-offset-arena'
                        : 'border-grafito/25 hover:scale-110'
                    }`}
                    style={{ backgroundColor: v.colorHex }}
                  />
                ))}
              </div>
            </div>

            {/* Talle */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-grafito/60">
                  Talle
                </p>
                {sizeGuide && (
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide((prev) => !prev)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-oceano hover:underline"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    {showSizeGuide ? 'Ocultar guía' : 'Guía de talles'}
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const stock = variant.stockBySize[size] ?? 0
                  const outOfStock = stock <= 0
                  const isSelected = selectedSize === size

                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-12 rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                        outOfStock
                          ? 'cursor-not-allowed border-grafito/10 bg-piedra/60 text-grafito/35 line-through'
                          : isSelected
                            ? 'border-oceano bg-oceano text-arena'
                            : 'border-grafito/20 bg-arena text-grafito hover:border-oceano'
                      }`}
                    >
                      {size}
                    </button>
                  )
                })}
              </div>

              {selectedSize && (
                <p className="mt-2 text-xs text-grafito/65">
                  {totalStockForSize === 0
                    ? 'Sin stock en este talle.'
                    : remainingStock === 0
                      ? `Ya tenés las ${totalStockForSize} unidades disponibles en el carrito.`
                      : totalStockForSize <= 2
                        ? `¡Quedan ${remainingStock} ${remainingStock === 1 ? 'unidad' : 'unidades'} disponibles!`
                        : `Stock disponible: ${remainingStock} unidades`}
                </p>
              )}

              {showSizeGuide && sizeGuide && (
                <div className="mt-3 overflow-hidden rounded-xl border border-grafito/10 bg-piedra/70">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-piedra text-grafito/70">
                      <tr>
                        {sizeGuide.headers.map((h) => (
                          <th key={h} className="px-3 py-2 font-semibold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sizeGuide.rows.map((row) => (
                        <tr key={row[0]} className="border-t border-grafito/10">
                          {row.map((cell, idx) => (
                            <td
                              key={`${row[0]}-${idx}`}
                              className={`px-3 py-1.5 ${idx === 0 ? 'font-semibold' : 'text-grafito/80'}`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="border-t border-grafito/10 px-3 py-1.5 text-[11px] text-grafito/55">
                    Medidas aproximadas tomadas en plano, solo de referencia.
                  </p>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={!selectedSize || remainingStock <= 0}
            onClick={handleAddToCart}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-oceano px-5 py-3.5 text-sm font-semibold text-arena transition hover:bg-oceano/90 disabled:cursor-not-allowed disabled:bg-grafito/20 disabled:text-grafito/50"
          >
            <ShoppingBag className="h-4 w-4" />
            {totalStockForSize === 0
              ? 'Sin stock'
              : remainingStock === 0
                ? 'Stock máximo en carrito'
                : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </div>
  )
}