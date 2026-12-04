import { Store, ExternalLink } from 'lucide-react';

const EBAY_URL = 'https://www.ebay.com/usr/stackyoursilver';

const EbayTab = () => {
  return (
    <section id="ebay" className="py-24 bg-surface/5 border-t border-border overflow-hidden scroll-mt-0">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <span className="text-primary font-black tracking-[0.4em] text-[10px] uppercase italic">Shop with us</span>
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter italic leading-none mt-4">
            Check us out <span className="text-primary">on eBay</span>
          </h1>
          <p className="text-lg text-text-muted mt-6 max-w-2xl mx-auto leading-relaxed">
            Prefer to buy through eBay? Our eBay store carries the same gold, silver, and copper you will find here — listed as stackyoursilver.
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="bg-surface border border-border p-10 rounded-3xl backdrop-blur shadow-2xl text-center">
            <div className="p-3 bg-primary/10 rounded-lg text-primary w-fit mb-6 mx-auto">
              <Store size={28} />
            </div>
            <h2 className="text-2xl font-black uppercase tracking-widest italic mb-4">Our eBay store</h2>
            <p className="text-text-muted leading-relaxed mb-8">
              Browse our live eBay listings and buy through eBay if that is where you feel most secure.
            </p>
            <a
              href={EBAY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-primary text-background px-10 py-5 rounded-xl font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl"
            >
              Visit our eBay store <ExternalLink size={18} />
            </a>
            <p className="text-sm text-text-muted mt-8 leading-relaxed">
              Please note: Stack Your Gold | Stack Your Silver is not responsible for any issues that arise from transactions made directly through the eBay platform.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EbayTab;
