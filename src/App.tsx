import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight, Search, Heart, UserRound, ShoppingBag, ShieldCheck,
  Sparkles, SlidersHorizontal, X, Plus, Minus, Trash2, Star,
  Headphones, Shirt, House, Watch, Menu, ChevronDown, Check
} from 'lucide-react'
import './App.css'

type Product = {
  id: number; name: string; brand: string; category: string; price: number;
  oldPrice: number; rating: number; reviews: number; tag: string;
  image: string; description: string; stock: string
}

const products: Product[] = [
  { id: 1, name: 'Soundcore Life Q20i Wireless Headphones', brand: 'Anker', category: 'Electronics', price: 2499, oldPrice: 3999, rating: 4.4, reviews: 2841, tag: 'Best value', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=85', description: 'Hybrid active noise cancellation, immersive sound and long battery life for everyday listening.', stock: 'In stock' },
  { id: 2, name: 'Bluetooth Over-Ear Headphones', brand: 'Sony', category: 'Electronics', price: 2890, oldPrice: 3490, rating: 4.3, reviews: 1950, tag: 'Popular', image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=900&q=85', description: 'Comfortable over-ear design with clear audio for music, calls and work.', stock: 'In stock' },
  { id: 3, name: 'Smart Fitness Watch Series 5', brand: 'Noise', category: 'Electronics', price: 1799, oldPrice: 2999, rating: 4.1, reviews: 1320, tag: 'Deal', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=85', description: 'Track daily activity, notifications and workouts with a bright touch display.', stock: 'In stock' },
  { id: 4, name: 'Minimal Everyday Backpack', brand: 'Mokobara', category: 'Accessories', price: 2199, oldPrice: 2799, rating: 4.5, reviews: 642, tag: 'Top rated', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&q=85', description: 'A versatile everyday backpack with organised storage and a clean silhouette.', stock: 'In stock' },
  { id: 5, name: 'Classic Cotton Everyday Shirt', brand: 'H&M', category: 'Fashion', price: 999, oldPrice: 1499, rating: 4.2, reviews: 875, tag: 'Bestseller', image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900&q=85', description: 'A breathable cotton shirt designed for easy everyday styling.', stock: 'In stock' },
  { id: 6, name: 'Modern Ceramic Table Lamp', brand: 'IKEA', category: 'Home & Living', price: 1499, oldPrice: 1999, rating: 4.3, reviews: 418, tag: 'New', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900&q=85', description: 'Warm ambient lighting with a minimal ceramic-inspired design.', stock: 'In stock' },
  { id: 7, name: 'Everyday Running Sneakers', brand: 'Puma', category: 'Fashion', price: 2299, oldPrice: 3299, rating: 4.2, reviews: 1104, tag: 'Popular', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=85', description: 'Lightweight everyday sneakers with a cushioned feel for daily movement.', stock: 'In stock' },
  { id: 8, name: 'Stainless Steel Insulated Bottle', brand: 'Milton', category: 'Home & Living', price: 699, oldPrice: 999, rating: 4.1, reviews: 2060, tag: 'Value pick', image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=900&q=85', description: 'Reusable insulated bottle for carrying drinks on the go.', stock: 'In stock' },
]

const categories = [
  { name: 'All Products', icon: SlidersHorizontal },
  { name: 'Electronics', icon: Headphones },
  { name: 'Fashion', icon: Shirt },
  { name: 'Home & Living', icon: House },
  { name: 'Accessories', icon: Watch },
]
const money = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)

export default function App() {
  const [category, setCategory] = useState('All Products')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('featured')
  const [cart, setCart] = useState<Record<number, number>>({})
  const [wishlist, setWishlist] = useState<number[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [wishlistOpen, setWishlistOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [maxPrice, setMaxPrice] = useState(10000)
  const [showBudget, setShowBudget] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const filtered = useMemo(() => {
    let list = products.filter(p =>
      (category === 'All Products' || p.category === category) &&
      (p.name.toLowerCase().includes(query.toLowerCase()) || p.brand.toLowerCase().includes(query.toLowerCase()) || p.category.toLowerCase().includes(query.toLowerCase())) &&
      p.price <= maxPrice
    )
    if (sort === 'low') list = [...list].sort((a,b) => a.price-b.price)
    if (sort === 'high') list = [...list].sort((a,b) => b.price-a.price)
    if (sort === 'rating') list = [...list].sort((a,b) => b.rating-a.rating)
    return list
  }, [category, query, sort, maxPrice])

  const cartCount = Object.values(cart).reduce((a,b) => a+b, 0)
  const cartItems = products.filter(p => cart[p.id])
  const wishlistItems = products.filter(p => wishlist.includes(p.id))
  const subtotal = cartItems.reduce((sum,p) => sum + p.price * cart[p.id], 0)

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

  return (
    <div className="app-shell">
      <div className="announcement"><Sparkles size={14}/> Intelligent Shopping. Secure Decisions.</div>
      <header className="navbar">
        <a className="brand" href="#home"><span className="brand-icon">V</span><span>VYNTARA<span className="brand-dot">.</span></span></a>
        <button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu"><Menu size={22}/></button>
        <nav className={mobileOpen ? 'nav-links mobile-open' : 'nav-links'}>
          <a href="#home" onClick={() => setMobileOpen(false)}>Home</a>
          <a href="#catalogue" onClick={() => setMobileOpen(false)}>Explore Products</a>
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
              <div className="trust-preview"><div className="trust-title"><ShieldCheck size={18}/> Trust & Confidence <span>DEMO</span></div><div className="trust-score"><strong>92</strong><div><b>Confidence overview</b><small>Illustrative product assessment</small></div></div><div className="trust-line"><span>Product information</span><b>Sample</b></div><div className="trust-line"><span>Review insights</span><b>Demo data</b></div><div className="trust-line"><span>Value analysis</span><b>Preview</b></div></div>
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

        <section className="catalogue-section" id="catalogue">
          <div className="section-heading">
            <div><div className="eyebrow">CURATED FOR BETTER DECISIONS</div><h2>Explore the catalogue</h2><p>Discover products across categories. Search, filter and compare your options.</p></div>
            <div className="catalogue-meta"><b>{filtered.length}</b> products found</div>
          </div>
          <div className="catalogue-toolbar">
            <div className="search-box"><Search size={18}/><input id="product-search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products, brands or categories..."/>{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={16}/></button>}</div>
            <button className={showBudget ? 'filter-button active' : 'filter-button'} onClick={() => setShowBudget(!showBudget)}><SlidersHorizontal size={17}/> Price filter <ChevronDown size={15}/></button>
            <label className="sort-control"><span>Sort by</span><select value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="rating">Highest Rated</option></select></label>
          </div>
          {showBudget && <div className="budget-filter"><div><b>Maximum price</b><strong>{money(maxPrice)}</strong></div><input type="range" min="500" max="10000" step="250" value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))}/><button onClick={() => setMaxPrice(10000)}>Reset</button></div>}
          <div className="category-tabs">{categories.map(({name,icon:Icon}) => <button key={name} className={category === name ? 'category-tab selected' : 'category-tab'} onClick={() => setCategory(name)}><Icon size={17}/>{name}</button>)}</div>
          {filtered.length ? <div className="product-grid">{filtered.map(product => <article className="product-card" key={product.id}>
            <div className="product-image-wrap"><img src={product.image} alt={product.name} loading="lazy"/><span className="product-tag">{product.tag}</span><button className={wishlist.includes(product.id) ? 'wish-button wished' : 'wish-button'} onClick={() => toggleWish(product.id)} aria-label={wishlist.includes(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}><Heart size={18} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'}/></button></div>
            <div className="product-info"><div className="product-brand">{product.brand} <span>• {product.category}</span></div><h3>{product.name}</h3><div className="rating"><Star size={14} fill="currentColor"/><b>{product.rating}</b><span>({product.reviews.toLocaleString('en-IN')} reviews)</span></div><p className="product-desc">{product.description}</p><div className="product-bottom"><div><strong>{money(product.price)}</strong><del>{money(product.oldPrice)}</del></div><button className="add-button" onClick={() => add(product.id)}><Plus size={16}/> Add</button></div></div>
          </article>)}</div> : <div className="empty-state"><Search size={28}/><h3>No matching products</h3><p>Try another search or reset your filters.</p><button className="secondary-button" onClick={() => {setQuery('');setCategory('All Products');setMaxPrice(10000)}}>Clear filters</button></div>}
        </section>

        <section className="trust-section" id="trust"><div className="trust-section-icon"><ShieldCheck size={25}/></div><div><div className="eyebrow">SHOP WITH MORE CLARITY</div><h2>Confidence starts with transparency.</h2><p>Vyntara brings product details, review signals and value information into one shopping experience. Catalogue entries shown here are sample demo data.</p></div><a href="#catalogue" className="text-link">Explore catalogue <ArrowRight size={16}/></a></section>
      </main>
      <footer><a className="brand footer-brand" href="#home"><span className="brand-icon">V</span><span>VYNTARA<span className="brand-dot">.</span></span></a><span>Intelligent Shopping. Secure Decisions.</span><small>Prototype • Sample catalogue data</small></footer>

      {toast && <div className="toast-message" role="status" aria-live="polite"><span className="toast-check"><Check size={16}/></span>{toast}<button onClick={() => setToast(null)} aria-label="Dismiss notification"><X size={15}/></button></div>}

      {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart" onClick={e => e.stopPropagation()}><div className="drawer-header"><div><small>YOUR SELECTION</small><h2>Shopping cart ({cartCount})</h2></div><button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close cart"><X size={21}/></button></div>
        {cartItems.length ? <><div className="cart-items">{cartItems.map(p => <div className="cart-item" key={p.id}><img src={p.image} alt={p.name}/><div className="cart-item-info"><b>{p.name}</b><strong>{money(p.price)}</strong><div className="quantity-control"><button onClick={() => changeQty(p.id,-1)} aria-label="Decrease quantity"><Minus size={13}/></button><span>{cart[p.id]}</span><button onClick={() => changeQty(p.id,1)} aria-label="Increase quantity"><Plus size={13}/></button><button className="remove-item" onClick={() => removeCartItem(p.id)} aria-label="Remove item"><Trash2 size={14}/></button></div></div></div>)}</div><div className="cart-summary"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><small>Demo cart only. Checkout and payment are not connected.</small><button className="primary-button checkout-button" onClick={() => alert('This is a prototype. Real checkout is not connected yet.')}>Continue <ArrowRight size={16}/></button></div></> : <div className="cart-empty"><ShoppingBag size={38}/><h3>Your cart is empty</h3><p>Add a few products to see them here.</p><button className="primary-button" onClick={() => setCartOpen(false)}>Explore products</button></div>}
      </aside></div>}

      {wishlistOpen && <div className="drawer-backdrop" onClick={() => setWishlistOpen(false)}><aside className="cart-drawer wishlist-drawer" role="dialog" aria-modal="true" aria-label="Wishlist" onClick={e => e.stopPropagation()}><div className="drawer-header"><div><small>SAVED FOR LATER</small><h2>My wishlist ({wishlist.length})</h2></div><button className="icon-button" onClick={() => setWishlistOpen(false)} aria-label="Close wishlist"><X size={21}/></button></div>
        {wishlistItems.length ? <div className="wishlist-items">{wishlistItems.map(p => <div className="wishlist-item" key={p.id}><img src={p.image} alt={p.name}/><div className="wishlist-item-info"><b>{p.name}</b><strong>{money(p.price)}</strong><div className="wishlist-actions"><button className="wishlist-add" onClick={() => add(p.id)}><Plus size={14}/> Add to cart</button><button className="wishlist-remove" onClick={() => toggleWish(p.id)} aria-label={`Remove ${p.name} from wishlist`}><Trash2 size={15}/> Remove</button></div></div></div>)}</div> : <div className="cart-empty"><Heart size={38}/><h3>Your wishlist is empty</h3><p>Tap the heart on any product to save it here.</p><button className="primary-button" onClick={() => setWishlistOpen(false)}>Explore products</button></div>}
      </aside></div>}
    </div>
  )
}
