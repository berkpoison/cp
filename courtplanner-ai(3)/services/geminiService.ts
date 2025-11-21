
import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `
You are an expert Sports Facility Architect and Planner. 
You help users design layouts for tennis clubs, padel centers, and multi-sport complexes.
You have deep knowledge of:
- Standard court dimensions (ITF for tennis, FIP for padel).
- Required safety zones and run-off areas.
- Optimal orientation (typically North-South to minimize sun glare).
- Space efficiency and clubhouse placement.

When users ask questions, provide concise, professional, and actionable advice.
If asked about dimensions:
- Tennis Court: 23.77m x 10.97m (playing area). Recommended total area including run-off is 36.57m x 18.29m.
- Padel Court: 20m x 10m (playing area). Enclosed by glass/mesh walls.

Format your responses nicely.
`;

export const getPlanningAdvice = async (userQuery: string, history: { role: string, text: string }[] = []): Promise<string> => {
  try {
    // Initialize client here to avoid top-level crashes if process.env is not immediately ready
    // Add safety check for process definition
    const apiKey = (typeof process !== 'undefined' && process.env) ? process.env.API_KEY : '';
    
    if (!apiKey) {
      return "API Key is missing. Please ensure the environment is configured correctly.";
    }

    const ai = new GoogleGenAI({ apiKey });
    const modelId = 'gemini-2.5-flash';
    
    // Reconstruct chat history for context
    const historyContents = history.map(h => ({
      role: h.role,
      parts: [{ text: h.text }]
    }));

    const chat = ai.chats.create({
      model: modelId,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
      history: historyContents
    });

    const result = await chat.sendMessage({ message: userQuery });
    return result.text || "I couldn't generate a response.";

  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I encountered an error while consulting the architect AI. Please check your API key.";
  }
};
