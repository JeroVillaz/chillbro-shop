export type Category = 'remeras' | 'boardshorts' | 'buzos' | 'accesorios'

export interface ProductVariant {
  colorName: string
  colorHex: string
  images: string[]
  stockBySize: Record<string, number> // ej: { S: 4, M: 0, L: 3 }
}

export interface Product {
  id: string
  slug: string
  name: string
  category: Category
  price: number
  description: string
  badge?: 'nuevo' | 'ultimas'
  variants: ProductVariant[]
}

// Lo vamos a usar en el próximo paso cuando armemos el carrito
export interface CartItem {
  productId: string
  slug: string
  name: string
  price: number
  colorName: string
  size: string
  image: string
  quantity: number
  maxStock: number
}