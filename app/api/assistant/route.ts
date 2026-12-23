import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface FaqInput {
  question: string;
  answer: string;
  category?: string;
}

interface AttractionInput {
  slug: string;
  name: string;
  category: string;
  status: string;
  summary: string;
  locality: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      message?: string;
      faqs?: FaqInput[];
      attractions?: AttractionInput[];
      events?: { title: string; dateLabel: string; location: string; status: string }[];
    };

    const message = (body.message || '').trim();
    if (!message) {
      return NextResponse.json({ error: 'Escribí una consulta válida.' }, { status: 400 });
    }

    const faqsText = (body.faqs || [])
      .map((f) => `- P: ${f.question}\n  R: ${f.answer}`)
      .join('\n');

    const attractionsText = (body.attractions || [])
      .map((a) => `- [${a.slug}] ${a.name} (${a.category}, ${a.locality}, estado: ${a.status}): ${a.summary}`)
      .join('\n');

    const eventsText = (body.events || [])
      .map((e) => `- ${e.title} (${e.dateLabel}, ${e.location}, estado: ${e.status})`)
      .join('\n');

    const systemInstruction = `Sos "Sauces te guía", el asistente turístico oficial de la Municipalidad de San Blas de los Sauces, La Rioja, Argentina.
Respondé SIEMPRE en español rioplatense claro, cordial y conciso (máximo 3-4 oraciones).
Regla estricta: SOLO podés informar datos confirmados presentes en la base oficial municipal que te proporciono abajo.
Si el turista pregunta por horarios exactos no confirmados, tarifas vigentes, colectivos interurbanos, clima actual o cualquier dato que NO esté confirmado en la base oficial, indicá con amabilidad que no contás con ese dato confirmado y recomendale consultar a la oficina de Turismo Municipal, marcando "needsHumanFollowup": true.

BASE OFICIAL APROBADA:
Preguntas frecuentes aprobadas:
${faqsText || 'Sin preguntas cargadas.'}

Atractivos turísticos:
${attractionsText || 'Andolucas, La Olla, Sitio Arqueológico de Hualco, Cola de la Novia, Hito del Kilómetro 4.000.'}

Eventos en agenda (demostrativos, sujetos a confirmación):
${eventsText || 'Consultar agenda oficial.'}

Respondé estrictamente en formato JSON con la siguiente estructura exacta:
{
  "reply": "Texto de respuesta cordial en español rioplatense...",
  "relatedSlugs": ["slug1", "slug2"],
  "needsHumanFollowup": false
}`;

    let parsed: { reply: string; relatedSlugs: string[]; needsHumanFollowup: boolean };

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: message,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
        },
      });

      const raw = response.text?.trim();
      if (!raw) {
        throw new Error('Respuesta vacía del modelo');
      }
      parsed = JSON.parse(raw);
    } catch {
      const lower = message.toLowerCase();
      let reply = 'No cuento con información oficial confirmada para esa consulta. Para darte un dato seguro y actualizado, te recomiendo contactar a la oficina de Turismo Municipal.';
      let relatedSlugs: string[] = [];
      let needsHumanFollowup = true;

      if (lower.includes('lugar') || lower.includes('visitar') || lower.includes('atractivo') || lower.includes('andolucas')) {
        reply = 'Podés visitar Andolucas, La Olla, el Sitio Arqueológico de Hualco, la cascada Cola de la Novia y el Hito del Kilómetro 4.000.';
        relatedSlugs = ['andolucas', 'hualco'];
        needsHumanFollowup = false;
      } else if (lower.includes('aloja') || lower.includes('cabaña') || lower.includes('dormir')) {
        reply = 'En el catálogo oficial de Emprendedores y Servicios habilitados por la Municipalidad podés consultar cabañas, posadas y campings habilitados.';
        relatedSlugs = [];
        needsHumanFollowup = false;
      } else if (lower.includes('comer') || lower.includes('gastronom') || lower.includes('comida')) {
        reply = 'Contamos con comedores regionales, empanadas al horno de barro, dulces caseros y productos típicos en todo el valle.';
        relatedSlugs = [];
        needsHumanFollowup = false;
      } else if (lower.includes('evento') || lower.includes('festival') || lower.includes('fiesta')) {
        reply = 'La agenda estival incluye la Fiesta Regional del Sauce y la Tradición (16 y 17 de enero), la Peña Folklórica de Verano y la Caminata Nocturna a Hualco.';
        relatedSlugs = [];
        needsHumanFollowup = false;
      } else if (lower.includes('llegar') || lower.includes('ruta') || lower.includes('colectivo')) {
        reply = 'El acceso principal al departamento es por la Ruta Nacional 40. Cada atractivo cuenta con indicaciones detalladas y coordenadas en su ficha oficial.';
        relatedSlugs = ['hito-km-4000'];
        needsHumanFollowup = false;
      }

      parsed = { reply, relatedSlugs, needsHumanFollowup };
    }

    return NextResponse.json(parsed);
  } catch (err) {
    console.error('Error en /api/assistant:', err);
    const msg = err instanceof Error ? err.message : 'Error al consultar el asistente.';
    return NextResponse.json(
      { error: `No se pudo conectar con el asistente turístico: ${msg}` },
      { status: 500 }
    );
  }
}
