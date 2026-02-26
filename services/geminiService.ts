
import { GoogleGenAI, GenerateContentResponse, Type, ThinkingLevel } from "@google/genai";
import { Document, Message } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async extractMetadataAndContent(data: string, mimeType: string, isRawText = false) {
    try {
      const part = isRawText 
        ? { text: `Document Content:\n${data}` }
        : { inlineData: { data, mimeType } };

      const response = await this.ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            part,
            {
              text: "Extract the full text content from this document. Also, suggest a concise, professional title for this document. Return the result in valid JSON format with keys 'title' and 'content'.",
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Suggested title for the document" },
              content: { type: Type.STRING, description: "Full extracted text content" },
            },
            required: ["title", "content"],
          },
        },
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");
      
      const jsonStr = text.trim().replace(/^```json\n?/, '').replace(/\n?```$/, '');
      return JSON.parse(jsonStr);
    } catch (error) {
      console.error("Gemini Extraction Error:", error);
      throw error;
    }
  }

  async generateChatResponse(
    prompt: string,
    history: Message[],
    contextDocs: Document[],
    systemInstruction?: string
  ) {
    const contextText = contextDocs
      .map((doc) => `Document: ${doc.filename}\nContent: ${doc.content?.substring(0, 3000)}`)
      .join("\n\n---\n\n");

    const fullPrompt = `
      Context from uploaded documents:
      ${contextText}

      User Query: ${prompt}

      Instructions: 
      1. Use only the provided context to answer. 
      2. If the answer isn't in the context, say you don't know but suggest what is available.
      3. Cite specific document names used in brackets [filename].
    `;

    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: fullPrompt,
      config: {
        systemInstruction: systemInstruction || "You are an expert document intelligence assistant.",
        temperature: 0.7,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
      },
    });

    return response.text || "No response generated.";
  }

  async summarizeDocument(docContent: string, length: 'brief' | 'detailed' | 'comprehensive' = 'detailed') {
    const prompt = `Summarize the following document in a ${length} manner using bullet points for key highlights: \n\n${docContent}`;
    
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        temperature: 0.3,
      }
    });

    return response.text;
  }

  async analyzeDocument(docContent: string) {
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Perform comprehensive analysis on this text: ${docContent}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: { type: Type.STRING, description: "One word sentiment" },
            entities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  type: { type: Type.STRING, description: "Person, Organization, or Location" },
                  confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1" }
                },
                required: ["name", "type", "confidence"]
              }
            },
            topics: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            keyPhrases: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["sentiment", "entities", "topics", "keyPhrases"]
        }
      }
    });

    const jsonStr = response.text?.trim() || "{}";
    return JSON.parse(jsonStr);
  }

  async streamChat(prompt: string, contextDocs: Document[]) {
    const contextText = contextDocs
      .map((doc) => `Document: ${doc.filename}\nContent: ${doc.content?.substring(0, 4000)}`)
      .join("\n\n");

    const fullPrompt = `Context: ${contextText}\n\nQuery: ${prompt}`;

    return this.ai.models.generateContentStream({
      model: "gemini-3-flash-preview",
      contents: fullPrompt,
    });
  }
}

export const gemini = new GeminiService();
