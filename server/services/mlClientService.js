/**
 * Calls the Python Flask ML microservice for price prediction.
 * Falls back gracefully when ML_SERVICE_URL is unset or request fails.
 */

const HEURISTIC = 'heuristic';

const getMlBaseUrl = () => (process.env.ML_SERVICE_URL || '').replace(/\/$/, '');

/**
 * POST /predict on Flask service — returns { predicted_price, model }
 */
const predictFromMlService = async (payload) => {
  const base = getMlBaseUrl();
  if (!base) {
    return { ok: false, reason: 'ML_SERVICE_URL not configured' };
  }

  try {
    const timeoutMs = Number(process.env.ML_REQUEST_TIMEOUT_MS) || 8000;
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(`${base}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    clearTimeout(t);

    if (!res.ok) {
      const text = await res.text();
      return { ok: false, reason: text || `HTTP ${res.status}` };
    }

    const data = await res.json();
    const raw = data.predicted_price ?? data.predictedPrice;
    const price =
      typeof raw === 'number' && Number.isFinite(raw)
        ? raw
        : typeof raw === 'string'
          ? parseFloat(raw)
          : Number(raw);
    if (!Number.isFinite(price)) {
      return { ok: false, reason: 'Invalid ML response (price)' };
    }

    return {
      ok: true,
      predictedPrice: Number(price.toFixed(2)),
      model: data.model || 'unknown'
    };
  } catch (err) {
    return { ok: false, reason: err.message };
  }
};

module.exports = {
  predictFromMlService,
  HEURISTIC
};
