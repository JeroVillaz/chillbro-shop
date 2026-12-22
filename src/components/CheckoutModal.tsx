import { useEffect, useState, type FormEvent } from 'react'
import { CheckCircle2, MessageCircle, Store, Truck, X } from 'lucide-react'
import { FREE_SHIPPING_THRESHOLD, PRODUCTS, formatARS } from '../data/products'
import { useCartStore } from '../store/useCartStore'
import type { CartItem } from '../types/store'

interface CheckoutModalProps {
  onClose: () => void
}

type DeliveryMethod = 'envio' | 'retiro'
type PaymentMethod = 'transferencia' | 'mercadopago' | 'efectivo'

interface ShippingEstimate {
  cost: number
  label: string
  eta: string
}

interface ConfirmedOrder {
  orderNumber: string
  customerName: string
  email: string
  phone: string
  deliveryMethod: DeliveryMethod
  address: string
  city: string
  postalCode: string
  paymentMethod: PaymentMethod
  items: CartItem[]
  subtotal: number
  shippingCost: number
  shippingLabel: string
  total: number
}

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  transferencia: 'Transferencia bancaria (demo)',
  mercadopago: 'Mercado Pago (simulado)',
  efectivo: 'Efectivo al retirar (demo)',
}

// Tarifas ficticias orientativas según primer dígito del CP argentino (4 dígitos)
function calculateShipping(
  deliveryMethod: DeliveryMethod,
  postalCode: string,
  subtotal: number
): ShippingEstimate | null {
  if (deliveryMethod === 'retiro') {
    return {
      cost: 0,
      label: 'Retiro en punto de entrega',
      eta: 'A coordinar',
    }
  }

  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    return {
      cost: 0,
      label: 'Envío gratis aplicado',
      eta: '3 a 5 días hábiles',
    }
  }

  const digits = postalCode.replace(/\D/g, '')
  if (digits.length !== 4) return null

  if (digits.startsWith('3')) {
    return {
      cost: 4500,
      label: 'Envío regional Litoral (demo)',
      eta: '2 a 3 días hábiles',
    }
  }

  if (digits.startsWith('1') || digits.startsWith('2')) {
    return {
      cost: 6200,
      label: 'Envío centro / AMBA (demo)',
      eta: '3 a 5 días hábiles',
    }
  }

  return {
    cost: 8500,
    label: 'Envío interior del país (demo)',
    eta: '4 a 7 días hábiles',
  }
}

function generateOrderNumber(): string {
  const random = Math.floor(1000 + Math.random() * 9000)
  return `CB26-${random}`
}

