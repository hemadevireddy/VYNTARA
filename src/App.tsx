import {
  Search, ShoppingBag, ShieldCheck, Sparkles, ArrowRight, Menu,
  UserRound, Heart, GitCompareArrows, Star, LockKeyhole, TrendingUp,
} from 'lucide-react'
import './App.css'

function App() {
  return (
    <div className="app">
      <div className="announcement"><Sparkles size={14} /> Intelligent Shopping. Secure Decisions.</div>

      <header className="navbar">
        <a className="brand" href="#home"><span className="brand-icon">V</span><span>VYNTARA<span className="brand-dot">.</span></span></a>
        <nav className="nav-links">
          <a href="#home">Home</a><a href="#products">Explore Products</a><a href="#features">Why Vyntara</a><a href="#trust">Trust &amp; Safety</a>
        </nav>
        <div className="nav-actions">
          <a className="icon-button" href="#products" aria-label="Search"><Search size={19} /></a>
          <a className="icon-button" href="#products" aria-label="Wishlist"><Heart size={19} /></a>
          <a className="icon-button" href="#trust" aria-label="Account"><UserRound size={19} /></a>
          <a className="cart-button" href="#products"><ShoppingBag size={17} /> Cart</a>
        </div>
        <button className="mobile-menu" aria-label="Menu" onClick={() => document.querySelector('.nav-links')?.classList.toggle('mobile-open')}><Menu /></button>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-content">
            <div className="eyebrow"><Sparkles size={15} /> THE FUTURE OF SMART SHOPPING</div>
            <h1>Shop Smarter.<br />Compare Better.<br /><span>Buy with Confidence.</span></h1>
            <p className="hero-description">Discover better products, understand real reviews, compare brands and make confident buying decisions with AI-powered shopping intelligence.</p>
            <div className="hero-actions">
              <a href="#products" className="primary-button">Explore Products <ArrowRight size={18} /></a>
              <a href="#features" className="secondary-button">Discover Vyntara</a>
            </div>
            <div className="hero-proof"><div className="proof-icon"><ShieldCheck size={19} /></div><div><strong>Shop with clarity.</strong><span>Trust. Transparency. Intelligence.</span></div></div>
          </div>
          <div className="hero-visual">
            <div className="visual-glow" />
            <div className="shopping-card">
              <div className="card-top"><span className="live-dot" /> AI SHOPPING INTELLIGENCE <Sparkles size={16} /></div>
              <div className="product-preview"><div className="headphone-art">♫</div><div><span className="product-category">FEATURED DISCOVERY</span><h3>Premium Wireless Audio</h3><p>Compare before you choose.</p></div></div>
              <div className="confidence-card">
                <div className="confidence-heading"><ShieldCheck size={19} /><strong>Trust &amp; Confidence</strong><span className="confidence-label">DEMO</span></div>
                <div className="confidence-score"><div className="score-circle">92</div><div><strong>Confidence overview</strong><p>Illustrative product assessment</p></div></div>
                <div className="confidence-bars"><div><span>Product information</span><strong>Strong</strong></div><div><span>Review insights</span><strong>Positive</strong></div><div><span>Value analysis</span><strong>Good</strong></div></div>
              </div>
              <div className="floating-chip"><TrendingUp size={17} /><span>Smarter decisions start here</span></div>
            </div>
          </div>
        </section>

        <section className="value-strip" id="features">
          <div><Sparkles /><span>AI-Powered Discovery</span></div><div><GitCompareArrows /><span>Intelligent Comparisons</span></div><div><ShieldCheck /><span>Trust &amp; Transparency</span></div><div><LockKeyhole /><span>Secure Shopping</span></div>
        </section>

        <section className="section products-section" id="products">
          <div className="section-heading"><div><span className="eyebrow">DISCOVER SOMETHING BETTER</span><h2>Shopping, made <span>intelligent.</span></h2><p>Your next great purchase starts with an informed decision.</p></div><a href="#products" className="text-link">Explore all <ArrowRight size={16} /></a></div>
          <div className="category-grid">
            <a href="#trust" className="category-card"><span className="category-number">01</span><div className="category-symbol">⌁</div><h3>Electronics</h3><p>Technology that fits your needs.</p><ArrowRight size={18} /></a>
            <a href="#trust" className="category-card"><span className="category-number">02</span><div className="category-symbol">◈</div><h3>Fashion</h3><p>Find your style with confidence.</p><ArrowRight size={18} /></a>
            <a href="#trust" className="category-card"><span className="category-number">03</span><div className="category-symbol">✧</div><h3>Home &amp; Living</h3><p>Make every space more yours.</p><ArrowRight size={18} /></a>
            <a href="#trust" className="category-card"><span className="category-number">04</span><div className="category-symbol">◎</div><h3>Accessories</h3><p>Little details, better choices.</p><ArrowRight size={18} /></a>
          </div>
        </section>

        <section className="trust-section" id="trust">
          <div className="trust-copy"><span className="eyebrow">MORE THAN JUST SHOPPING</span><h2>Confidence is the <span>real upgrade.</span></h2><p>Don't just see a product. Understand it. Vyntara brings comparisons, review intelligence and transparent insights together before you make a decision.</p><a href="#products" className="primary-button">Shop intelligently <ArrowRight size={18} /></a></div>
          <div className="trust-points">
            <div><ShieldCheck /><div><strong>Trust &amp; Transparency</strong><p>Understand product and seller information.</p></div></div>
            <div><Star /><div><strong>Review Intelligence</strong><p>Get useful summaries of customer feedback.</p></div></div>
            <div><GitCompareArrows /><div><strong>Better Comparisons</strong><p>Compare features and value side by side.</p></div></div>
          </div>
        </section>
      </main>
      <footer><a className="brand" href="#home"><span className="brand-icon">V</span><span>VYNTARA<span className="brand-dot">.</span></span></a><p>Intelligent Shopping. Secure Decisions.</p><span className="footer-copy">© 2026 Vyntara. All rights reserved.</span></footer>
    </div>
  )
}
export default App
