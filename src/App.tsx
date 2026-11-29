import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight, Search, Heart, UserRound, ShoppingBag, ShieldCheck,
  Sparkles, SlidersHorizontal, X, Plus, Minus, Trash2, Star,
  Headphones, Shirt, House, Watch, Menu, ChevronDown, Check,
  Bot, Send, MessageCircle, Mic, Camera, Upload
} from 'lucide-react'
import './App.css'
import { supabase } from './lib/supabase'
import { getActiveOffers, type VyntaraOffer } from './lib/vyntaraData'
type Product = {
  id: number; name: string; brand: string; category: string; price: number;
  oldPrice: number; rating: number; reviews: number; tag: string;
  image: string;
  description: string;
  stock: string;
  images?: string[];
  dimensions?: string;
  weight?: string;
  material?: string;
  colour?: string;
  highlights?: string[];
  specifications?: Record<string, string>;
}

type ProductReview = {
  id: number;
  reviewer_name: string;
  review_title: string;
  review_text: string;
  rating: number;
  is_demo: boolean;
  created_at: string;
}

function ProductGallery({ product }: { product: Product }) {
  const images = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : []
  const [activeImage, setActiveImage] = useState(0)

  return (
    <div className="details-gallery">
      {images.length > 0 ? (
        <img
          className="details-image"
          src={images[Math.min(activeImage, images.length - 1)]}
          alt={`${product.name} product view ${activeImage + 1}`}
        />
      ) : (
        <div className="details-image details-image-placeholder">
          <Camera size={38}/>
          <span>Product image not available</span>
        </div>
      )}

      {images.length > 1 ? (
        <div className="details-thumbnails">
          {images.map((image, index) => (
            <button
              type="button"
              key={`${image}-${index}`}
              className={activeImage === index ? 'details-thumbnail active' : 'details-thumbnail'}
              onClick={() => setActiveImage(index)}
              aria-label={`Show product image ${index + 1}`}
            >
              <img src={image} alt={`${product.name} view ${index + 1}`}/>
            </button>
          ))}
        </div>
      ) : (
        <p className="details-gallery-note">
          Additional product angles will appear when verified images are provided.
        </p>
      )}
    </div>
  )
}