function buildWhatsAppUrl(order: ConfirmedOrder): string {
  const deliveryLine =
    order.deliveryMethod === 'retiro'
      ? 'Retiro en punto de entrega (sin cargo)'
      : `${order.address}${order.city ? `, ${order.city}` : ''} (CP ${order.postalCode})`

  const lines = [
    '¡Hola! Armé un pedido de prueba en *ChillBro*',
    '',
    `*Orden:* #${order.orderNumber}`,
    `*Cliente:* ${order.customerName}`,
    `*Email:* ${order.email}`,
    ...(order.phone ? [`*Tel:* ${order.phone}`] : []),
    `*Entrega:* ${deliveryLine}`,
    `*Pago (simulado):* ${PAYMENT_LABELS[order.paymentMethod]}`,
    '',
    '*Detalle:*',
    ...order.items.map(
      (i) =>
        `- ${i.quantity}x ${i.name} (${i.colorName}, talle ${i.size}) — ${formatARS(
          i.price * i.quantity
        )}`
    ),
    '',
    `*Subtotal:* ${formatARS(order.subtotal)}`,
    `*Envío:* ${order.shippingCost === 0 ? 'Gratis' : formatARS(order.shippingCost)}`,
    `*Total:* ${formatARS(order.total)}`,
  ]

  // Sin número fijo: al abrir WhatsApp te deja elegir cualquier chat para probarlo
  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`
}

export default function CheckoutModal({ onClose }: CheckoutModalProps) {
  const items = useCartStore((s) => s.items)
  const clearCart = useCartStore((s) => s.clearCart)

  const [customerName, setCustomerName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('envio')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('transferencia')
  const [error, setError] = useState('')
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null)

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0)
  const shipping = calculateShipping(deliveryMethod, postalCode, subtotal)
  const shippingCost = shipping?.cost ?? 0
  const total = subtotal + shippingCost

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

  const handleDeliveryChange = (next: DeliveryMethod) => {
    setDeliveryMethod(next)
    setError('')
    if (next === 'envio' && paymentMethod === 'efectivo') {
      setPaymentMethod('transferencia')
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (items.length === 0) return

    if (!customerName.trim()) {
      setError('Ingresá tu nombre y apellido.')
      return
    }

    if (!email.trim() || !email.includes('@')) {
      setError('Ingresá un email válido.')
      return
    }

    if (deliveryMethod === 'envio') {
      if (!address.trim()) {
        setError('Ingresá una dirección de entrega.')
        return
      }
      if (!shipping) {
        setError('Ingresá un código postal de 4 dígitos para calcular el envío.')
        return
      }
    }

    const orderSnapshot: ConfirmedOrder = {
      orderNumber: generateOrderNumber(),
      customerName: customerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      deliveryMethod,
      address: address.trim(),
      city: city.trim(),
      postalCode: postalCode.replace(/\D/g, ''),
      paymentMethod,
      items: [...items],
      subtotal,
      shippingCost,
      shippingLabel: shipping?.label ?? 'Retiro en punto de entrega',
      total,
    }

    setConfirmedOrder(orderSnapshot)
    clearCart()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-grafito/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-grafito/10 bg-arena shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar checkout"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-arena/90 text-grafito transition hover:bg-piedra"
        >
          <X className="h-5 w-5" />
        </button>

        {confirmedOrder ? (
          <div className="mx-auto flex max-w-xl flex-col items-center gap-5 p-8 text-center">
            <CheckCircle2 className="h-14 w-14 text-oceano" />

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-terracota">
                Pedido simulado confirmado
              </p>
              <h2
                id="checkout-title"
                className="mt-1 font-display text-3xl font-semibold text-oceano"
              >
                Orden #{confirmedOrder.orderNumber}
              </h2>
              <p className="mt-2 text-sm text-grafito/75">
                Gracias, <strong>{confirmedOrder.customerName}</strong>. Este flujo es de prueba:
                no se realizó ningún cobro real.
              </p>
            </div>

            <div className="w-full space-y-2 rounded-xl border border-grafito/10 bg-piedra/60 p-4 text-left text-sm">
              {confirmedOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.colorName}-${item.size}`}
                  className="flex items-baseline justify-between gap-3"
                >
                  <span className="text-grafito/85">
                    {item.quantity}x {item.name}{' '}
                    <span className="text-xs text-grafito/55">
                      ({item.colorName}, {item.size})
                    </span>
                  </span>
                  <span className="font-semibold text-grafito">
                    {formatARS(item.price * item.quantity)}
                  </span>
                </div>
              ))}

              <div className="space-y-1 border-t border-grafito/10 pt-2 text-xs text-grafito/70">
                <div className="flex justify-between">
                  <span>{confirmedOrder.shippingLabel}</span>
                  <span>
                    {confirmedOrder.shippingCost === 0
                      ? 'Gratis'
                      : formatARS(confirmedOrder.shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-grafito">
                  <span>Total</span>
                  <span>{formatARS(confirmedOrder.total)}</span>
                </div>
              </div>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row">
              <a
                href={buildWhatsAppUrl(confirmedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-oceano px-5 py-3 text-sm font-semibold text-arena transition hover:bg-oceano/90"
              >
                <MessageCircle className="h-4 w-4" />
                Enviar resumen por WhatsApp
              </a>

              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-grafito/20 bg-arena px-5 py-3 text-sm font-semibold text-grafito transition hover:bg-piedra"
              >
                Volver a la tienda
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-4 p-10 text-center">
            <h2 id="checkout-title" className="font-display text-2xl font-semibold text-oceano">
              No hay prendas en el carrito
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-oceano px-5 py-2.5 text-sm font-semibold text-arena"
            >
              Volver al catálogo
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5">
            {/* Columna izquierda: datos */}
            <div className="space-y-6 p-6 md:col-span-3 md:p-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-terracota">
                  Simulación de compra
                </p>
                <h2
                  id="checkout-title"
                  className="mt-1 font-display text-2xl font-semibold text-oceano"
                >
                  Finalizar pedido
                </h2>
              </div>

              {/* Contacto */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-grafito/60">
                  Tus datos
                </h3>

                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nombre y apellido"
                  className="w-full rounded-lg border border-grafito/15 bg-piedra/50 px-3.5 py-2.5 text-sm text-grafito placeholder:text-grafito/45 focus:border-oceano focus:outline-none"
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@email.com"
                    className="w-full rounded-lg border border-grafito/15 bg-piedra/50 px-3.5 py-2.5 text-sm text-grafito placeholder:text-grafito/45 focus:border-oceano focus:outline-none"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Teléfono (opcional)"
                    className="w-full rounded-lg border border-grafito/15 bg-piedra/50 px-3.5 py-2.5 text-sm text-grafito placeholder:text-grafito/45 focus:border-oceano focus:outline-none"
                  />
                </div>
              </div>

              {/* Entrega */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-grafito/60">
                  Entrega
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleDeliveryChange('envio')}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                      deliveryMethod === 'envio'
                        ? 'border-oceano bg-oceano text-arena'
                        : 'border-grafito/15 bg-piedra/40 text-grafito hover:border-oceano'
                    }`}
                  >
                    <Truck className="h-4 w-4" />
                    Envío a domicilio
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeliveryChange('retiro')}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                      deliveryMethod === 'retiro'
                        ? 'border-oceano bg-oceano text-arena'
                        : 'border-grafito/15 bg-piedra/40 text-grafito hover:border-oceano'
                    }`}
                  >
                    <Store className="h-4 w-4" />
                    Retiro gratis
                  </button>
                </div>

                {deliveryMethod === 'envio' && (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Dirección (calle, altura, piso/depto)"
                      className="w-full rounded-lg border border-grafito/15 bg-piedra/50 px-3.5 py-2.5 text-sm text-grafito placeholder:text-grafito/45 focus:border-oceano focus:outline-none"
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Ciudad (opcional)"
                        className="w-full rounded-lg border border-grafito/15 bg-piedra/50 px-3.5 py-2.5 text-sm text-grafito placeholder:text-grafito/45 focus:border-oceano focus:outline-none"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={postalCode}
                        onChange={(e) =>
                          setPostalCode(e.target.value.replace(/\D/g, '').slice(0, 4))
                        }
                        placeholder="Código postal (4 dígitos, ej: 3000)"
                        className="w-full rounded-lg border border-grafito/15 bg-piedra/50 px-3.5 py-2.5 text-sm text-grafito placeholder:text-grafito/45 focus:border-oceano focus:outline-none"
                      />
                    </div>

                    {shipping && (
                      <p className="rounded-lg bg-piedra px-3 py-2 text-xs text-grafito/80">
                        <strong>{shipping.label}:</strong>{' '}
                        {shipping.cost === 0 ? 'Gratis' : formatARS(shipping.cost)} ·{' '}
                        {shipping.eta}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Pago simulado */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-grafito/60">
                  Medio de pago (simulado)
                </h3>

                <div className="space-y-2">
                  {(
                    [
                      { value: 'transferencia', show: true },
                      { value: 'mercadopago', show: true },
                      { value: 'efectivo', show: deliveryMethod === 'retiro' },
                    ] as { value: PaymentMethod; show: boolean }[]
                  )
                    .filter((opt) => opt.show)
                    .map((opt) => (
                      <label
                        key={opt.value}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
                          paymentMethod === opt.value
                            ? 'border-oceano bg-piedra/80 text-grafito'
                            : 'border-grafito/15 bg-arena text-grafito/80 hover:bg-piedra/40'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={opt.value}
                          checked={paymentMethod === opt.value}
                          onChange={() => setPaymentMethod(opt.value)}
                          className="accent-oceano"
                        />
                        {PAYMENT_LABELS[opt.value]}
                      </label>
                    ))}
                </div>
              </div>

              {error && (
                <p className="rounded-lg bg-terracota/10 px-3.5 py-2 text-xs font-semibold text-terracota">
                  {error}
                </p>
              )}
            </div>

            {/* Columna derecha: resumen */}
            <div className="flex flex-col justify-between gap-6 border-t border-grafito/10 bg-piedra/55 p-6 md:col-span-2 md:border-t-0 md:border-l md:p-8">
              <div className="space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-grafito/60">
                  Resumen del pedido
                </h3>

                <ul className="max-h-64 space-y-3 overflow-y-auto pr-1">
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
                        className="flex items-center gap-3"
                      >
                        <div
                          className="h-14 w-11 shrink-0 overflow-hidden rounded-md border border-grafito/10"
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
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-grafito">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-grafito/60">
                            {item.quantity}x · {item.colorName} · Talle {item.size}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-grafito">
                          {formatARS(item.price * item.quantity)}
                        </span>
                      </li>
                    )
                  })}
                </ul>

                <div className="space-y-2 border-t border-grafito/10 pt-4 text-sm">
                  <div className="flex justify-between text-grafito/75">
                    <span>Subtotal</span>
                    <span>{formatARS(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-grafito/75">
                    <span>Envío</span>
                    <span>
                      {deliveryMethod === 'envio' && !shipping
                        ? 'Ingresá tu CP'
                        : shippingCost === 0
                          ? 'Gratis'
                          : formatARS(shippingCost)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-grafito/10 pt-2 text-lg font-bold text-grafito">
                    <span>Total</span>
                    <span>{formatARS(total)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="submit"
                  className="w-full rounded-xl bg-oceano px-5 py-3.5 text-sm font-semibold text-arena transition hover:bg-oceano/90"
                >
                  Confirmar pedido de prueba
                </button>
                <p className="text-center text-[11px] text-grafito/55">
                  No se efectúa ningún pago real.
                </p>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}