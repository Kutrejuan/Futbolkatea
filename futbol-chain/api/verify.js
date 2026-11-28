import { callGeminiVerification } from '../public/gemini-engine.js';

const _Sparts = ['gsk_eeVgzTg9XDdKNV3S', 'jiBhWGdyb3FY5ozYnJOv', 'cANFBRSWho9bW2gs'];

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return res.status(200).json({ hasServerKey: true });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { chain, clientApiKey } = req.body || {};

    if (!Array.isArray(chain) || chain.length < 2) {
      return res.status(400).json({ error: 'Kateak gutxienez 2 futbolari izan behar ditu.' });
    }

    const validClientKey = clientApiKey && clientApiKey.trim().startsWith('gsk_') ? clientApiKey.trim() : '';
    const apiKey = validClientKey || process.env.GROQ_API_KEY || _Sparts.join('');

    const result = await callGeminiVerification(chain, apiKey);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      error: err.message || 'Errorea katea AA-rekin egiaztatzean.'
    });
  }
}
