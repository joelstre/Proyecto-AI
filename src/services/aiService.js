// src/services/aiService.js

// Si estás en Node 16 o menor, descomenta la siguiente línea
// y ejecuta: npm install node-fetch@2
// const fetch = require('node-fetch');

const { buildPrompt } = require('../utils/promptBuilder');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

if (!GEMINI_API_KEY) {
  console.warn('⚠️  No se ha definido GEMINI_API_KEY en el archivo .env');
}

/**
 * Llama a la API de Gemini y devuelve el texto de la respuesta.
 * En caso de error, imprime en consola el JSON COMPLETO del error.
 */
async function getAIResponse(mode, userMessage) {
  const userPrompt = buildPrompt(mode, userMessage);

  // Endpoint de Gemini
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

  // Cuerpo de la petición según la API de Gemini
  const body = {
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }]
      }
    ],
    generationConfig: {
      temperature: 0.4
    }
  };

  let response;

  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });
  } catch (err) {
    console.error('❌ Error de red al llamar a Gemini (no hubo respuesta HTTP):');
    console.error(err);
    throw new Error('Error de red al llamar a Gemini');
  }

  if (!response.ok) {
    let errorBody;

    try {
      // Intentamos parsear JSON
      errorBody = await response.json();
    } catch (parseErr) {
      // Si no es JSON, lo leemos como texto
      const text = await response.text();
      errorBody = { raw: text };
    }

    console.error('❌ Respuesta de error de Gemini:');
    console.error('Status:', response.status, response.statusText);
    console.error('Cuerpo de error (JSON completo):');
    console.dir(errorBody, { depth: null });

    throw new Error(`Gemini respondió con estado ${response.status}`);
  }

  const data = await response.json();

  // La respuesta de Gemini suele venir en:
  // data.candidates[0].content.parts[*].text
  const parts = data.candidates?.[0]?.content?.parts || [];
  const textResponse = parts
    .map((p) => p.text || '')
    .join('\n')
    .trim();

  return textResponse || 'No se obtuvo respuesta de la IA.';
}

module.exports = { getAIResponse };
