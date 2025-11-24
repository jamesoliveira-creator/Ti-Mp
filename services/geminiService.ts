import { GoogleGenAI, Type } from "@google/genai";
import { Sector, AIAnalysis, Priority } from "../types";

// Initialize the Gemini API client
// Note: API_KEY is injected via process.env.API_KEY environment variable.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeTicket = async (
  description: string,
  sector: Sector
): Promise<AIAnalysis> => {
  try {
    const modelId = "gemini-2.5-flash";
    
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `Analise este chamado de suporte de TI.
      Setor Solicitante: ${sector}
      Descrição do Problema: ${description}
      
      Classifique a prioridade baseada na urgência e impacto no negócio.
      Forneça um resumo curto e técnico.
      Sugira uma solução técnica ou primeiros passos para o técnico de TI.
      Categorize o problema (ex: Hardware, Software, Rede, Acesso).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            priority: {
              type: Type.STRING,
              enum: [Priority.LOW, Priority.MEDIUM, Priority.HIGH, Priority.CRITICAL],
              description: "Nível de prioridade do chamado",
            },
            summary: {
              type: Type.STRING,
              description: "Resumo técnico do problema em uma frase",
            },
            suggestedSolution: {
              type: Type.STRING,
              description: "Passos sugeridos para resolver o problema",
            },
            category: {
              type: Type.STRING,
              description: "Categoria técnica do problema (Hardware, Software, Rede, etc)",
            },
          },
          required: ["priority", "summary", "suggestedSolution", "category"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No text returned from Gemini");
    }

    const parsed = JSON.parse(resultText);

    // Validate and Sanitize data before returning
    // This ensures that even if the model returns an object/array by mistake, we flatten it to a string.
    const safeString = (val: any) => {
      if (typeof val === 'string') return val;
      if (typeof val === 'number') return String(val);
      if (typeof val === 'object') return JSON.stringify(val);
      return '';
    };

    return {
      priority: Object.values(Priority).includes(parsed.priority) ? parsed.priority : Priority.MEDIUM,
      summary: safeString(parsed.summary),
      suggestedSolution: safeString(parsed.suggestedSolution),
      category: safeString(parsed.category)
    };

  } catch (error) {
    console.error("Erro ao analisar chamado com Gemini:", error);
    // Fallback in case of API error
    return {
      priority: Priority.MEDIUM,
      summary: "Erro na análise automática",
      suggestedSolution: "Verificar manualmente.",
      category: "Geral"
    };
  }
};