// Server-side rough-estimate endpoint for "Sell Us Your Gold, Silver & Scrap".
//
// The estimate rate is intentionally kept on the server and is never sent to
// the browser. To adjust it as the market requires, set SELL_ESTIMATE_RATE in
// the Vercel project environment (for example, 0.75) and redeploy. If the
// environment variable is missing or invalid, the internal default below is
// used. The response contains only the rough estimate and the spot timestamp:
// no melt value, percentage, or formula is exposed on the public page.

const DEFAULT_ESTIMATE_RATE = 0.75;
const SPOT_SYMBOLS = { gold: 'XAU', silver: 'XAG' };
const UNIT_TO_TROY_OUNCES = {
  grams: 1 / 31.1035,
  troy_ounces: 1,
  pennyweight: 1 / 20,
  ounces: 1 / 1.09714,
};

function estimateRate() {
  const configured = Number.parseFloat(process.env.SELL_ESTIMATE_RATE);
  if (Number.isFinite(configured) && configured > 0 && configured <= 1.5) {
    return configured;
  }
  return DEFAULT_ESTIMATE_RATE;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid request.' });
    }
  }

  const metal = body?.metal;
  const weight = Number(body?.weight);
  const unit = body?.unit;
  const purity = Number(body?.purity);
  const quantity = Number(body?.quantity);

  if (!SPOT_SYMBOLS[metal]) {
    return res.status(400).json({ error: 'Please choose gold or silver.' });
  }
  if (!Number.isFinite(weight) || weight <= 0 || weight > 100000) {
    return res.status(400).json({ error: 'Please enter a valid weight.' });
  }
  if (!UNIT_TO_TROY_OUNCES[unit]) {
    return res.status(400).json({ error: 'Please choose a valid weight unit.' });
  }
  if (!Number.isFinite(purity) || purity <= 0 || purity > 1) {
    return res.status(400).json({ error: 'Please select the item purity.' });
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10000) {
    return res.status(400).json({ error: 'Please enter a valid quantity.' });
  }

  try {
    const spotResponse = await fetch(
      `https://api.gold-api.com/price/${SPOT_SYMBOLS[metal]}`,
      { headers: { Accept: 'application/json' } }
    );
    if (!spotResponse.ok) throw new Error('Spot feed unavailable');

    const spotData = await spotResponse.json();
    const spotPrice = Number.parseFloat(spotData.price);
    if (!Number.isFinite(spotPrice) || spotPrice <= 0) {
      throw new Error('Spot feed unavailable');
    }

    const troyOunces = weight * UNIT_TO_TROY_OUNCES[unit];
    const meltValue = troyOunces * purity * spotPrice * quantity;
    const estimate = Math.round(meltValue * estimateRate() * 100) / 100;

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
      estimate,
      currency: 'USD',
      asOf: spotData.updatedAt || new Date().toISOString(),
    });
  } catch {
    return res.status(502).json({
      error: 'The estimate is temporarily unavailable. Please contact us for a current evaluation.',
    });
  }
}
