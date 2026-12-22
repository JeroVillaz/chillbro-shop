import type { Category, Product } from '../types/store'

export const FREE_SHIPPING_THRESHOLD = 95000

export const CATEGORIES: { value: Category | 'todo'; label: string }[] = [
  { value: 'todo', label: 'Todo' },
  { value: 'remeras', label: 'Remeras' },
  { value: 'boardshorts', label: 'Boardshorts' },
  { value: 'buzos', label: 'Buzos' },
  { value: 'accesorios', label: 'Accesorios' },
]

export const PRODUCTS: Product[] = [
  {
    id: 'cb-01',
    slug: 'remera-chillbro-01',
    name: 'Remera Oversize ChillBro 01',
    category: 'remeras',
    price: 32000,
    description:
      'Algodón jersey 24/1 peinado, corte boxy relajado y estampa trasera retro a tres tintas. Edición CB26.',
    badge: 'nuevo',
    variants: [
      {
        colorName: 'Crudo',
        colorHex: '#EAE3D2',
        images: ['/images/remera-chillbro-01.jpg'],
        stockBySize: { S: 4, M: 6, L: 3, XL: 2 },
      },
      {
        colorName: 'Verde musgo',
        colorHex: '#4E6351',
        images: [],
        stockBySize: { S: 2, M: 0, L: 4, XL: 1 },
      },
    ],
  },
  {
    id: 'cb-02',
    slug: 'remera-flat-day',
    name: 'Remera Oversize Flat Day',
    category: 'remeras',
    price: 34000,
    description:
      'Teñido lavado estilo vintage, cuello grueso y gráfico minimalista en el pecho con firma vz.',
    variants: [
      {
        colorName: 'Negro lavado',
        colorHex: '#2E302E',
        images: ['/images/remera-flat-day.jpg'],
        stockBySize: { S: 3, M: 5, L: 4, XL: 0 },
      },
      {
        colorName: 'Arena',
        colorHex: '#D8CBB8',
        images: [],
        stockBySize: { S: 2, M: 4, L: 2, XL: 3 },
      },
    ],
  },
  {
    id: 'cb-03',
    slug: 'musculosa-cb-club',
    name: 'Musculosa CB Club',
    category: 'remeras',
    price: 26000,
    description:
      'Sisa amplia y tela fresca de gramaje medio para playa, pileta o tardes de calor.',
    variants: [
      {
        colorName: 'Blanco tiza',
        colorHex: '#F7F5F0',
        images: ['/images/musculosa-cb-club.jpg'],
        stockBySize: { S: 5, M: 4, L: 3, XL: 2 },
      },
      {
        colorName: 'Celeste lavado',
        colorHex: '#8FB0C2',
        images: [],
        stockBySize: { S: 2, M: 3, L: 0, XL: 2 },
      },
    ],
  },
  {
    id: 'cb-04',
    slug: 'boardshort-orilla-17',
    name: 'Boardshort Orilla 17"',
    category: 'boardshorts',
    price: 48000,
    description:
      'Microfibra de secado rápido con cintura elastizada, cordón al tono y largo por encima de la rodilla.',
    badge: 'ultimas',
    variants: [
      {
        colorName: 'Terracota',
        colorHex: '#C85A32',
        images: ['/images/boardshort-orilla-17.jpg'],
        stockBySize: { '28': 2, '30': 4, '32': 3, '34': 1, '36': 0 },
      },
      {
        colorName: 'Azul petróleo',
        colorHex: '#1B4965',
        images: [],
        stockBySize: { '28': 1, '30': 3, '32': 2, '34': 2, '36': 1 },
      },
      {
        colorName: 'Arena',
        colorHex: '#CBBBA0',
        images: [],
        stockBySize: { '28': 3, '30': 2, '32': 0, '34': 1, '36': 2 },
      },
    ],
  },
  {
    id: 'cb-05',
    slug: 'boardshort-marea-larga-19',
    name: 'Boardshort Marea Larga 19"',
    category: 'boardshorts',
    price: 52000,
    description:
      'Tejido 4-way stretch con recortes bicolores retro y bolsillo trasero con tapa.',
    variants: [
      {
        colorName: 'Oliva / Crudo',
        colorHex: '#636B50',
        images: ['/images/boardshort-marea-larga-19.jpg'],
        stockBySize: { '28': 2, '30': 3, '32': 5, '34': 3, '36': 2 },
      },
      {
        colorName: 'Grafito / Mostaza',
        colorHex: '#3B4042',
        images: [],
        stockBySize: { '28': 1, '30': 2, '32': 4, '34': 2, '36': 1 },
      },
    ],
  },
  {
    id: 'cb-06',
    slug: 'buzo-post-sesion',
    name: 'Buzo Crewneck Post-Sesión',
    category: 'buzos',
    price: 64000,
    description:
      'Frisa pesada sin capucha, calce holgado y bordado circular CB pequeño en el pecho.',
    badge: 'nuevo',
    variants: [
      {
        colorName: 'Gris melange',
        colorHex: '#9E9E99',
        images: ['/images/buzo-post-sesion.jpg'],
        stockBySize: { S: 3, M: 5, L: 4, XL: 2 },
      },
      {
        colorName: 'Azul marino',
        colorHex: '#1D3342',
        images: [],
        stockBySize: { S: 2, M: 3, L: 3, XL: 2 },
      },
    ],
  },
  {
    id: 'cb-07',
    slug: 'gorra-vz-signature',
    name: 'Gorra Dad Hat vz Signature',
    category: 'accesorios',
    price: 22000,
    description:
      'Gabardina esmerilada de 6 paneles, visera curva y hebilla metálica regulable.',
    variants: [
      {
        colorName: 'Crema / Verde',
        colorHex: '#E5DEC9',
        images: ['/images/gorra-vz-signature.jpg'],
        stockBySize: { Único: 8 },
      },
      {
        colorName: 'Negro gastado',
        colorHex: '#333331',
        images: [],
        stockBySize: { Único: 5 },
      },
    ],
  },
  {
    id: 'cb-08',
    slug: 'tote-kit-playa-cb',
    name: 'Tote Bag Kit de Playa CB',
    category: 'accesorios',
    price: 19000,
    description:
      'Lienzo reforzado de algodón crudo con manijas largas y bolsillo interno para llaves o cera.',
    variants: [
      {
        colorName: 'Crudo estampado',
        colorHex: '#EDE6D6',
        images: ['/images/tote-kit-playa-cb.jpg'],
        stockBySize: { Único: 12 },
      },
    ],
  },
]

export const formatARS = (value: number): string =>
  new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(value)