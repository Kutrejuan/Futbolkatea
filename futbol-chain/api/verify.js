import { callGeminiVerification } from '../public/gemini-engine.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { chain, clientApiKey } = req.body || {};

    if (!Array.isArray(chain) || chain.length < 2) {
      return res.status(400).json({ error: 'La cadena debe tener al menos 2 futbolistas.' });
    }

    const apiKey = process.env.GEMINI_API_KEY || clientApiKey;
    if (!apiKey) {
      return res.status(401).json({
        error: 'MISSING_API_KEY',
        message: 'No hay GEMINI_API_KEY configurada en el servidor.'
      });
    }

    const result = await callGeminiVerification(chain, apiKey);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      error: err.message || 'Error al verificar la cadena con Gemini.'
    });
  }
}