const initialProducts: Product[] = [
  { id: 1, name: 'Soundcore Life Q20i Wireless Headphones', brand: 'Anker', category: 'Electronics', price: 2499, oldPrice: 3999, rating: 4.4, reviews: 2841, tag: 'Best value', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=85', description: 'Hybrid active noise cancellation, immersive sound and long battery life for everyday listening.', stock: 'In stock' },
  { id: 2, name: 'Bluetooth Over-Ear Headphones', brand: 'Sony', category: 'Electronics', price: 2890, oldPrice: 3490, rating: 4.3, reviews: 1950, tag: 'Popular', image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=900&q=85', description: 'Comfortable over-ear design with clear audio for music, calls and work.', stock: 'In stock' },
  { id: 3, name: 'Smart Fitness Watch Series 5', brand: 'Noise', category: 'Electronics', price: 1799, oldPrice: 2999, rating: 4.1, reviews: 1320, tag: 'Deal', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=85', description: 'Track daily activity, notifications and workouts with a bright touch display.', stock: 'In stock' },
  { id: 4, name: 'Minimal Everyday Backpack', brand: 'Mokobara', category: 'Accessories', price: 2199, oldPrice: 2799, rating: 4.5, reviews: 642, tag: 'Top rated', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&q=85', description: 'A versatile everyday backpack with organised storage and a clean silhouette.', stock: 'In stock' },
  { id: 5, name: 'Classic Cotton Everyday Shirt', brand: 'H&M', category: 'Fashion', price: 999, oldPrice: 1499, rating: 4.2, reviews: 875, tag: 'Bestseller', image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900&q=85', description: 'A breathable cotton shirt designed for easy everyday styling.', stock: 'In stock' },
  { id: 6, name: 'Modern Ceramic Table Lamp', brand: 'IKEA', category: 'Home & Living', price: 1499, oldPrice: 1999, rating: 4.3, reviews: 418, tag: 'New', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900&q=85', description: 'Warm ambient lighting with a minimal ceramic-inspired design.', stock: 'In stock' },
  { id: 7, name: 'Everyday Running Sneakers', brand: 'Puma', category: 'Fashion', price: 2299, oldPrice: 3299, rating: 4.2, reviews: 1104, tag: 'Popular', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=85', description: 'Lightweight everyday sneakers with a cushioned feel for daily movement.', stock: 'In stock' },
  { id: 8, name: 'Stainless Steel Insulated Bottle', brand: 'Milton', category: 'Home & Living', price: 699, oldPrice: 999, rating: 4.1, reviews: 2060, tag: 'Value pick', image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=900&q=85', description: 'Reusable insulated bottle for carrying drinks on the go.', stock: 'In stock' },
]
type ReviewAnalysis = {
  positive: number
  neutral: number
  negative: number
  summary: string
  pros: string[]
  cons: string[]
  suspicious: string
}

const reviewAnalysis: Record<number, ReviewAnalysis> = {
  1: {
    positive: 78,
    neutral: 14,
    negative: 8,
    summary: 'Customers generally appreciate the sound quality, battery life and value for money.',
    pros: ['Good sound quality', 'Long battery life', 'Comfortable fit'],
    cons: ['Noise cancellation could improve', 'Some users mention fit issues'],
    suspicious: 'Demo pattern check: review distribution appears broadly balanced.'
  },
  2: {
    positive: 74,
    neutral: 17,
    negative: 9,
    summary: 'Customers appreciate the comfortable design and clear audio for calls and music.',
    pros: ['Comfortable ear cushions', 'Clear audio', 'Good everyday performance'],
    cons: ['Some users expect stronger bass', 'Long-term durability feedback varies'],
    suspicious: 'Demo pattern check: no suspicious pattern is demonstrated in this sample.'
  },
  3: {
    positive: 72,
    neutral: 18,
    negative: 10,
    summary: 'Users like the fitness tracking features and convenient notifications.',
    pros: ['Useful activity tracking', 'Attractive display', 'Convenient notifications'],
    cons: ['Battery performance varies', 'Some features may be limited'],
    suspicious: 'Demo pattern check: sample review signals show mixed sentiment.'
  },
  4: {
    positive: 83,
    neutral: 11,
    negative: 6,
    summary: 'Customers appreciate the organised storage and practical everyday design.',
    pros: ['Useful compartments', 'Stylish appearance', 'Everyday versatility'],
    cons: ['Could offer more colour options', 'Price may feel high to some buyers'],
    suspicious: 'Demo pattern check: no suspicious pattern is demonstrated in this sample.'
  },
  5: {
    positive: 76,
    neutral: 15,
    negative: 9,
    summary: 'Customers like the comfortable cotton fabric and simple everyday styling.',
    pros: ['Comfortable fabric', 'Easy to style', 'Good everyday design'],
    cons: ['Sizing feedback varies', 'Some users prefer more colours'],
    suspicious: 'Demo pattern check: sample review signals show mixed sentiment.'
  },
  6: {
    positive: 80,
    neutral: 13,
    negative: 7,
    summary: 'Customers appreciate the warm lighting and minimal design.',
    pros: ['Attractive design', 'Warm ambient light', 'Suitable for different spaces'],
    cons: ['Brightness may not suit everyone', 'Some users want a longer cable'],
    suspicious: 'Demo pattern check: no suspicious pattern is demonstrated in this sample.'
  },
  7: {
    positive: 73,
    neutral: 16,
    negative: 11,
    summary: 'Customers appreciate the lightweight feel and everyday comfort.',
    pros: ['Lightweight design', 'Comfortable cushioning', 'Versatile styling'],
    cons: ['Fit may vary', 'Not designed for every running style'],
    suspicious: 'Demo pattern check: sample review signals show mixed sentiment.'
  },
  8: {
    positive: 82,
    neutral: 12,
    negative: 6,
    summary: 'Customers like the reusable design and convenience for carrying drinks.',
    pros: ['Reusable design', 'Convenient to carry', 'Good everyday value'],
    cons: ['Capacity may not suit everyone', 'Cleaning can require extra care'],
    suspicious: 'Demo pattern check: no suspicious pattern is demonstrated in this sample.'
  }
}
const categories = [
  { name: 'All Products', icon: SlidersHorizontal },
  { name: 'Electronics', icon: Headphones },
  { name: 'Fashion', icon: Shirt },
  { name: 'Home & Living', icon: House },
  { name: 'Accessories', icon: Watch },
]
const money = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)
type AssistantMessage = {
  id: number
  role: 'assistant' | 'user'
  text: string
  productIds?: number[]
}

function getShoppingRecommendations(message: string, products: Product[]) {
  const text = message.toLowerCase()

  const budgetMatch = text.match(
    /(?:under|below|less than|within|budget(?: of)?|₹|rs\.?\s*)\s*₹?\s*([\d,]+)/i
  )

  const budget = budgetMatch
    ? Number(budgetMatch[1].replace(/,/g, ''))
    : 10000

  const keywordGroups = [
    {
      words: ['headphone', 'headphones', 'earphone', 'earphones', 'earbud', 'audio', 'music'],
      test: (p: Product) => /headphone|audio/i.test(p.name + ' ' + p.description)
    },
    {
      words: ['watch', 'fitness', 'smartwatch'],
      test: (p: Product) => /watch|fitness/i.test(p.name + ' ' + p.description)
    },
    {
      words: ['backpack', 'bag'],
      test: (p: Product) => /backpack|bag/i.test(p.name)
    },
    {
      words: ['shirt', 'clothes', 'fashion'],
      test: (p: Product) => /shirt/i.test(p.name)
    },
    {
      words: ['shoe', 'shoes', 'sneaker', 'sneakers', 'running'],
      test: (p: Product) => /sneaker|shoe/i.test(p.name)
    },
    {
      words: ['lamp', 'light', 'lighting'],
      test: (p: Product) => /lamp|light/i.test(p.name + ' ' + p.description)
    },
    {
      words: ['bottle', 'water'],
      test: (p: Product) => /bottle/i.test(p.name)
    }
  ]

  const matchedGroup = keywordGroups.find(group =>
    group.words.some(word => text.includes(word))
  )

  let candidates = matchedGroup
    ? products.filter(matchedGroup.test)
    : products

  candidates = candidates.filter(product => product.price <= budget)

  candidates.sort(
    (a, b) => (b.rating - a.rating) || (a.price - b.price)
  )

  return {
    budget,
    matchedGroup,
    results: candidates.slice(0, 3)
  }
}

export default function App() {
    const [products, setProducts] = useState<Product[]>(initialProducts)
  const [vyntaraOffers, setVyntaraOffers] = useState<VyntaraOffer[]>([])

  useEffect(() => {
    getActiveOffers().then(setVyntaraOffers)
  }, [])

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [productReviews, setProductReviews] = useState<ProductReview[]>([])

  useEffect(() => {
    let cancelled = false

    const loadReviews = async () => {
      setProductReviews([])
      if (!selectedProduct) return

      const { data, error } = await supabase
        .from('product_reviews')
        .select('id, reviewer_name, review_title, review_text, rating, is_demo, created_at')
        .eq('product_id', selectedProduct.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Could not load product reviews:', error.message)
        return
      }

      if (!cancelled) setProductReviews((data ?? []) as ProductReview[])
    }

    loadReviews()
    return () => { cancelled = true }
  }, [selectedProduct?.id])

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const { data: categoryRows, error: categoryError } = await supabase
          .from('categories')
          .select('id, name')

        if (categoryError) {
          console.warn('Categories query failed; continuing to load products:', categoryError.message)
        }

        const categoryMap = new Map(
          (categoryRows ?? []).map((c: any) => [Number(c.id), c.name])
        )

        const allRows: any[] = []
        const batchSize = 500

        for (let offset = 0; ; offset += batchSize) {
          const { data, error } = await supabase
            .from('products')
            .select(`
              id, name, brand, category_id, price, old_price,
              rating, reviews, tag, image, description, stock, specifications
            `)
            .eq('is_active', true)
            .order('id', { ascending: true })
            .range(offset, offset + batchSize - 1)

          if (error) throw error

          allRows.push(...(data ?? []))

          if (!data || data.length < batchSize) break
        }

        const categoryImages: Record<string, string> = {
          'Electronics': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700',
          'Fashion': 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700',
          'Beauty & Personal Care': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700',
          'Home & Living': 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=700',
          'Kitchen & Dining': 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=700',
          'Footwear': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700',
          'Sports & Fitness': 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=700',
          'Books & Stationery': 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=700',
          'Grocery & Gourmet': 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=700',
          'Accessories': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700',
          'Baby & Kids': 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=700',
          'Automotive': 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=700',
          'Other': 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700'
        }

        const loadedProducts: Product[] = allRows.map((row: any) => {
          const category = categoryMap.get(Number(row.category_id)) ?? 'Other'

          return {
            id: Number(row.id),
            name: row.name,
            brand: row.brand,
            category,
            price: Number(row.price),
            oldPrice: Number(row.old_price ?? row.price),
            rating: Number(row.rating ?? 0),
            reviews: Number(row.reviews ?? 0),
            tag: row.tag ?? '',
            image: row.image || (row.id
  ? `https://loremflickr.com/700/700/${encodeURIComponent(category)}?lock=${row.id}`
  : categoryImages[category] || categoryImages['Other']),
            description: row.description ?? '',
            stock: row.stock ?? 'Availability unverified',
            specifications: row.specifications ?? {}
          }
        })

        if (loadedProducts.length > 0) {
          setProducts(loadedProducts)
          console.info(`Vyntara loaded ${loadedProducts.length} products.`)
        } else {
          console.error('Supabase returned zero active products.')
          alert('Supabase connected, but returned ZERO active products.')
        }
      } catch (error: any) {
        const message = error?.message || JSON.stringify(error)
        console.error('VYNTARA SUPABASE ERROR:', error)
        alert('PRODUCT LOADING FAILED: ' + message)
      }
    }

    loadProducts()
  }, [])
  const [category, setCategory] = useState('All Products')
  const [query, setQuery] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [voiceLanguage, setVoiceLanguage] = useState('en-IN')
  // Virtual Try-On
const [tryOnImage, setTryOnImage] = useState<string | null>(null)
const [tryOnProductId, setTryOnProductId] = useState(5)
const [tryOnLoading, setTryOnLoading] = useState(false)
const [tryOnResult, setTryOnResult] = useState<string | null>(null)
  const [sort, setSort] = useState('featured')
  const [cart, setCart] = useState<Record<number, number>>({})
  const [wishlist, setWishlist] = useState<number[]>([])
  const [compareIds, setCompareIds] = useState<number[]>([])
  const [compareOpen, setCompareOpen] = useState(false)
  const [shoppingBudget, setShoppingBudget] = useState(3000)
const [budgetInput, setBudgetInput] = useState('3000')
const [budgetProducts, setBudgetProducts] = useState<number[]>([])
// Need-vs-Want Shopping Guardian
const [shoppingPurpose, setShoppingPurpose] = useState('need')
const [shoppingReason, setShoppingReason] = useState('')
const [guardianOpen, setGuardianOpen] = useState(false)
const [reviewProductId, setReviewProductId] = useState(1)
const [reviewOpen, setReviewOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [wishlistOpen, setWishlistOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [maxPrice, setMaxPrice] = useState(10000)
  const [showBudget, setShowBudget] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
    const [assistantInput, setAssistantInput] = useState('')

  const [assistantMessages, setAssistantMessages] = useState<AssistantMessage[]>([
    {
      id: 1,
      role: 'assistant',
      text: "Hi! I'm Vyntara's shopping assistant. Tell me what you need and your budget, and I'll find suitable products from our sample catalogue."
    }
  ])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])
  const filtered = useMemo(() => {
    let list = products.filter(p =>
      (category === 'All Products' || p.category === category) &&
      (p.name.toLowerCase().includes(query.toLowerCase()) || p.brand.toLowerCase().includes(query.toLowerCase()) || p.category.toLowerCase().includes(query.toLowerCase())) &&
      (!showBudget || p.price <= maxPrice)
    )
    if (sort === 'low') list = [...list].sort((a,b) => a.price-b.price)
    if (sort === 'high') list = [...list].sort((a,b) => b.price-a.price)
    if (sort === 'rating') list = [...list].sort((a,b) => b.rating-a.rating)
    return list
  }, [products, category, query, sort, maxPrice])

  const cartCount = Object.values(cart).reduce((a,b) => a+b, 0)
  const cartItems = products.filter(p => cart[p.id])
  const wishlistItems = products.filter(p => wishlist.includes(p.id))
  
  const subtotal = cartItems.reduce((sum,p) => sum + p.price * cart[p.id], 0)

// Hidden Cost Detector - illustrative demo estimates
const deliveryCharge = subtotal > 0 ? 50 : 0
const platformFee = subtotal > 0 ? 10 : 0
const estimatedTax = Math.round(subtotal * 0.05)
const estimatedTotal =
  subtotal + deliveryCharge + platformFee + estimatedTax


const startVoiceSearch = () => {
  const browser = window as any
  const SpeechRecognition =
    browser.SpeechRecognition || browser.webkitSpeechRecognition

  if (!SpeechRecognition) {
    setToast('Voice search is not supported in this browser. Try Chrome.')
    return
  }

  const recognition = new SpeechRecognition()
recognition.lang = voiceLanguage
  recognition.continuous = false
  recognition.interimResults = false

  recognition.onstart = () => setIsListening(true)

  recognition.onresult = (event: any) => {
    const spokenText = event.results[0][0].transcript
    setQuery(spokenText)
    setToast(`Searching for: ${spokenText}`)
  }

  recognition.onerror = () => {
    setToast('Voice search failed. Please try again.')
    setIsListening(false)
  }

  recognition.onend = () => setIsListening(false)

  recognition.start()
}
const handleTryOnUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0]

  if (!file) return

  if (!file.type.startsWith('image/')) {
    setToast('Please upload an image file.')
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    setToast('Please choose an image smaller than 5 MB.')
    return
  }

  const reader = new FileReader()

  reader.onload = () => {
    setTryOnImage(reader.result as string)
    setTryOnResult(null)
    setToast('Photo uploaded successfully.')
  }

  reader.readAsDataURL(file)
}

  const add = (id: number) => {
    const product = products.find(p => p.id === id)
    setCart(old => ({...old, [id]: (old[id] || 0)+1}))
    setToast(`${product?.name ?? 'Product'} added to cart`)
  }

  const changeQty = (id: number, amount: number) => {
    const currentQty = cart[id] || 0
    setCart(old => {
      const next = {...old}
      const qty = (next[id] || 0) + amount
      if (qty <= 0) delete next[id]; else next[id] = qty
      return next
    })
    if (amount < 0 && currentQty <= 1) {
      setToast('Item removed from cart')
    } else if (amount > 0) {
      setToast('Cart quantity updated')
    } else {
      setToast('Cart quantity updated')
    }
  }

  const removeCartItem = (id: number) => {
    setCart(old => {
      const next = {...old}
      delete next[id]
      return next
    })
    setToast('Item removed from cart')
  }

  const toggleWish = (id: number) => {
    const isSaved = wishlist.includes(id)
    const product = products.find(p => p.id === id)
    setWishlist(old => isSaved ? old.filter(x => x !== id) : [...old, id])
    setToast(isSaved ? 'Removed from wishlist' : `${product?.name ?? 'Product'} saved to wishlist`)
  }
  const toggleCompare = (id: number) => {
  const product = products.find(p => p.id === id)

  if (compareIds.includes(id)) {
    setCompareIds(old => old.filter(item => item !== id))
    setToast(`${product?.name ?? 'Product'} removed from comparison`)
    return
  }

  if (compareIds.length >= 3) {
    setToast('You can compare up to 3 products at a time')
    return
  }

  setCompareIds(old => [...old, id])
  setToast(`${product?.name ?? 'Product'} added to comparison`)
}
const budgetTotal = budgetProducts.reduce((total, id) => {
  const product = products.find(p => p.id === id)
  return total + (product?.price ?? 0)
}, 0)

const remainingBudget = shoppingBudget - budgetTotal

const affordableProducts = products
  .filter(p => p.price <= shoppingBudget)
  .sort((a, b) => a.price - b.price)

const toggleBudgetProduct = (id: number) => {
  setBudgetProducts(old =>
    old.includes(id)
      ? old.filter(item => item !== id)
      : [...old, id]
  )
}

const evaluateShoppingDecision = () => {
  if (cartItems.length === 0) {
    setToast('Add a product to your cart first')
    return
  }

  if (shoppingReason.trim().length < 5) {
    setToast('Please explain why you want these products')
    return
  }

  if (shoppingPurpose === 'need' && subtotal <= shoppingBudget) {
    setToast('Your purchase fits your stated need and budget. Review the details before buying.')
  } else if (shoppingPurpose === 'need' && subtotal > shoppingBudget) {
    setToast('Your cart exceeds your budget. Consider removing a product.')
  } else if (shoppingPurpose === 'want' && subtotal <= shoppingBudget) {
    setToast('This is an optional purchase within your budget. Consider whether you really want it.')
  } else {
    setToast('This optional purchase exceeds your budget. Consider waiting or choosing affordable alternatives.')
  }

  setGuardianOpen(true)
}

    const askAssistant = (rawMessage?: string) => {
    const message = (rawMessage ?? assistantInput).trim()

    if (!message) return

    const recommendation = getShoppingRecommendations(message, products)

    let reply = ''

    if (recommendation.results.length > 0) {
      const hasBudget = /under|below|less than|within|budget|₹|rs\.?/i.test(message)

      const budgetText = hasBudget
        ? `I searched within ${money(recommendation.budget)}.`
        : 'I used a default search limit of ₹10,000 because you did not mention a budget.'

      reply = `${budgetText} I found ${recommendation.results.length} matching option(s) in our sample catalogue. Compare their listed prices and ratings below.`
    } else if (recommendation.matchedGroup) {
      reply = `I found matching products, but none are listed within ${money(recommendation.budget)} in our sample catalogue. Try increasing your budget.`
    } else {
      reply = `I couldn't find a matching product within ${money(recommendation.budget)}. Try asking for headphones, a watch, backpack, shirt, sneakers, lamp or bottle.`
    }

    setAssistantMessages(old => [
      ...old,
      {
        id: Date.now(),
        role: 'user',
        text: message
      },
      {
        id: Date.now() + 1,
        role: 'assistant',
        text: reply,
        productIds: recommendation.results.map(product => product.id)
      }
    ])

    setAssistantInput('')
  }

  return (
    <div className="app-shell">
      <div className="announcement"><Sparkles size={14}/> Intelligent Shopping. Secure Decisions.</div>
      <header className="navbar">
        <a className="brand" href="#home"><span className="brand-icon">V</span><span>VYNTARA<span className="brand-dot">.</span></span></a>
        <button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu"><Menu size={22}/></button>
        <nav className={mobileOpen ? 'nav-links mobile-open' : 'nav-links'}>
          <a href="#home" onClick={() => setMobileOpen(false)}>Home</a>
          <a href="#catalogue" onClick={() => setMobileOpen(false)}>Explore Products</a>
          <a href="#assistant" onClick={() => setMobileOpen(false)}>AI Assistant</a>
          <a href="#why" onClick={() => setMobileOpen(false)}>Why Vyntara</a>
          <a href="#trust" onClick={() => setMobileOpen(false)}>Trust & Safety</a>
        </nav>
        <div className="nav-actions">
          <button className="icon-button" aria-label="Search products" onClick={() => document.getElementById('product-search')?.focus()}><Search size={20}/></button>
          <button className="icon-button" aria-label="Open wishlist" onClick={() => setWishlistOpen(true)}><Heart size={20}/><span className="tiny-count">{wishlist.length || ''}</span></button>
          <button className="icon-button" aria-label="Account"><UserRound size={20}/></button>
          <button className="cart-button" onClick={() => setCartOpen(true)}><ShoppingBag size={16}/> Cart <span className="cart-count">{cartCount}</span></button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={14}/> THE FUTURE OF SMART SHOPPING</div>
            <h1>Shop Smarter.<br/>Compare Better.<br/><span>Buy with Confidence.</span></h1>
            <p>Discover better products, understand real reviews, compare brands and make confident buying decisions with AI-powered shopping intelligence.</p>
            <div className="hero-actions"><a className="primary-button" href="#catalogue">Explore Products <ArrowRight size={17}/></a><a className="secondary-button" href="#why">Discover Vyntara</a></div>
            <div className="hero-note"><span className="note-icon"><ShieldCheck size={20}/></span><div><b>Shop with clarity.</b><small>Trust. Transparency. Intelligence.</small></div></div>
          </div>
          <div className="hero-visual">
            <div className="intelligence-card">
              <div className="card-top"><span className="live-dot"/> AI SHOPPING INTELLIGENCE <Sparkles size={16}/></div>
              <div className="featured-product"><div className="featured-image"><Headphones size={45}/></div><div><small>FEATURED DISCOVERY</small><b>Wireless Audio Picks</b><p>Compare before you choose.</p></div></div>
              <div className="trust-preview"><div className="trust-title"><ShieldCheck size={18}/>
<div className="trust-card">
  <div className="trust-card-title">
    Trust & Confidence <span>DEMO</span>
  </div>

  <div className="trust-score">
    <strong>92</strong>
    <div>
      <b>Confidence overview</b>
      <small>Illustrative product assessment</small>
    </div>
  </div>

  <div className="trust-line">
    <span>Product information</span>
    <b>Sample data</b>
  </div>

  <div className="trust-line">
    <span>Customer ratings</span>
    <b>Catalogue data</b>
  </div>

  <div className="trust-line">
    <span>Review insights</span>
    <b>Demo analysis</b>
  </div>

  <div className="trust-line">
    <span>Seller verification</span>
    <b>Not verified</b>
  </div>

  <div className="trust-line">
    <span>Price transparency</span>
    <b>Listed price only</b>
  </div>

  <p className="trust-disclaimer">
    This is an illustrative demo score, not a verified safety,
    seller authenticity or fraud assessment. Always review
    product and seller information before purchasing.
  </p>
</div>
</div></div>
            </div>
            <div className="floating-note"><Sparkles size={15}/> Smarter decisions start here</div>
          </div>
        </section>

        <section className="value-strip" id="why">
          <div><span><Sparkles size={19}/></span><b>AI-Powered Discovery</b><small>Find what fits your needs</small></div>
          <div><span><SlidersHorizontal size={19}/></span><b>Intelligent Comparisons</b><small>Evaluate options clearly</small></div>
          <div><span><ShieldCheck size={19}/></span><b>Trust & Transparency</b><small>See the details that matter</small></div>
          <div><span><ShoppingBag size={19}/></span><b>Smarter Shopping</b><small>Make informed choices</small></div>
        </section>
        <section className="assistant-section" id="assistant">
          <div className="assistant-heading">
            <div>
              <div className="eyebrow">
                <Sparkles size={14}/> YOUR PERSONAL SHOPPING GUIDE
              </div>
              <h2>Meet the Vyntara AI Assistant</h2>
              <p>
                Describe what you need, set a budget and discover suitable
                products from our catalogue.
              </p>
            </div>

            <span className="assistant-mode">
              <span className="live-dot"/> DEMO AI MODE
            </span>
          </div>

          <div className="assistant-panel">
            <div className="assistant-panel-top">
              <div className="assistant-avatar">
                <Bot size={21}/>
              </div>

              <div>
                <b>Vyntara Shopping Assistant</b>
                <small>Catalogue-based product matching</small>
              </div>

              <span className="assistant-demo-label">SAMPLE DATA</span>
            </div>

            <div className="assistant-messages" aria-live="polite">
              {assistantMessages.map(message => (
                <div
                  className={`assistant-message ${message.role}`}
                  key={message.id}
                >
                  <div className="assistant-message-icon">
                    {message.role === 'assistant'
                      ? <Bot size={16}/>
                      : <UserRound size={16}/>}
                  </div>

                  <div className="assistant-message-content">
                    <p>{message.text}</p>

                    {message.productIds && message.productIds.length > 0 && (
                      <div className="assistant-results">
                        {message.productIds.map(id => {
                          const product = products.find(item => item.id === id)

                          if (!product) return null

                          return (
                            <article className="assistant-product" key={product.id}>
                              <img src={product.image} alt={product.name}/>

                              <div className="assistant-product-info">
                                <small>
                                  {product.brand} · {product.category}
                                </small>

                                <b>{product.name}</b>

                                <span>
                                  <strong>{money(product.price)}</strong>
                                  {' '}· ★ {product.rating}
                                </span>

                                <button onClick={() => add(product.id)}>
                                  <Plus size={13}/> Add to cart
                                </button>
                              </div>
                            </article>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="assistant-suggestions">
              <span>Try asking:</span>

              <button
                onClick={() => askAssistant(
                  'Find wireless headphones under ₹3,000 with good battery life'
                )}
              >
                Headphones under ₹3,000
              </button>

              <button
                onClick={() => askAssistant(
                  'I need running sneakers under ₹2,500'
                )}
              >
                Running shoes under ₹2,500
              </button>

              <button
                onClick={() => askAssistant(
                  'Show me a useful product under ₹1,000'
                )}
              >
                Useful products under ₹1,000
              </button>
            </div>

            <form
              className="assistant-input-row"
              onSubmit={event => {
                event.preventDefault()
                askAssistant()
              }}
            >
              <input
                value={assistantInput}
                onChange={event => setAssistantInput(event.target.value)}
                placeholder="E.g. Find headphones under ₹3,000..."
                aria-label="Describe what you want to shop for"
              />

              <button type="submit" disabled={!assistantInput.trim()}>
                <Send size={16}/> Ask assistant
              </button>
            </form>

            <p className="assistant-disclaimer">
              <MessageCircle size={13}/>
              Demo assistant uses rule-based matching against sample catalogue
              data. It is not connected to a live AI model.
            </p>
          </div>
        </section>
        <section className="budget-section" id="budget">
  <div className="budget-heading">
    <div>
      <div className="eyebrow">SHOP SMARTER. SPEND WISER.</div>
      <h2>AI Budget Intelligence</h2>
      <p>Plan your shopping and keep your spending under control.</p>
    </div>
    <span className="budget-demo-label">DEMO MODE</span>
  </div>

  <div className="budget-panel">
    <div className="budget-input-area">
      <label htmlFor="shopping-budget">Set your shopping budget</label>

      <div className="budget-entry">
        <span>₹</span>
        <input
          id="shopping-budget"
          type="number"
          min="1"
          value={budgetInput}
          onChange={e => setBudgetInput(e.target.value)}
        />
        <button
          onClick={() => {
            const value = Number(budgetInput)
            if (value > 0 && Number.isFinite(value)) {
              setShoppingBudget(value)
              setBudgetProducts([])
              setToast('Your shopping budget has been updated')
            } else {
              setToast('Please enter a valid budget')
            }
          }}
        >
          Set budget
        </button>
      </div>
    </div>

    <div className="budget-summary">
      <div>
        <small>YOUR BUDGET</small>
        <strong>{money(shoppingBudget)}</strong>
      </div>
      <div>
        <small>SELECTED PRODUCTS</small>
        <strong>{money(budgetTotal)}</strong>
      </div>
      <div>
        <small>{remainingBudget >= 0 ? 'REMAINING' : 'OVER BUDGET'}</small>
        <strong className={remainingBudget >= 0 ? 'budget-positive' : 'budget-negative'}>
          {money(Math.abs(remainingBudget))}
        </strong>
      </div>
    </div>

    <div className="budget-progress">
      <div
        className={remainingBudget >= 0 ? 'budget-progress-fill' : 'budget-progress-fill over'}
        style={{
          width: `${Math.min((budgetTotal / shoppingBudget) * 100, 100)}%`
        }}
      />
    </div>

    <p className={remainingBudget >= 0 ? 'budget-message' : 'budget-message over'}>
      {remainingBudget >= 0
        ? `You have ${money(remainingBudget)} left in your shopping budget.`
        : `You have exceeded your budget by ${money(Math.abs(remainingBudget))}. Remove a product or increase your budget.`}
    </p>

    <div className="budget-products-heading">
      <h3>Choose products for your budget</h3>
      <span>{budgetProducts.length} selected</span>
    </div>

    <div className="budget-selected-list">
      {budgetProducts.length === 0 ? (
        <p className="budget-empty">
          No products selected yet. Browse the catalogue and click
          "Add to Budget" on any product.
        </p>
      ) : (
        budgetProducts.map(id => {
          const product = products.find(item => item.id === id)
          if (!product) return null
          return (
            <div className="budget-selected-item" key={id}>
              <img src={product.image} alt={product.name}/>
              <div>
                <b>{product.name}</b>
                <strong>{money(product.price)}</strong>
              </div>
              <button onClick={() => toggleBudgetProduct(id)}>
                Remove
              </button>
            </div>
          )
        })
      )}
    </div>

    <p className="budget-disclaimer">
      Budget calculations use sample catalogue prices. Delivery charges and taxes
      are not included.
    </p>
  </div>
</section>
<section className="tryon-section" id="virtual-tryon">
  <div className="section-heading">
    <span className="eyebrow">VYNTARA AI STUDIO</span>
    <h2>Try Before You Buy</h2>
    <p>Preview your fashion choices with Vyntara Virtual Try-On.</p>
  </div>

  <div className="tryon-layout">
    <div className="tryon-upload">
      <div className="tryon-preview">
        {tryOnImage ? (
          <img src={tryOnImage} alt="Your uploaded try-on photo" />
        ) : (
          <div className="tryon-placeholder">
            <Camera size={42} />
            <h3>Your photo preview</h3>
            <p>Upload a clear, front-facing photo to get started.</p>
          </div>
        )}
      </div>

      <label className="tryon-upload-button">
        <Upload size={17} />
        Upload your photo
        <input
          type="file"
          accept="image/*"
          onChange={handleTryOnUpload}
          hidden
        />
      </label>

      <p className="tryon-privacy">
        Your photo is previewed in this browser. It is not sent to an AI service.
      </p>
    </div>

    <div className="tryon-options">
      <h3>Choose an outfit</h3>

      <div className="tryon-selected-outfit">
        {products.find(product => product.id === tryOnProductId) ? (
          <>
            <span>SELECTED OUTFIT</span>
            <b>{products.find(product => product.id === tryOnProductId)?.name}</b>
            <strong>{money(products.find(product => product.id === tryOnProductId)!.price)}</strong>
          </>
        ) : (
          <p>Select a Fashion product from the catalogue using its Try On button.</p>
        )}
      </div>

      <button
        className="tryon-generate-button"
        disabled={!tryOnImage || tryOnLoading}
        onClick={() => {
          setTryOnLoading(true)
          setTryOnResult(null)

          setTimeout(() => {
            setTryOnResult('demo')
            setTryOnLoading(false)
          }, 800)
        }}
      >
        <Sparkles size={18} />
        {tryOnLoading ? 'Preparing preview...' : 'Generate try-on preview'}
      </button>

      {tryOnResult && (
        <div className="tryon-demo-result">
          <Check size={18} />
          <div>
            <b>Demo preview ready</b>
            <p>Your photo and selected outfit are ready for a future AI try-on integration. This demo does not generate a realistic outfit transformation yet.</p>
          </div>
        </div>
      )}

      <p className="tryon-disclaimer">
        Demo mode: realistic AI outfit generation requires an external virtual try-on service.
      </p>
    </div>
  </div>
</section>
        
        <section className="vyntara-offers-section" id="offers">
          <div className="offers-heading">
            <div>
              <div className="eyebrow">SMART SAVINGS · EXCLUSIVE DISCOVERY</div>
              <h2>Vyntara Festive Deals</h2>
              <p>Explore special offers from the Vyntara catalogue.</p>
            </div>
            <span className="offers-count">{vyntaraOffers.length} ACTIVE OFFERS</span>
          </div>
          {vyntaraOffers.length > 0 ? (
            <div className="vyntara-offers-grid">
              {vyntaraOffers.map(offer => {
                const product = products.find(p => p.id === offer.product_id)
                if (!product) return null
                return (
                  <article className="vyntara-offer-card" key={offer.id}>
                    <span className="offer-label">VYNTARA OFFER</span>
                    <h3>{offer.title}</h3>
                    <p>{offer.description || product.name}</p>
                    {offer.discount_percent != null && (
                      <strong>{offer.discount_percent}% OFF</strong>
                    )}
                    <button onClick={() => setSelectedProduct(product)}>
                      View product
                    </button>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="offers-empty">
              <span>✦</span>
              <h3>New offers are coming soon</h3>
              <p>We're preparing special offers for the Vyntara catalogue.</p>
              <a href="#catalogue">Explore all products</a>
            </div>
          )}
          <small className="offers-disclaimer">
            Offers are displayed when published in Vyntara. Product prices and availability
            should be confirmed before purchase. Checkout is currently a demo.
          </small>
        </section>

<section className="catalogue-section" id="catalogue">
          <div className="section-heading">
            <div><div className="eyebrow">CURATED FOR BETTER DECISIONS</div><h2>Explore the catalogue</h2><p>Discover products across categories. Search, filter and compare your options.</p></div>
            <div className="catalogue-meta"><b>{filtered.length}</b> products found</div>
          </div>
          <div className="catalogue-toolbar">
<select
  className="voice-language-select"
  value={voiceLanguage}
  onChange={e => setVoiceLanguage(e.target.value)}
  aria-label="Voice search language"
>
  <option value="en-IN">English</option>
  <option value="hi-IN">हिन्दी</option>
  <option value="te-IN">తెలుగు</option>
</select>
<div className="search-box">
  <Search size={18}/>

  <input
    id="product-search"
    value={query}
    onChange={e => setQuery(e.target.value)}
    placeholder="Search products, brands or categories..."
  />

  {query && (
    <button onClick={() => setQuery('')} aria-label="Clear search">
      <X size={16}/>
    </button>
  )}

  <button
    className="voice-search-button"
    onClick={startVoiceSearch}
    aria-label="Search using voice"
    title="Voice search"
  >
    <Mic size={18}/>
  </button>
</div>
            <button className={showBudget ? 'filter-button active' : 'filter-button'} onClick={() => setShowBudget(!showBudget)}><SlidersHorizontal size={17}/> Price filter <ChevronDown size={15}/></button>
            <label className="sort-control"><span>Sort by</span><select value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="rating">Highest Rated</option></select></label>
          </div>
          {showBudget && <div className="budget-filter"><div><b>Maximum price</b><strong>{money(maxPrice)}</strong></div><input type="range" min="500" max="10000" step="250" value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))}/><button onClick={() => setMaxPrice(10000)}>Reset</button></div>}
          <div className="category-tabs">{categories.map(({name,icon:Icon}) => <button key={name} className={category === name ? 'category-tab selected' : 'category-tab'} onClick={() => setCategory(name)}><Icon size={17}/>{name}</button>)}</div>
          {filtered.length ? <div className="product-grid">{filtered.map(product => <article className="product-card" key={product.id}>
            <div className="product-image-wrap">
              {product.image ? (
                <img src={product.image} alt={product.name} loading="lazy"/>
              ) : (
                <div className="product-image-fallback">
                  <span className="fallback-brand">VYNTARA COLLECTION</span>
                  <div className="fallback-symbol">✦</div>
                  <strong>{product.category}</strong>
                  <span className="fallback-product-name">{product.name}</span>
                  <small>Discover something exceptional</small>
                </div>
              )}<span className="product-tag">{product.tag}</span><button className={wishlist.includes(product.id) ? 'wish-button wished' : 'wish-button'} onClick={() => toggleWish(product.id)} aria-label={wishlist.includes(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}><Heart size={18} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'}/></button></div>
            <div className="product-info"><div className="product-brand">{product.brand} <span>• {product.category}</span></div><h3>{product.name}</h3><div className="rating"><Star size={14} fill="currentColor"/><b>{product.rating}</b><span>({product.reviews.toLocaleString('en-IN')} reviews)</span></div><p className="product-desc">{product.description}</p><div className="product-bottom">
  <div>
    <strong>{money(product.price)}</strong>
    <del>{money(product.oldPrice)}</del>
  </div>

  <div className="product-actions">
    <button
      className={compareIds.includes(product.id) ? 'compare-add selected' : 'compare-add'}
      onClick={() => toggleCompare(product.id)}
    >
      {compareIds.includes(product.id) ? 'Selected' : 'Compare'}
    </button>

    <button
      className={budgetProducts.includes(product.id) ? 'budget-selected' : 'budget-add-button'}
      onClick={() => {
        toggleBudgetProduct(product.id)
        setToast(budgetProducts.includes(product.id) ? 'Removed from budget planner' : 'Added to budget planner')
      }}
    >
      {budgetProducts.includes(product.id) ? '✓ In Budget' : '+ Add to Budget'}
    </button>

    {product.category === 'Fashion' && (
      <button
        className="tryon-card-button"
        onClick={() => {
          setTryOnProductId(product.id)
          setTryOnResult(null)
          document.getElementById('virtual-tryon')?.scrollIntoView({ behavior: 'smooth' })
        }}
      >
        <Camera size={14}/> Try On
      </button>
    )}

    <button
      className="view-product-link"
      onClick={() => setSelectedProduct(product)}
    >
      View Details <ArrowRight size={14}/>
    </button>
    <button className="add-button" onClick={() => add(product.id)}>
      <Plus size={16}/> Add
    </button>
  </div>
</div></div>
          </article>)}</div> : <div className="empty-state"><Search size={28}/><h3>No matching products</h3><p>Try another search or reset your filters.</p><button className="secondary-button" onClick={() => {setQuery('');setCategory('All Products');setMaxPrice(10000)}}>Clear filters</button></div>}
        </section>
{selectedProduct && (
  <div className="details-backdrop" onClick={() => setSelectedProduct(null)}>
    <section
      className="details-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Product details"
      onClick={e => e.stopPropagation()}
    >
      <button
        className="icon-button details-close"
        onClick={() => setSelectedProduct(null)}
        aria-label="Close product details"
      >
        <X size={21}/>
      </button>

      <ProductGallery product={selectedProduct}/>

      <div className="details-content">
        <span className="eyebrow">VYNTARA PRODUCT DETAILS</span>
        <h2>{selectedProduct.name}</h2>
        <p className="details-brand">
          {selectedProduct.brand} · {selectedProduct.category}
        </p>

        <div className="details-price">
          <strong>{money(selectedProduct.price)}</strong>
          {selectedProduct.oldPrice > selectedProduct.price && (
            <del>{money(selectedProduct.oldPrice)}</del>
          )}
        </div>

        <p className="details-rating">
          <Star size={15} fill="currentColor"/>
          {selectedProduct.rating > 0
            ? `${selectedProduct.rating} · ${selectedProduct.reviews.toLocaleString('en-IN')} reviews`
            : 'Not rated'}
        </p>

        <div className="details-info-block">
          <h3>About this product</h3>
          <p className="details-description">
            {selectedProduct.description || 'A detailed product description has not been provided yet.'}
          </p>
          {selectedProduct.highlights?.length ? (
            <ul className="details-highlights">
              {selectedProduct.highlights.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="details-muted">
              Additional product highlights have not been provided.
            </p>
          )}
        </div>

        <div className="details-info-block">
          <h3>Specifications</h3>
          <div className="details-specs">
            {Object.entries(selectedProduct.specifications ?? {}).map(([label, value]) => (
              <div key={label}>
                <span>{label}</span>
                <strong>{String(value)}</strong>
              </div>
            ))}
          </div>
          <p className="details-muted">
            Specifications are illustrative catalogue information and may require manufacturer verification.
          </p>
        </div>

        <div className="details-info-block">
          <h3>Customer reviews</h3>
          <p className="details-muted">
            These are sample demonstration reviews, not verified customer purchases.
          </p>
          {productReviews.length > 0 ? (
            <div className="details-review-list">
              {productReviews.map(review => (
                <article className="details-review" key={review.id}>
                  <div className="details-review-heading">
                    <strong>{review.review_title}</strong>
                    <span><Star size={13} fill="currentColor"/> {Number(review.rating).toFixed(1)}/5</span>
                  </div>
                  <small>{review.reviewer_name} · Demo review</small>
                  <p>{review.review_text}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="details-muted">No reviews available for this product yet.</p>
          )}
        </div>

        <div className="details-info-block">
          <h3>Offers</h3>
          {vyntaraOffers.filter(offer => offer.product_id === selectedProduct.id).length > 0 ? (
            vyntaraOffers
              .filter(offer => offer.product_id === selectedProduct.id)
              .map(offer => (
                <div className="details-offer" key={offer.id}>
                  <strong>{offer.title}</strong>
                  <p>{offer.description || 'Vyntara catalogue promotion'}</p>
                  {offer.discount_percent != null && (
                    <small>
                      {offer.discount_percent}% illustrative demo promotion.
                      This is not deducted from the displayed price.
                    </small>
                  )}
                </div>
              ))
          ) : (
            <p className="details-muted">No active product-specific offers.</p>
          )}
        </div>

        <p className="details-stock">
          Availability: {selectedProduct.stock || 'Unverified'}
        </p>
        <p className="details-muted">
          Product information, prices and availability should be confirmed before purchase.
          Vyntara checkout is currently a demo.
        </p>

        <div className="details-actions">
          <button
            className="primary-button details-add"
            onClick={() => add(selectedProduct.id)}
          >
            <Plus size={17}/> Add to Cart
          </button>
          <button
            className={wishlist.includes(selectedProduct.id) ? 'details-wishlist saved' : 'details-wishlist'}
            onClick={() => toggleWish(selectedProduct.id)}
          >
            <Heart
              size={18}
              fill={wishlist.includes(selectedProduct.id) ? 'currentColor' : 'none'}
            />
            {wishlist.includes(selectedProduct.id) ? 'Saved to Wishlist' : 'Add to Wishlist'}
          </button>
        </div>
      </div>
    </section>
  </div>
)}

{compareIds.length > 0 && (
  <section className="compare-section" id="compare">
    <div className="compare-heading">
      <div>
        <div className="eyebrow">MAKE INFORMED DECISIONS</div>
        <h2>Compare your products</h2>
        <p>Select up to 3 products to evaluate them side by side.</p>
      </div>

      <button
        className="secondary-button"
        onClick={() => setCompareIds([])}
      >
        Clear comparison
      </button>
    </div>

    <div className="compare-grid">
      {compareIds.map(id => {
        const product = products.find(p => p.id === id)
        if (!product) return null

        return (
          <article className="compare-card" key={product.id}>
            <img src={product.image} alt={product.name} />

            <div className="compare-card-info">
              <small>{product.brand} · {product.category}</small>
              <h3>{product.name}</h3>
              <strong>{money(product.price)}</strong>

              <div className="compare-detail">
                <span>Customer rating</span>
                <b>★ {product.rating}/5</b>
              </div>

              <div className="compare-detail">
                <span>Review count</span>
                <b>{product.reviews.toLocaleString('en-IN')}</b>
              </div>

              <div className="compare-detail">
                <span>Availability</span>
                <b>{product.stock}</b>
              </div>

              <p>{product.description}</p>

              <button
                className="compare-remove"
                onClick={() => toggleCompare(product.id)}
              >
                <X size={14} /> Remove
              </button>
            </div>
          </article>
        )
      })}
    </div>

    {compareIds.length < 2 && (
      <p className="compare-hint">
        Select at least one more product to make a comparison.
      </p>
    )}
  </section>
)}
        <section className="trust-section" id="trust"><div className="trust-section-icon"><ShieldCheck size={25}/></div><div><div className="eyebrow">SHOP WITH MORE CLARITY</div><h2>Confidence starts with transparency.</h2><p>Vyntara brings product details, review signals and value information into one shopping experience. Catalogue entries shown here are sample demo data.</p></div><a href="#catalogue" className="text-link">Explore catalogue <ArrowRight size={16}/></a></section>
      </main>
      <footer><a className="brand footer-brand" href="#home"><span className="brand-icon">V</span><span>VYNTARA<span className="brand-dot">.</span></span></a><span>Intelligent Shopping. Secure Decisions.</span><small>Prototype • Sample catalogue data</small></footer>

      {toast && <div className="toast-message" role="status" aria-live="polite"><span className="toast-check"><Check size={16}/></span>{toast}<button onClick={() => setToast(null)} aria-label="Dismiss notification"><X size={15}/></button></div>}

      
{cartOpen && (
  <div className="drawer-backdrop" onClick={() => setCartOpen(false)}>
    <aside
      className="cart-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={e => e.stopPropagation()}
    >
      <div className="drawer-header">
        <div>
          <small>YOUR SELECTION</small>
          <h2>Shopping cart ({cartCount})</h2>
        </div>
        <button
          className="icon-button"
          onClick={() => setCartOpen(false)}
          aria-label="Close cart"
        >
          <X size={21}/>
        </button>
      </div>

      {cartItems.length ? (
        <>
          <div className="cart-items">
            {cartItems.map(p => (
              <div className="cart-item" key={p.id}>
                <img src={p.image} alt={p.name}/>
                <div className="cart-item-info">
                  <b>{p.name}</b>
                  <strong>{money(p.price)}</strong>
                  <div className="quantity-control">
                    <button onClick={() => changeQty(p.id,-1)} aria-label="Decrease quantity">
                      <Minus size={13}/>
                    </button>
                    <span>{cart[p.id]}</span>
                    <button onClick={() => changeQty(p.id,1)} aria-label="Increase quantity">
                      <Plus size={13}/>
                    </button>
                    <button
                      className="remove-item"
                      onClick={() => removeCartItem(p.id)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={14}/>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* AI CART RISK SCANNER */}
          <div className="cart-risk-scanner">
            <div className="cart-risk-heading">
              <div>
                <span> <ShieldCheck size={17}/> AI CART RISK SCANNER</span>
                <small>DEMO MODE</small>
              </div>
              <b>Review required</b>
            </div>

            <p className="cart-risk-intro">
              Transparency checks for your selected products.
            </p>

            <div className="cart-risk-item">
              <span>Product information</span>
              <b>Sample data</b>
            </div>

            <div className="cart-risk-item">
              <span>Seller verification</span>
              <b className="risk-warning">Not verified</b>
            </div>

            <div className="cart-risk-item">
              <span>Customer reviews</span>
              <b>Demo insights</b>
            </div>

            <div className="cart-risk-item">
              <span>Additional charges</span>
              <b className="risk-warning">Not included</b>
            </div>

            <p className="cart-risk-disclaimer">
              These are rule-based demo checks, not real-time fraud detection
              or verified seller assessments. Review seller details and
              applicable charges before purchasing.
            </p>
          </div>


<div className="hidden-cost-detector">
  <div className="hidden-cost-heading">
    <div>
      <b>Hidden Cost Detector</b>
      <small>Estimated checkout breakdown</small>
    </div>
    <span>DEMO</span>
  </div>

  <div className="hidden-cost-row">
    <span>Product subtotal</span>
    <b>{money(subtotal)}</b>
  </div>

  <div className="hidden-cost-row">
    <span>Estimated delivery</span>
    <b>{money(deliveryCharge)}</b>
  </div>

  <div className="hidden-cost-row">
    <span>Platform fee</span>
    <b>{money(platformFee)}</b>
  </div>

  <div className="hidden-cost-row">
    <span>Illustrative tax estimate (5%)</span>
    <b>{money(estimatedTax)}</b>
  </div>

  <div className="hidden-cost-total">
    <span>Estimated total</span>
    <b>{money(estimatedTotal)}</b>
  </div>

  <p>
    Demo estimates only. Actual delivery charges, platform fees and
    applicable taxes may differ. No real checkout calculation is connected.
  </p>
</div>

{/* NEED-VS-WANT SHOPPING GUARDIAN */}
<div className="guardian-panel">
  <div className="guardian-heading">
    <div>
      <b>Need-vs-Want Guardian</b>
      <small>Make thoughtful shopping decisions</small>
    </div>
    <span>DEMO</span>
  </div>

  <label htmlFor="shopping-purpose">Why are you buying these products?</label>
  <select
    id="shopping-purpose"
    value={shoppingPurpose}
    onChange={e => {
      setShoppingPurpose(e.target.value)
      setGuardianOpen(false)
    }}
  >
    <option value="need">I need these products</option>
    <option value="want">I simply want these products</option>
  </select>

  <label htmlFor="shopping-reason">What do you plan to use them for?</label>
  <textarea
    id="shopping-reason"
    value={shoppingReason}
    onChange={e => {
      setShoppingReason(e.target.value)
      setGuardianOpen(false)
    }}
    placeholder="Example: I need headphones for online classes..."
    rows={3}
  />

  <button
    className="guardian-button"
    onClick={evaluateShoppingDecision}
  >
    Evaluate my shopping decision
  </button>

  {guardianOpen && (
    <div className="guardian-result">
      <b>Your shopping reflection</b>

      {shoppingPurpose === 'need' && subtotal <= shoppingBudget && (
        <p>Your cart matches your stated need and is within your budget of {money(shoppingBudget)}. Review the products before deciding.</p>
      )}

      {shoppingPurpose === 'need' && subtotal > shoppingBudget && (
        <p>Your cart exceeds your budget by {money(subtotal - shoppingBudget)}. Consider removing a product or adjusting your budget.</p>
      )}

      {shoppingPurpose === 'want' && subtotal <= shoppingBudget && (
        <p>This is an optional purchase within your budget. Consider whether these products are worth the expense.</p>
      )}

      {shoppingPurpose === 'want' && subtotal > shoppingBudget && (
        <p>This optional purchase exceeds your budget by {money(subtotal - shoppingBudget)}. Consider waiting or choosing affordable alternatives.</p>
      )}

      <small>Your reason: {shoppingReason}</small>
    </div>
  )}

  <p className="guardian-disclaimer">
    Rule-based demo guidance. This feature does not determine your actual needs or provide financial advice.
  </p>
</div>

<div className="cart-summary">
            <div>
              <span>Subtotal</span>
              <b>{money(subtotal)}</b>
            </div>
            <small>Demo cart only. Checkout and payment are not connected.</small>
            <button
              className="primary-button checkout-button"
              onClick={() => alert('This is a prototype. Real checkout is not connected yet.')}
            >
              Continue <ArrowRight size={16}/>
            </button>
          </div>
        </>
      ) : (
        <div className="cart-empty">
          <ShoppingBag size={38}/>
          <h3>Your cart is empty</h3>
          <p>Add a few products to see them here.</p>
          <button className="primary-button" onClick={() => setCartOpen(false)}>
            Explore products
          </button>
        </div>
      )}
    </aside>
  </div>
)}


      {wishlistOpen && <div className="drawer-backdrop" onClick={() => setWishlistOpen(false)}><aside className="cart-drawer wishlist-drawer" role="dialog" aria-modal="true" aria-label="Wishlist" onClick={e => e.stopPropagation()}><div className="drawer-header"><div><small>SAVED FOR LATER</small><h2>My wishlist ({wishlist.length})</h2></div><button className="icon-button" onClick={() => setWishlistOpen(false)} aria-label="Close wishlist"><X size={21}/></button></div>
        {wishlistItems.length ? <div className="wishlist-items">{wishlistItems.map(p => <div className="wishlist-item" key={p.id}><img src={p.image} alt={p.name}/><div className="wishlist-item-info"><b>{p.name}</b><strong>{money(p.price)}</strong><div className="wishlist-actions"><button className="wishlist-add" onClick={() => add(p.id)}><Plus size={14}/> Add to cart</button><button className="wishlist-remove" onClick={() => toggleWish(p.id)} aria-label={`Remove ${p.name} from wishlist`}><Trash2 size={15}/> Remove</button></div></div></div>)}</div> : <div className="cart-empty"><Heart size={38}/><h3>Your wishlist is empty</h3><p>Tap the heart on any product to save it here.</p><button className="primary-button" onClick={() => setWishlistOpen(false)}>Explore products</button></div>}
      </aside></div>}
    </div>
  )
}
