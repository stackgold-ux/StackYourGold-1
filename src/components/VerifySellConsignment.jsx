import { ShieldCheck, HandCoins, Gavel } from 'lucide-react';
import SellScrapEstimator from './SellScrapEstimator';

const VerifySellConsignment = () => {
  return (
    <section id="verify" className="py-24 bg-surface/5 border-t border-border overflow-hidden scroll-mt-0">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <span className="text-primary font-black tracking-[0.4em] text-[10px] uppercase italic">Services</span>
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter italic leading-none mt-4">
            Verify <span className="text-primary">/</span> Sell to us <span className="text-primary">/</span> Consignment
          </h1>
          <p className="text-lg text-text-muted mt-6 max-w-2xl mx-auto leading-relaxed">
            Whether you are checking a single bar, selling a stack, or settling an estate — bring it to us.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Verify */}
          <div className="bg-surface border border-border p-10 rounded-3xl backdrop-blur shadow-2xl">
            <div className="p-3 bg-primary/10 rounded-lg text-primary w-fit mb-6">
              <ShieldCheck size={28} />
            </div>
            <h2 className="text-2xl font-black uppercase tracking-widest italic mb-4">Verify</h2>
            <div className="space-y-4 text-text-muted leading-relaxed">
              <p>
                We verify precious metals using multiple techniques, including the Sigma Precious Metal Verifier PRO, which lets us check bullion that is still in its packaging without destroying the package or the bullion.
              </p>
              <p>
                Acid, weight, and XRF testing, plus the Sigma PRO — purchased and in house.
              </p>
              <p>
                For small collectors protecting a stack against clones and fakes, and for families who inherited a collection or an estate.
              </p>
              <p className="text-sm">
                We don&apos;t have the bridge accessory for large pieces yet, so large-bar testing isn&apos;t available yet.
              </p>
              <p className="text-sm font-bold text-white italic">
                Serving New England — we travel for estate or large collections over $4,000.
              </p>
            </div>
          </div>

          {/* Sell to us */}
          <div className="bg-surface border border-border p-10 rounded-3xl backdrop-blur shadow-2xl">
            <div className="p-3 bg-primary/10 rounded-lg text-primary w-fit mb-6">
              <HandCoins size={28} />
            </div>
            <h2 className="text-2xl font-black uppercase tracking-widest italic mb-4">Sell to us</h2>
            <div className="space-y-4 text-text-muted leading-relaxed">
              <p>
                We buy gold and silver at the highest prices possible — reach out to set up an appraisal or consultation.
              </p>
              <p>
                We buy gold and silver coins, bars, and scrap. Honest offers, paid on the spot.
              </p>
              <p className="font-bold text-white italic">
                Stack Your Silver | Stack Your Gold — stackyourgold.com
              </p>
            </div>
          </div>

          {/* Consignment */}
          <div className="bg-surface border border-border p-10 rounded-3xl backdrop-blur shadow-2xl">
            <div className="p-3 bg-primary/10 rounded-lg text-primary w-fit mb-6">
              <Gavel size={28} />
            </div>
            <h2 className="text-2xl font-black uppercase tracking-widest italic mb-4">Consignment</h2>
            <div className="space-y-4 text-text-muted leading-relaxed">
              <p>
                Bring your estate or collection — have it fully appraised and consigned, and we will work to get you the best price possible after a full consultation going over the different options you have to liquidate your estate.
              </p>
              <p>
                Estate evaluations, and consignment sales via auction listings or live shows.
              </p>
            </div>
          </div>
        </div>

        <SellScrapEstimator />

        <div className="text-center mt-16">
          <p className="text-text-muted mb-6">
            Questions about verifying, selling, or consigning? Reach out and we will walk you through it.
          </p>
          <a
            href="mailto:contact@stackyourgold.com"
            className="inline-block bg-primary text-background px-10 py-5 rounded-xl font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl"
          >
            contact@stackyourgold.com
          </a>
        </div>
      </div>
    </section>
  );
};

export default VerifySellConsignment;
