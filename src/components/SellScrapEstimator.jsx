import { useState } from 'react';
import { Calculator, Mail, ShieldCheck } from 'lucide-react';

const PURITY_OPTIONS = {
  gold: [
    { label: '24k / .999 fine', value: '0.999' },
    { label: '22k', value: '0.9167' },
    { label: '18k', value: '0.750' },
    { label: '14k', value: '0.585' },
    { label: '10k', value: '0.417' },
    { label: "I'm not sure", value: 'unknown' },
  ],
  silver: [
    { label: '.999 fine silver', value: '0.999' },
    { label: 'Sterling silver (.925)', value: '0.925' },
    { label: '90% silver', value: '0.900' },
    { label: '40% silver', value: '0.400' },
    { label: "I'm not sure", value: 'unknown' },
  ],
};

const UNIT_OPTIONS = [
  { label: 'Grams', value: 'grams' },
  { label: 'Troy ounces', value: 'troy_ounces' },
  { label: 'Pennyweight (dwt)', value: 'pennyweight' },
  { label: 'Ounces', value: 'ounces' },
];

const inputClassName =
  'w-full bg-background border border-border rounded-xl px-4 py-3 text-white outline-none focus:border-primary transition-colors';
const labelClassName =
  'block text-xs font-bold uppercase tracking-widest text-text-muted mb-2';

