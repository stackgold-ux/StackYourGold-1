/* SYG Web App - Multi-Tab Platform Architecture */
import { useState, useEffect, useRef } from 'react';
import SpotTicker from './components/SpotTicker';
import MetalShop from './components/MetalShop';
import MetalPreview from './components/MetalPreview';
import StackingClub from './components/StackingClub';
import LegacyEngraver from './components/LegacyEngraver';
import SwagShop from './components/SwagShop';
import EducationalHub from './components/EducationalHub';
import AboutUs from './components/AboutUs';
import EbayTab from './components/EbayTab';
import VerifySellConsignment from './components/VerifySellConsignment';
import PricingEvaluator from './components/PricingEvaluator';
import CheckoutFlow from './components/CheckoutFlow';
import MerchantPortal from './components/MerchantPortal';
import CookieConsent from './components/CookieConsent';
import ReceiptWall from './components/ReceiptWall';
import Policies from './components/Policies';
// (Newsletter posts to /api/newsletter — see subscribeNewsletter)
import { trackAddToCart, trackInitiateCheckout } from './utils/tracking';
import { ShoppingCart, Menu, X, ChevronRight, Shield, Award, Zap, ArrowRight, Loader2 } from 'lucide-react';
import LogoGold from './assets/logo-gold.jpg';
import LogoSilver from './assets/logo-silver.jpg';
import HeroLogoGif from './assets/hero-logo.gif';

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [showMerchantPortal, setShowMerchantPortal] = useState(false);
  const [isMerchantActive, setIsMerchantActive] = useState(false);
  const [currentView, setCurrentView] = useState('home');
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('merchant') === 'true') {
      setIsMerchantActive(true);
    }

    // Handle hash-based routing for direct links
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (['home', 'gold', 'silver', 'more', 'holiday', 'verify', 'worth', 'ebay', 'club', 'shop', 'swag', 'legacy', 'education', 'about', 'shipping', 'returns', 'terms', 'privacy', 'contact'].includes(hash)) {
        if (hash === 'club') setCurrentView('home');
        else if (hash === 'shop') setCurrentView('vault');
        else if (hash === 'education') setCurrentView('school');
        else setCurrentView(hash);
      } else if (hash === '') {
        setCurrentView('home');
      }
      window.scrollTo(0, 0);
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); 
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (view) => {
    // Sync hash for deep linking
    if (view === 'home') window.location.hash = '';
    else if (view === 'vault') window.location.hash = 'shop';
    else if (view === 'school') window.location.hash = 'education';
    else window.location.hash = view;
    
    setCurrentView(view);
    setIsMenuOpen(false);
    window.scrollTo(0, 0);
  };

  // Live spot prices from gold-api.com (free quote feed, no key, CORS-open).
  // Falls back to the last known close if the feed is unreachable — never random.
  const [spotPrices, setSpotPrices] = useState({
    gold: 4145.68,
    silver: 60.17,
    platinum: 1692.00,
    palladium: 1166.25
  });
  const [spotLive, setSpotLive] = useState(false);

  useEffect(() => {
    const fetchSpot = async () => {
      try {
        const symbols = { XAU: 'gold', XAG: 'silver', XPT: 'platinum', XPD: 'palladium' };
        const results = await Promise.all(
          Object.keys(symbols).map((s) =>
            fetch(`https://api.gold-api.com/price/${s}`).then((r) => {
              if (!r.ok) throw new Error('spot feed unavailable');
              return r.json();
            })
          )
        );
        const prices = {};
        results.forEach((data) => {
          const key = symbols[data.symbol];
          const price = parseFloat(data.price);
          if (key && !isNaN(price) && price > 0) prices[key] = price;
        });
        if (prices.gold) {
          setSpotPrices((prev) => ({ ...prev, ...prices }));
          setSpotLive(true);
        }
      } catch (err) {
        // Keep fallback values; ticker shows delayed badge.
        setSpotLive(false);
      }
    };
    fetchSpot();
    const interval = setInterval(fetchSpot, 60000);
    return () => clearInterval(interval);
  }, []);

  const addToCart = (product) => {
    trackAddToCart(product);
    setCart([...cart, product]);
    // Standard cart flow: confirm via toast, keep shopper browsing.
    // Checkout opens from the nav cart button.
    setToast(`${product.name} added to your shipment`);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  };

  const subscribeNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.includes('@')) {
      setNewsletterStatus('invalid');
      return;
    }
    try {
      // Server-side endpoint — wire this to your ESP (HubSpot, Klaviyo, etc.)
      // when the backend is ready. Never send API tokens from the browser.
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      if (!res.ok) throw new Error('subscribe failed');
      setNewsletterStatus('success');
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterStatus('unavailable');
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return (
          <>
            {/* Hero Section */}
            <section className="relative py-24 md:py-32 px-4 overflow-hidden">
              <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
                <div className="max-w-2xl text-center md:text-left">
                  <h1 className="text-5xl md:text-8xl font-black uppercase tracking-tighter leading-none mb-8">
                    From Grams to Kilos, You're in control.
                  </h1>
                  <p className="text-xl text-text-muted mb-4 max-w-xl mx-auto md:mx-0">
                    Your Stack, Your Way, Always
                  </p>
                  <p className="text-lg text-text-muted mb-12 max-w-xl mx-auto md:mx-0">
                    Buy gold and silver for your family's stack — or sell us yours. We buy, sell, and consign gold, silver, coins, and scrap for top dollar across Massachusetts and Rhode Island.
                  </p>
                  <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6 justify-center md:justify-start">
                    <button onClick={() => navigateTo('vault')} className="bg-primary text-background px-10 py-5 rounded-xl font-black uppercase tracking-widest flex items-center justify-center group hover:scale-105 transition-all shadow-xl">
                      Start Stacking <ChevronRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </button>
                    <button onClick={() => navigateTo('home')} className="border border-border bg-surface/50 backdrop-blur px-10 py-5 rounded-xl font-black uppercase tracking-widest flex items-center justify-center hover:bg-surface transition-all">
                      Join the Squad
                    </button>
                  </div>
                  <div className="mt-12 flex items-center space-x-6 justify-center md:justify-start">
                    <img src={LogoGold} alt="SYG" className="w-10 h-10 object-contain" />
                    <span className="text-primary font-black tracking-[0.4em] text-[10px] uppercase italic">.999 Fine</span>
                    <img src={LogoSilver} alt="SYS" className="w-10 h-10 object-contain" />
                  </div>
                </div>
                <div className="relative w-full max-w-md hidden md:block">
                  <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full"></div>
                  <img src={HeroLogoGif} alt="SYG Premium Gold" className="w-full h-auto object-contain relative z-10 drop-shadow-[0_0_30px_rgba(212,175,55,0.4)]" />
                </div>
              </div>
              <div className="absolute top-1/2 right-0 -translate-y-1/2 w-1/2 h-full bg-gradient-to-l from-primary/10 to-transparent blur-3xl rounded-full"></div>
            </section>

            {/* Value Props */}
            <section className="py-12 border-y border-border bg-surface/5">
              <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-12">
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-primary/10 rounded-lg text-primary"><Shield size={24} /></div>
                  <div>
                    <h4 className="font-bold uppercase tracking-wider mb-1">Insured Shipping</h4>
                    <p className="text-sm text-text-muted">Every order is fully insured and tracked to your door.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-primary/10 rounded-lg text-primary"><Award size={24} /></div>
                  <div>
                    <h4 className="font-bold uppercase tracking-wider mb-1">Authenticity Guaranteed</h4>
                    <p className="text-sm text-text-muted">Direct from sovereign mints and certified refineries.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-primary/10 rounded-lg text-primary"><Zap size={24} /></div>
                  <div>
                    <h4 className="font-bold uppercase tracking-wider mb-1">Live Pricing</h4>
                    <p className="text-sm text-text-muted">Transparent 20% margin over real-time spot.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* We Buy Section */}
            <section className="py-24 px-4">
              <div className="max-w-7xl mx-auto">
                <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter italic mb-8 leading-none">
                  We Buy Gold, Silver, Coins &amp; Scrap — <span className="text-primary">For Top Dollar</span>
                </h2>
                <div className="space-y-6 text-lg text-text-muted max-w-4xl">
                  <p>
                    Selling gold or silver in Boston, Providence, Plymouth, Fall River, New Bedford, or Worcester? We buy it — bullion bars and rounds, gold and silver coins, scrap gold and silver, estate and inherited collections, and complete coin collections of any size.
                  </p>
                  <p>
                    Here's what makes us different: we look up every single piece before we make an offer. A pawn shop pays melt price and moves on. We check the date, the mint mark, the grade, and the collector market first — because the coin in your drawer that melts for $40 might sell for $400, and you should get paid for what it's actually worth, not just what it weighs.
                  </p>
                  <p>
                    Every piece is verified in front of you with Sigma Precious Metal Verifier PRO, XRF, acid, and weight testing, so you know exactly what you have before you decide. Honest offers, paid on the spot, no pressure to sell.
                  </p>
                  <p>
                    Text 'Gold' to 510.999.GOLD (510.999.4653) to sell your gold, silver, or coins today — or send us a photo for a rough estimate. We travel for estate and large collections over $4,000.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
                  <div className="bg-surface border border-border p-8 rounded-2xl hover:border-primary/30 transition-colors">
                    <h3 className="text-xl font-black uppercase tracking-wider mb-3">Sell Gold &amp; Scrap Gold</h3>
                    <p className="text-text-muted">Broken chains, class rings, dental gold, gold bars and coins — if it's gold, we buy it, in any condition.</p>
                  </div>
                  <div className="bg-surface border border-border p-8 rounded-2xl hover:border-primary/30 transition-colors">
                    <h3 className="text-xl font-black uppercase tracking-wider mb-3">Sell Silver &amp; Silver Coins</h3>
                    <p className="text-text-muted">Sterling, scrap silver, silver dollars, pre-1965 dimes, quarters and halves, and full silver collections.</p>
                  </div>
                  <div className="bg-surface border border-border p-8 rounded-2xl hover:border-primary/30 transition-colors">
                    <h3 className="text-xl font-black uppercase tracking-wider mb-3">Sell Coins &amp; Collections</h3>
                    <p className="text-text-muted">Morgan and Peace dollars, American Eagles, proof sets, and inherited collections — looked up piece by piece, never priced by weight alone.</p>
                  </div>
                </div>
              </div>
            </section>

            <ReceiptWall />

            {/* Sellable Previews — live Shopify inventory by metal */}
            <MetalPreview metal="gold" targetView="gold" navigateTo={navigateTo} addToCart={addToCart} />
            <MetalPreview metal="silver" targetView="silver" navigateTo={navigateTo} addToCart={addToCart} />

            {/* The Problem Section */}
            <section className="py-24 bg-surface/20 border-b border-border relative overflow-hidden">
              <div className="max-w-7xl mx-auto px-4 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                  <div>
                    <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter italic mb-8 leading-none">
                      The Bank Account Lie: <br />
                      <span className="text-primary">Your Savings Are Evaporating</span>
                    </h2>
                    <div className="space-y-6 text-lg text-text-muted">
                      <p>
                        Every hour you spend working is an investment of your life. But if you store the rewards of that work in a standard savings account, you are losing.
                      </p>
                      <p>
                        With record inflation, paper currency is losing purchasing power at an unprecedented rate. The "money" in your bank app is actually a depreciating liability.
                      </p>
                      <p className="font-bold text-white italic">
                        It’s time to stop saving in paper, and start stacking in physical, historic money.
                      </p>
                    </div>
                  </div>
                  <div className="bg-surface border border-border p-10 rounded-3xl relative backdrop-blur-sm shadow-2xl">
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/20 blur-3xl"></div>
                    <h3 className="text-2xl font-black uppercase tracking-widest mb-8 border-b border-border pb-4 italic">Real Ownership</h3>
                    <ul className="space-y-8">
                      {[
                        "No market-timing stress.",
                        "No dealer premiums or hidden fees.",
                        "Direct delivery of physical assets.",
                        "Generational wealth that you can touch."
                      ].map((item, i) => (
                        <li key={i} className="flex items-center space-x-4">
                          <div className="w-8 h-8 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center text-primary text-sm font-black italic">{i+1}</div>
                          <span className="font-bold uppercase tracking-wider text-sm">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <StackingClub spotPrices={spotPrices} addToCart={addToCart} />
          </>
        );
      case 'gold':
        return <div className="pt-8 min-h-screen"><MetalShop metal="gold" addToCart={addToCart} /></div>;
      case 'silver':
        return <div className="pt-8 min-h-screen"><MetalShop metal="silver" addToCart={addToCart} /></div>;
      case 'more':
        return <div className="pt-8 min-h-screen"><MetalShop metal="other" addToCart={addToCart} /></div>;
      case 'holiday':
        return <div className="pt-8 min-h-screen"><MetalShop metal="holiday" addToCart={addToCart} /></div>;
      case 'verify':
        return <div className="pt-8 min-h-screen"><VerifySellConsignment /></div>;
      case 'worth':
        return <div className="pt-8 min-h-screen"><PricingEvaluator spotPrices={spotPrices} /></div>;
      case 'ebay':
        return <div className="pt-8 min-h-screen"><EbayTab /></div>;
      case 'school':
        return <div className="pt-8 min-h-screen"><EducationalHub /></div>;
      case 'swag':
        return <div className="pt-8 min-h-screen"><SwagShop addToCart={addToCart} /></div>;
      case 'shipping':
      case 'returns':
      case 'terms':
      case 'privacy':
      case 'contact':
        return <div className="pt-8 min-h-screen"><Policies page={currentView} /></div>;
      case 'legacy':
        return <div className="pt-8 min-h-screen"><LegacyEngraver spotPrices={spotPrices} addToCart={addToCart} /></div>;
      case 'about':
        return <div className="pt-8 min-h-screen"><AboutUs /></div>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background text-text-main gritty-bg selection:bg-primary selection:text-background relative">
      {/* Pricing disclaimer banner — directed Dec 26, 2026 */}
      <div className="bg-primary text-background px-4 py-3 text-center">
        <p className="max-w-5xl mx-auto text-sm md:text-base font-bold leading-snug">
          Stack Your Gold always strives to give you the best price possible. A reminder that our listed pricing has to be based on the platforms we use and their fees. Some of our platform partners have fees that go up as high as 15%, plus taxes. If there is an item you see, we encourage you to text or call us, as direct sales through the website and cash deals are significantly lower priced. Text "Gold" to 510.999.GOLD.
        </p>
      </div>

      <SpotTicker spotPrices={spotPrices} live={spotLive} />

      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-24 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigateTo('home')}>
            <div className="relative flex items-center">
              <img src={LogoGold} alt="SYG Gold Logo" className="w-12 h-12 object-contain" />
              <img src={LogoSilver} alt="SYS Silver Logo" className="w-10 h-10 object-contain -ml-4 mt-4 border-2 border-background rounded-full" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black uppercase italic tracking-tighter leading-none">Stack Your Gold | Stack Your Silver™</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Solidify Your Family's Legacy</span>
            </div>
          </div>

          <div className="hidden lg:flex items-center space-x-8 font-bold text-sm uppercase tracking-widest">
            {['home', 'gold', 'silver', 'more', 'holiday', 'verify', 'worth', 'ebay', 'swag', 'legacy', 'school', 'about'].map((view) => (
              <button
                key={view}
                onClick={() => navigateTo(view)}
                className={`transition-colors py-2 border-b-2 ${currentView === view ? 'text-primary border-primary' : 'border-transparent hover:text-primary'}`}
              >
                {view === 'home' ? 'Stack Squad' :
                 view === 'gold' ? 'Gold' :
                 view === 'silver' ? 'Silver' :
                 view === 'more' ? 'Vault Finds' :
                 view === 'verify' ? 'Verify / Sell to us / Consignment' :
                 view === 'worth' ? "What's It Worth? / My Stack" :
                 view === 'ebay' ? 'Check us out on eBay' :
                 view === 'school' ? 'School' :
                 view.charAt(0).toUpperCase() + view.slice(1)}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => { setIsCheckoutOpen(true); trackInitiateCheckout(cart); }}
              className="relative p-2 hover:bg-surface rounded-full transition-colors"
            >
              <ShoppingCart size={24} />
              {cart.length > 0 && (
                <span className="absolute top-0 right-0 bg-primary text-background text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </button>
            <button className="lg:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </nav>

      {isMenuOpen && (
        <div className="fixed inset-0 z-40 bg-background pt-24 p-6 lg:hidden font-black uppercase italic">
          <div className="flex flex-col space-y-6 text-2xl">
            {['home', 'gold', 'silver', 'more', 'holiday', 'verify', 'worth', 'ebay', 'swag', 'legacy', 'school', 'about'].map((view) => (
              <button key={view} className="text-left" onClick={() => navigateTo(view)}>
                {view === 'home' ? 'Stack Squad' :
                 view === 'gold' ? 'Gold' :
                 view === 'silver' ? 'Silver' :
                 view === 'more' ? 'Vault Finds' :
                 view === 'verify' ? 'Verify / Sell to us / Consignment' :
                 view === 'worth' ? "What's It Worth? / My Stack" :
                 view === 'ebay' ? 'Check us out on eBay' :
                 view === 'school' ? 'School' :
                 view.charAt(0).toUpperCase() + view.slice(1)}
              </button>
            ))}
          </div>
        </div>
      )}

      {isCheckoutOpen && (
        <div className="fixed inset-0 z-[60] bg-background/95 backdrop-blur-sm flex items-start justify-center p-4 pt-12 md:pt-24 pb-24 overflow-y-auto">
          <div className="w-full max-w-4xl">
            <CheckoutFlow
              cart={cart}
              onComplete={() => {
                setCart([]);
                setIsCheckoutOpen(false);
              }}
              onCancel={() => setIsCheckoutOpen(false)}
            />
          </div>
        </div>
      )}

      <main>
        {renderView()}
        
        {/* Common FAQ Section on all views */}
        <section className="py-24 bg-background px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter italic mb-16 text-center">Common Questions</h2>
            <div className="space-y-8">
              {[
                {
                  q: "Do you buy gold, silver, and coins near me?",
                  a: "Yes. We buy gold, silver, scrap, and coins across Boston, Providence, Plymouth, Fall River, New Bedford, and Worcester, and we travel for estate and large collections over $4,000. Text 'Gold' to 510.999.GOLD (510.999.4653) to get started."
                },
                {
                  q: "How do you decide what to pay for my coins?",
                  a: "We look up every piece individually — date, mint mark, condition, and current collector value — before we offer. That way you don't just get melt price on a coin that might be worth many times more to a collector. We verify metal content in front of you with Sigma PRO, XRF, acid, and weight testing."
                },
                {
                  q: "Do you buy scrap gold and broken jewelry?",
                  a: "Yes — scrap gold and silver in any condition, including broken chains, single earrings, class rings, and dental gold. Bring it in or text us a photo for a rough estimate."
                },
                {
                  q: "I inherited a coin collection. What should I do?",
                  a: "Don't sell it by weight, and don't clean the coins. Send us photos or bring the collection in — we'll evaluate it piece by piece and tell you honestly what's melt value and what's worth more. There's no obligation to sell."
                },
                { 
                  q: "How is your pricing calculated?", 
                  a: "We believe in complete transparency. We pull live spot prices from major global mints and add a 20% margin. This covers our secure sourcing, fully-insured delivery, and operational costs. Stack Squad members enjoy exclusive discounted rates." 
                },
                { 
                  q: "Is shipping safe? What if my package is lost?", 
                  a: "Every single shipment is 100% fully insured by us until it is signed for or delivered to your address. We package everything in secure, highly durable, and completely discreet boxes with no mention of 'gold', 'silver', or 'metals' on the outside to ensure absolute privacy." 
                },
                { 
                  q: "Can I cancel or change my Stack Squad subscription?", 
                  a: "Absolutely. You have total control. You can pause, cancel, increase, or decrease your monthly stacking subscription at any time directly through your dashboard with a single click. No lock-in contracts, no cancellation fees." 
                },
                { 
                  q: "How do custom engravings work?", 
                  a: "Simply select 'Custom Engraving' during checkout on any eligible gold or silver bar. Upload your high-res design, family coat of arms, or type in your desired text. Our designers will generate a high-fidelity visual preview for your approval before our high-precision lasers carve it permanently into the metal." 
                }
              ].map((faq, i) => (
                <div key={i} className="bg-surface border border-border p-8 rounded-2xl hover:border-primary/30 transition-colors">
                  <h4 className="text-xl font-bold mb-4 flex items-center">
                    <span className="text-primary mr-4 font-black italic">Q:</span>
                    {faq.q}
                  </h4>
                  <div className="pl-9 text-text-muted leading-relaxed">
                    <p>{faq.a}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Global CTA Section */}
        <section className="py-32 bg-primary relative overflow-hidden">
          <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
            <h2 className="text-4xl md:text-7xl font-black uppercase tracking-tighter italic mb-8 text-background leading-none">
              The Future Belongs to Those Who Own the Present.
            </h2>
            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6">
              <button onClick={() => navigateTo('home')} className="bg-background text-primary px-10 py-5 rounded-xl font-black uppercase tracking-widest hover:scale-105 transition-all shadow-2xl">
                Join Stack Squad
              </button>
              <button onClick={() => navigateTo('vault')} className="bg-transparent border-2 border-background text-background px-10 py-5 rounded-xl font-black uppercase tracking-widest hover:bg-background hover:text-primary transition-all">
                The Vault
              </button>
            </div>
          </div>
        </section>
      </main>

      {showMerchantPortal && <MerchantPortal />}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] bg-primary text-background px-6 py-3 rounded-full font-black uppercase tracking-widest text-xs shadow-2xl whitespace-nowrap">
          {toast}
        </div>
      )}

      <footer className="bg-surface border-t border-border">
        {/* Newsletter */}
        <div className="border-b border-border/50">
          <div className="max-w-7xl mx-auto px-4 py-16 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left">
              <h3 className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter text-white">
                Get pinged when silver dips.
              </h3>
              <p className="text-text-muted mt-2 text-sm">
                Spot-price drop alerts, restock heads-ups, first dibs on limited drops. No spam — just the signal.
              </p>
            </div>
            <form onSubmit={subscribeNewsletter} className="w-full md:w-auto flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => { setNewsletterEmail(e.target.value); setNewsletterStatus(null); }}
                placeholder="you@email.com"
                className="bg-background border border-border rounded-xl px-5 py-3 text-white font-bold focus:outline-none focus:border-primary w-full sm:w-72"
              />
              <button
                type="submit"
                className="bg-primary text-background px-8 py-3 rounded-xl font-black uppercase tracking-widest text-sm hover:scale-105 transition-all shadow-xl whitespace-nowrap"
              >
                Join the Stack List
              </button>
            </form>
          </div>
          {newsletterStatus === 'success' && (
            <p className="text-center text-green-400 font-bold text-sm pb-8 -mt-8">You're on the list. Watch your inbox.</p>
          )}
          {newsletterStatus === 'invalid' && (
            <p className="text-center text-red-400 font-bold text-sm pb-8 -mt-8">Please enter a valid email address.</p>
          )}
          {newsletterStatus === 'unavailable' && (
            <p className="text-center text-amber-400 font-bold text-sm pb-8 -mt-8">Signups aren't live yet — check back soon.</p>
          )}
        </div>

        {/* Link columns */}
        <div className="max-w-7xl mx-auto px-4 py-16 grid grid-cols-2 md:grid-cols-4 gap-10">
          <div>
            <h4 className="font-black uppercase tracking-widest text-xs text-primary mb-5">Shop</h4>
            <ul className="space-y-3 text-sm text-text-muted font-bold">
              <li><button onClick={() => navigateTo('instock')} className="hover:text-primary transition-colors uppercase tracking-wider text-xs">In Stock Now</button></li>
              <li><button onClick={() => navigateTo('vault')} className="hover:text-primary transition-colors uppercase tracking-wider text-xs">Bullion</button></li>
              <li><button onClick={() => navigateTo('holiday')} className="hover:text-primary transition-colors uppercase tracking-wider text-xs">Holiday</button></li>
              <li><button onClick={() => navigateTo('verify')} className="hover:text-primary transition-colors uppercase tracking-wider text-xs">Verify / Sell to us / Consignment</button></li>
              <li><button onClick={() => navigateTo('ebay')} className="hover:text-primary transition-colors uppercase tracking-wider text-xs">Check us out on eBay</button></li>
              <li><button onClick={() => navigateTo('swag')} className="hover:text-primary transition-colors uppercase tracking-wider text-xs">Swag</button></li>
              <li><button onClick={() => navigateTo('home')} className="hover:text-primary transition-colors uppercase tracking-wider text-xs">Stack Squad</button></li>
            </ul>
          </div>
          <div>
            <h4 className="font-black uppercase tracking-widest text-xs text-primary mb-5">Support</h4>
            <ul className="space-y-3 text-sm text-text-muted font-bold">
              <li><button onClick={() => navigateTo('shipping')} className="hover:text-primary transition-colors uppercase tracking-wider text-xs">Shipping Policy</button></li>
              <li><button onClick={() => navigateTo('returns')} className="hover:text-primary transition-colors uppercase tracking-wider text-xs">Returns &amp; Refunds</button></li>
              <li><button onClick={() => navigateTo('contact')} className="hover:text-primary transition-colors uppercase tracking-wider text-xs">Contact Us</button></li>
            </ul>
          </div>
          <div>
            <h4 className="font-black uppercase tracking-widest text-xs text-primary mb-5">Company</h4>
            <ul className="space-y-3 text-sm text-text-muted font-bold">
              <li><button onClick={() => navigateTo('about')} className="hover:text-primary transition-colors uppercase tracking-wider text-xs">About</button></li>
              <li><button onClick={() => navigateTo('school')} className="hover:text-primary transition-colors uppercase tracking-wider text-xs">School</button></li>
              <li><button onClick={() => navigateTo('terms')} className="hover:text-primary transition-colors uppercase tracking-wider text-xs">Terms of Service</button></li>
              <li><button onClick={() => navigateTo('privacy')} className="hover:text-primary transition-colors uppercase tracking-wider text-xs">Privacy Policy</button></li>
            </ul>
          </div>
          <div>
            <h4 className="font-black uppercase tracking-widest text-xs text-primary mb-5">Our Promise</h4>
            <ul className="space-y-3 text-xs text-text-muted font-bold uppercase tracking-wider">
              <li>Fully insured delivery</li>
              <li>Authenticity guaranteed</li>
              <li>Live transparent pricing</li>
              <li>Discreet packaging</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border/50">
          <div className="max-w-7xl mx-auto px-4 py-8 text-center">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-6 mb-4 text-xs font-bold uppercase tracking-widest">
              <a href="mailto:contact@stackyourgold.com" className="text-text-muted hover:text-primary transition-colors">contact@stackyourgold.com</a>
              <span className="hidden sm:inline text-border">|</span>
              <a href="https://www.whatnot.com/user/stackgold_silver" target="_blank" rel="noopener noreferrer" className="text-text-muted hover:text-primary transition-colors">Whatnot: @stackgold_silver</a>
            </div>
            <p className="text-xs text-text-muted mb-4 max-w-3xl mx-auto">Stack Your Gold | Stack Your Silver — We buy, sell, and consign gold, silver, coins, and scrap for top dollar. Serving Boston, Providence, Plymouth, Fall River, New Bedford, Worcester, and all of Massachusetts &amp; Rhode Island. Text 'Gold' to 510.999.GOLD (510.999.4653) · contact@stackyourgold.com</p>
            <p className="text-xs text-text-muted">© 2026 Stack Your Gold | Stack Your Silver LLC. All rights reserved.</p>
            <p className="mt-2 italic text-primary/50 text-xs">Your Future. Your Stack. Your Legacy.™</p>
          </div>
        </div>
      </footer>

      <CookieConsent />
    </div>
  );
}

export default App;
