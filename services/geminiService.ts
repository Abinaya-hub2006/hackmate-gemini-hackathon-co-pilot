import { GoogleGenAI, Type, Modality } from "@google/genai";
import { MVPPlan, TeamMemberRole, ErrorFix, PitchOutput, JudgeScore, JudgePersona } from "../types";

// Helper to get fresh AI instance
const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("Gemini API Key is missing. Check your .env.local for VITE_GEMINI_API_KEY or the environment variables.");
  }
  return new GoogleGenAI({ apiKey: apiKey });
};

export async function generateMVPPlan(idea: string): Promise<MVPPlan> {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Plan an MVP for this hackathon idea: "${idea}". Be realistic for a 24-48 hour timeframe.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          problemStatement: { type: Type.STRING },
          targetUsers: { type: Type.ARRAY, items: { type: Type.STRING } },
          mvpScope: { type: Type.ARRAY, items: { type: Type.STRING } },
          techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
          timeline: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                phase: { type: Type.STRING },
                hours: { type: Type.NUMBER },
                tasks: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["phase", "hours", "tasks"]
            }
          }
        },
        required: ["problemStatement", "targetUsers", "mvpScope", "techStack", "timeline"]
      }
    }
  });
  return JSON.parse(response.text?.trim() || '{}');
}

export async function splitTasks(idea: string, teamSize: number): Promise<TeamMemberRole[]> {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Act as a senior technical lead. Split the project "${idea}" into distinct roles and tasks for a team of ${teamSize} people. Return a JSON array of objects.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            role: { type: Type.STRING },
            memberId: { type: Type.NUMBER },
            tasks: { type: Type.ARRAY, items: { type: Type.STRING } },
            focus: { type: Type.STRING }
          },
          required: ["role", "memberId", "tasks", "focus"]
        }
      }
    }
  });
  return JSON.parse(response.text?.trim() || '[]');
}

export async function analyzeError(errorText: string, imageBase64?: string): Promise<ErrorFix> {
  const ai = getAI();
  const parts: any[] = [{ text: `Explain this error and provide a fix: ${errorText}` }];
  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64
      }
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          explanation: { type: Type.STRING },
          solution: { type: Type.STRING },
          command: { type: Type.STRING },
          beginnerNote: { type: Type.STRING }
        },
        required: ["explanation", "solution", "beginnerNote"]
      }
    }
  });
  return JSON.parse(response.text?.trim() || '{}');
}

export async function generatePitchAndDocs(idea: string, plan: string): Promise<PitchOutput> {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a README.md (markdown format), a 1-minute pitch script, and a logical demo flow for this hackathon project: Idea: ${idea}. Plan context: ${plan}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          readme: { type: Type.STRING },
          pitchScript: { type: Type.STRING },
          demoFlow: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["readme", "pitchScript", "demoFlow"]
      }
    }
  });
  return JSON.parse(response.text?.trim() || '{}');
}

export async function evaluateProject(description: string, persona: JudgePersona = 'Technical'): Promise<JudgeScore> {
  const ai = getAI();
  const personaInstructions = {
    Technical: "Focus on architectural scalability, code quality, and technical complexity.",
    Business: "Focus on market fit, monetization, and problem-solving impact.",
    Design: "Focus on UX, UI accessibility, and user flow.",
    Brutal: "Be extremely critical and point out all weak spots like a tough VC."
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Act as a hackathon judge with a ${persona} persona. ${personaInstructions[persona]} Evaluate this project: "${description}". Score it out of 10 for clarity, feasibility, and innovation.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          clarity: { type: Type.NUMBER },
          feasibility: { type: Type.NUMBER },
          innovation: { type: Type.NUMBER },
          feedback: { type: Type.STRING },
          suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["clarity", "feasibility", "innovation", "feedback", "suggestions"]
      }
    }
  });
  return JSON.parse(response.text?.trim() || '{}');
}

export async function generateSpeech(text: string): Promise<string> {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Say this pitch clearly and enthusiastically: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });
  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio returned");
  return base64Audio;
}