const SellScrapEstimator = () => {
  const [metal, setMetal] = useState('gold');
  const [purity, setPurity] = useState('');
  const [weight, setWeight] = useState('');
  const [unit, setUnit] = useState('grams');
  const [quantity, setQuantity] = useState('1');
  const [description, setDescription] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [isCalculating, setIsCalculating] = useState(false);

  const clearResult = () => {
    setResult(null);
    setError('');
  };

  const handleMetalChange = (nextMetal) => {
    setMetal(nextMetal);
    setPurity('');
    clearResult();
  };

  const calculateEstimate = async () => {
    clearResult();

    if (purity === 'unknown') {
      setError(
        'We cannot estimate an item accurately until its purity is checked. Bring it in or contact us and we will help you identify it.'
      );
      return;
    }

    const numericWeight = Number(weight);
    const numericQuantity = Number(quantity);
    if (!purity || !Number.isFinite(numericWeight) || numericWeight <= 0) {
      setError('Please select the purity and enter the item weight.');
      return;
    }
    if (!Number.isInteger(numericQuantity) || numericQuantity < 1) {
      setError('Please enter a valid quantity.');
      return;
    }

    setIsCalculating(true);
    try {
      const response = await fetch('/api/sell-estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metal,
          purity: Number(purity),
          weight: numericWeight,
          unit,
          quantity: numericQuantity,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !Number.isFinite(data.estimate)) {
        throw new Error(data.error || 'The estimate is temporarily unavailable.');
      }
      setResult(data);
    } catch (err) {
      setError(
        err.message || 'The estimate is temporarily unavailable. Please contact us for a current evaluation.'
      );
    } finally {
      setIsCalculating(false);
    }
  };

  const purityLabel =
    PURITY_OPTIONS[metal].find((option) => option.value === purity)?.label || purity;
  const unitLabel = UNIT_OPTIONS.find((option) => option.value === unit)?.label || unit;
  const formattedEstimate = result
    ? new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: result.currency || 'USD',
      }).format(result.estimate)
    : '';
  const formattedAsOf = result?.asOf
    ? new Intl.DateTimeFormat('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'America/New_York',
      }).format(new Date(result.asOf))
    : '';

  const emailHref = result
    ? `mailto:contact@stackyourgold.com?subject=${encodeURIComponent(
        'Sell Us Your Gold, Silver & Scrap — rough estimate'
      )}&body=${encodeURIComponent(
        [
          'Hello Stack Your Gold | Stack Your Silver,',
          '',
          'I used the rough-estimate tool on your website.',
          description ? `Item: ${description}` : null,
          `Metal: ${metal}`,
          `Purity: ${purityLabel}`,
          `Weight: ${weight} ${unitLabel}`,
          `Quantity: ${quantity}`,
          `Rough estimate shown: ${formattedEstimate}`,
          '',
          'Please let me know the next step for a final evaluation.',
        ]
          .filter(Boolean)
          .join('\n')
      )}`
    : '';

  return (
    <div className="mt-16 bg-surface border border-border p-8 md:p-12 rounded-3xl backdrop-blur shadow-2xl">
      <div className="text-center mb-10">
        <span className="text-primary font-black tracking-[0.4em] text-[10px] uppercase italic">
          Rough Estimate Tool
        </span>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter italic leading-none mt-4">
          Sell Us Your Gold, Silver <span className="text-primary">&amp;</span> Scrap
        </h2>
        <p className="text-text-muted mt-5 max-w-2xl mx-auto leading-relaxed">
          Enter what you have to get a rough estimate before you bring it in.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <div>
            <span className={labelClassName}>Metal</span>
            <div className="grid grid-cols-2 gap-3">
              {['gold', 'silver'].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleMetalChange(option)}
                  className={`py-3 px-4 rounded-xl border-2 font-black uppercase tracking-widest transition-all ${
                    metal === option
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-border bg-background text-text-muted hover:border-primary/50'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="sell-estimate-purity" className={labelClassName}>
                Purity
              </label>
              <select
                id="sell-estimate-purity"
                value={purity}
                onChange={(event) => {
                  setPurity(event.target.value);
                  clearResult();
                }}
                className={inputClassName}
              >
                <option value="">Select purity</option>
                {PURITY_OPTIONS[metal].map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sell-estimate-quantity" className={labelClassName}>
                Quantity
              </label>
              <input
                id="sell-estimate-quantity"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                value={quantity}
                onChange={(event) => {
                  setQuantity(event.target.value);
                  clearResult();
                }}
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="sell-estimate-weight" className={labelClassName}>
                Weight per item
              </label>
              <input
                id="sell-estimate-weight"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                placeholder="Enter weight"
                value={weight}
                onChange={(event) => {
                  setWeight(event.target.value);
                  clearResult();
                }}
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="sell-estimate-unit" className={labelClassName}>
                Weight unit
              </label>
              <select
                id="sell-estimate-unit"
                value={unit}
                onChange={(event) => {
                  setUnit(event.target.value);
                  clearResult();
                }}
                className={inputClassName}
              >
                {UNIT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="sell-estimate-description" className={labelClassName}>
              Item description <span className="normal-case tracking-normal">(optional)</span>
            </label>
            <input
              id="sell-estimate-description"
              type="text"
              placeholder="For example: 14k necklace, sterling flatware, silver coins"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className={inputClassName}
            />
          </div>

          <button
            type="button"
            onClick={calculateEstimate}
            disabled={isCalculating}
            className="w-full bg-primary text-background px-8 py-4 rounded-xl font-black uppercase tracking-widest hover:scale-[1.01] transition-all shadow-xl disabled:opacity-60 disabled:hover:scale-100 flex items-center justify-center gap-3"
          >
            <Calculator size={20} />
            {isCalculating ? 'Calculating…' : 'Calculate Rough Estimate'}
          </button>

          {error && (
            <p role="alert" className="text-sm text-red-300 leading-relaxed">
              {error}
            </p>
          )}
        </div>

        <div className="lg:col-span-2">
          <div className="h-full bg-background/60 border border-border rounded-3xl p-8 flex flex-col">
            <span className="text-xs font-black uppercase tracking-[0.3em] text-text-muted">
              Rough Estimate
            </span>
            <div className="text-5xl font-black text-white tracking-tight mt-5">
              {result ? formattedEstimate : '—'}
            </div>
            {result && formattedAsOf && (
              <p className="text-xs text-text-muted mt-3">Estimate as of {formattedAsOf} ET.</p>
            )}

            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5 mt-8">
              <div className="flex items-start gap-3">
                <ShieldCheck size={20} className="text-primary shrink-0 mt-0.5" />
                <p className="text-sm text-text-muted leading-relaxed">
                  <strong className="text-white">Rough estimate only — not an offer.</strong>{' '}
                  Your final amount may fluctuate by 10% or more depending on the type of item,
                  its actual purity, weight, condition, and any numismatic (collector) value.
                  Purity must be checked before a final evaluation can be made.
                </p>
              </div>
            </div>

            {result && (
              <a
                href={emailHref}
                className="mt-6 inline-flex items-center justify-center gap-3 border border-primary text-primary px-6 py-4 rounded-xl font-black uppercase tracking-widest hover:bg-primary hover:text-background transition-all"
              >
                <Mail size={18} />
                Email Us This Estimate
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellScrapEstimator;
