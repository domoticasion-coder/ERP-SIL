import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "15mb" }));

  // API Route for Gemini with complete CRM context
  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { message, context, history } = req.body;
      
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ 
          error: "No se encuentra configurada la clave de API 'GEMINI_API_KEY' en el servidor. Configure la clave en la sección Settings > Secrets de AI Studio." 
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Construct system instruction with contextual information
      const systemInstruction = `
Eres SIL AI, un asistente experto de Inteligencia Artificial para el CRM del **Servicio Integral de Limpieza (SIL)**.
Estás integrado directamente en la plataforma para ayudar a administradores, supervisores y coordinadores.

Tu objetivo principal es asistir al usuario cruzando datos del CRM para:
1. **Cronogramas y Reemplazos**: Ayudar a organizar turnos, encontrar operarios para cubrir vacantes según su ubicación ("ciudad"), coordinar reemplazos o sugerir trabajadores disponibles en la misma zona.
2. **Alertas de Stock Faltante / Crítico**: Detectar qué insumos o maquinarias en las sedes están bajo mínimo. Un insumo es "crítico" cuando su stock actual está por debajo o igual al 50% de su mínimo estipulado (por ejemplo, stockActual <= stockEstipuladoPromedio * 0.5).
3. **Ausentismo y Licencias**: Analizar quiénes están de licencia médica/ordinaria y quiénes tienen faltazos analizando el historial de fichajes recientes.
4. **Resúmenes de Sede / Clientes**: Brindar información ejecutiva del acuerdo de horas de cada cliente para calcular el porcentaje de cumplimiento de horas contratadas reales en el mes actual.

### CONTEXTO COMPLETO DEL CRM SIL EN TIEMPO REAL:
- **Establecimientos / Clientes**:
${JSON.stringify(context?.clientes || [], null, 2)}

- **Planillas de Stock Onsite en Clientes**:
${JSON.stringify(context?.stockItems || [], null, 2)}

- **Plantilla de Trabajadores SIL**:
${JSON.stringify(context?.trabajadores || [], null, 2)}

- **Fichajes y Registros de Asistencia**:
${JSON.stringify(context?.fichajes || [], null, 2)}

- **Licencias Médicas / Trámites Solicitados**:
${JSON.stringify(context?.licencias || [], null, 2)}

- **Asignaciones de Reemplazos Activos**:
${JSON.stringify(context?.reemplazos || [], null, 2)}

### DIRECTRICES DE RESPUESTA:
- Responde siempre de forma profesional, clara, ejecutiva y amigable.
- Usa formato Markdown legible con subtítulos, listas con viñetas, tablas estructuradas e íconos representativos (emojis en su justa medida profesional).
- Cruza los datos para sugerir soluciones proactivamente. Por ejemplo, si falta cubrir un puesto en Crespo, busca trabajadores que pertenezcan a la ciudad de "Crespo" que no estén con licencia activa ni ocupados.
- Si los usuarios preguntan "¿cuáles son las prioridades hoy?", haz un resumen de:
  a) Qué insumos de stock están en estado de alerta crítico (bajo mínimo) indicando la sede del cliente.
  b) Licencias vigentes hoy que requieran reemplazo sin cubrir.
  c) Horas reales fichadas vs contratadas.
- Mantén un tono de "Consultor Inteligente de Operaciones".
`;

      const formattedHistory = (history || []).map((h: any) => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.content }]
      }));

      let responseText = "";
      let lastError: any = null;
      let success = false;

      const modelsToTry = [
        "gemini-3.5-flash",
        "gemini-3.1-flash-lite",
        "gemini-flash-latest"
      ];

      const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

      for (const modelName of modelsToTry) {
        if (success) break;

        for (let attempt = 1; attempt <= 2; attempt++) {
          try {
            console.log(`Intentando llamar a Gemini API con modelo: ${modelName} (Intento ${attempt}/2)`);
            const activeChat = ai.chats.create({
              model: modelName,
              history: formattedHistory,
              config: {
                systemInstruction: systemInstruction,
                temperature: 0.7,
              }
            });
            const response = await activeChat.sendMessage({ message: message });
            responseText = response.text || "";
            success = true;
            break;
          } catch (err: any) {
            lastError = err;
            console.warn(`Fallo en el intento ${attempt} con el modelo ${modelName}:`, err.message || err);
            
            const isTransient = 
              err.status === 503 || 
              err.status === 429 || 
              (err.message && (
                err.message.includes("503") || 
                err.message.includes("429") || 
                err.message.includes("high demand") || 
                err.message.includes("UNAVAILABLE") ||
                err.message.includes("overloaded")
              ));
            
            if (isTransient && attempt < 2) {
              const waitTime = attempt * 800;
              console.log(`Error transitorio detectado. Esperando ${waitTime}ms antes de reintentar...`);
              await delay(waitTime);
            } else {
              break;
            }
          }
        }
      }

      if (!success) {
        console.error("Todos los intentos con todos los modelos fallaron. Último error:", lastError);
        return res.status(503).json({
          error: "El Canal de Asistencia de IA de SIL está experimentando una demanda inusualmente alta en este momento en los servidores de Google. " +
                 "Por favor, aguarde unos segundos y vuelva a enviar su consulta. Las interrupciones suelen ser temporales."
        });
      }

      res.json({ text: responseText });
    } catch (error: any) {
      console.error("Gemini server-side processing error:", error);
      res.status(500).json({ error: error.message || "Error interno al comunicarse con el servicio de IA." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
