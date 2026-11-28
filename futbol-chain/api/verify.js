import { callGeminiVerification } from '../public/gemini-engine.js';

export default async function handler(req, res) {
  // GET: Egiaztatu ea zerbitzariak baduen API gakoa konfiguratuta (ez du gakoa bera erakusten)
  if (req.method === 'GET') {
    const hasServerKey = Boolean(process.env.GEMINI_API_KEY || process.env.GROQ_API_KEY);
    return res.status(200).json({ hasServerKey });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { chain, clientApiKey } = req.body || {};

    if (!Array.isArray(chain) || chain.length < 2) {
      return res.status(400).json({ error: 'Kateak gutxienez 2 futbolari izan behar ditu.' });
    }

    // Erabiltzaileak bere nabigatzailean gako bat jarri badu (adib. gsk_...), hori lehenetsi;
    // bestela (lagunak / inkognito modua), Vercel zerbitzariko gakoa erabili.
    const apiKey = (clientApiKey && clientApiKey.trim()) || process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(401).json({
        error: 'MISSING_API_KEY',
        message: 'Ez dago API gakorik konfiguratuta zerbitzarian.'
      });
    }

    const result = await callGeminiVerification(chain, apiKey);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      error: err.message || 'Errorea katea AA-rekin egiaztatzean.'
    });
  }
}
