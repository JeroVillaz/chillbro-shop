import { useEffect } from 'react'
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react'
import { FREE_SHIPPING_THRESHOLD, PRODUCTS, formatARS } from '../data/products'
import { useCartStore } from '../store/useCartStore'

interface CartDrawerProps {
  onCheckout: () => void
}

export default function CartDrawer({ onCheckout }: CartDrawerProps) {
  const { items, isOpen, closeCart, updateQuantity, removeItem, clearCart } =
    useCartStore()

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, closeCart])

  if (!isOpen) return null

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0)
  const missingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
  const shippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-grafito/45 backdrop-blur-xs"
      onClick={closeCart}
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-arena shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="flex items-center justify-between border-b border-grafito/10 px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-oceano" />
            <h2 className="font-display text-xl font-semibold text-oceano">
              Tu carrito
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="flex h-9 w-9 items-center justify-center rounded-full text-grafito transition hover:bg-piedra"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Barra de envío gratis */}
        <div className="border-b border-grafito/10 bg-piedra/60 px-6 py-3">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-grafito/80">
            <Truck className="h-4 w-4 text-oceano" />
            {missingForFreeShipping > 0 ? (
              <span>
                Te faltan{' '}
                <strong className="text-grafito">
                  {formatARS(missingForFreeShipping)}
                </strong>{' '}
                para envío gratis
              </span>
            ) : (
              <span className="font-semibold text-oceano">
                ¡Tenés envío gratis en este pedido!
              </span>
            )}
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-arena">
            <div
              className="h-full rounded-full bg-oceano transition-all duration-300"
              style={{ width: `${shippingProgress}%` }}
            />
          </div>
        </div>

        {/* Lista de prendas */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <ShoppingBag className="h-10 w-10 text-grafito/25" />
              <p className="text-sm font-medium text-grafito/60">
                Tu carrito está vacío.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="rounded-lg bg-oceano px-4 py-2 text-sm font-semibold text-arena transition hover:bg-oceano/90"
              >
                Seguir mirando
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => {
                const product = PRODUCTS.find((p) => p.id === item.productId)
                const variant = product?.variants.find(
                  (v) => v.colorName === item.colorName
                )
                const swatchHex = variant?.colorHex ?? '#EBE6DC'
                const imageSrc = variant?.images[0] || item.image

                return (
                  <li
                    key={`${item.productId}-${item.colorName}-${item.size}`}
                    className="flex gap-4 rounded-xl border border-grafito/10 bg-piedra/40 p-3"
                  >
                    <div
                      className="h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-grafito/10"
                      style={{ backgroundColor: swatchHex }}
                    >
                      {imageSrc && (
                        <img
                          src={imageSrc}
                          alt={`${item.name} - ${item.colorName}`}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold leading-snug text-grafito">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-xs text-grafito/60">
                            {item.colorName} · Talle {item.size}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            removeItem(item.productId, item.colorName, item.size)
                          }
                          aria-label={`Quitar ${item.name}`}
                          className="rounded p-1 text-grafito/45 transition hover:bg-arena hover:text-terracota"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center rounded-lg border border-grafito/15 bg-arena">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.colorName, item.size, -1)
                            }
                            aria-label="Restar una unidad"
                            className="p-1.5 text-grafito transition hover:text-oceano"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-7 text-center text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={item.quantity >= item.maxStock}
                            onClick={() =>
                              updateQuantity(item.productId, item.colorName, item.size, 1)
                            }
                            aria-label="Sumar una unidad"
                            className="p-1.5 text-grafito transition hover:text-oceano disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-grafito">
                          {formatARS(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Pie del carrito */}
        {items.length > 0 && (
          <div className="space-y-3 border-t border-grafito/10 bg-arena px-6 py-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-grafito/70">Subtotal</span>
              <span className="text-lg font-bold text-grafito">
                {formatARS(subtotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                closeCart()
                onCheckout()
              }}
              className="w-full rounded-xl bg-oceano px-5 py-3 text-sm font-semibold text-arena transition hover:bg-oceano/90"
            >
              Continuar al checkout
            </button>

            <button
              type="button"
              onClick={clearCart}
              className="w-full py-1 text-xs font-medium text-grafito/55 transition hover:text-terracota"
            >
              Vaciar carrito
            </button>
          </div>
        )}
      </div>
    </div>
  )
}