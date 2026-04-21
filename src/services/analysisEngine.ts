import { GoogleGenAI, Type } from "@google/genai";
import { db, handleFirestoreError } from "../lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface AnalysisResult {
  userId: string;
  filename: string;
  hash: string;
  riskScore: number;
  status: 'clean' | 'suspicious' | 'malicious' | 'critical';
  timestamp: string;
  behaviors: string[];
  iocs: { type: string; value: string }[];
  executionTimeline: { time: string; event: string; status: 'info' | 'warn' | 'error' }[];
  createdAt: any;
}

export const analyzeSample = async (userId: string, name: string, type: string): Promise<AnalysisResult> => {
  // 1. Fetch Sandbox Telemetry from Backend API
  const apiResponse = await fetch("/api/v1/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, type })
  });
  
  if (!apiResponse.ok) throw new Error("Sandbox engine failure");
  const rawData = await apiResponse.json();

  // 2. Perform Neural Threat Analysis via Gemini
  // We feed it the raw telemetry for professional interpretation
  const systemInstruction = `
    You are a Senior Malware Researcher at a top-tier cybersecurity firm.
    Analyze the provided raw sandbox telemetry and return a structured JSON report.
    Be extremely technical, objective, and precise.
    
    Data provided:
    - Metadata: ${JSON.stringify(rawData.metadata)}
    - Behaviors: ${JSON.stringify(rawData.rawBehaviors)}
    - Network: ${JSON.stringify(rawData.networkLogs)}
    
    Interpret these findings to determine:
    1. A risk score (0-100).
    2. A definitive status (clean, suspicious, malicious, critical).
    3. A human-readable behavior summary.
    4. Key Indicators of Compromise (IOCs).
    5. A plausible execution timeline based on the signals.
  `;

  const prompt = "Synthesize this telemetry into a formal Verifiable Analysis Report.";

  const aiResult = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        required: ["riskScore", "status", "behaviors", "iocs", "executionTimeline"],
        properties: {
          riskScore: { type: Type.INTEGER },
          status: { type: Type.STRING, enum: ["clean", "suspicious", "malicious", "critical"] },
          behaviors: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Detailed behavior analysis strings" 
          },
          iocs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: ["type", "value"],
              properties: {
                type: { type: Type.STRING },
                value: { type: Type.STRING }
              }
            }
          },
          executionTimeline: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: ["time", "event", "status"],
              properties: {
                time: { type: Type.STRING },
                event: { type: Type.STRING },
                status: { type: Type.STRING, enum: ["info", "warn", "error"] }
              }
            }
          }
        }
      }
    }
  });

  const synthesis = JSON.parse(aiResult.text || "{}");

  const finalResult: AnalysisResult = {
    userId,
    filename: name,
    hash: rawData.metadata.sha256,
    riskScore: synthesis.riskScore,
    status: synthesis.status,
    timestamp: new Date().toISOString(),
    behaviors: synthesis.behaviors,
    iocs: synthesis.iocs,
    executionTimeline: synthesis.executionTimeline,
    createdAt: serverTimestamp()
  };

  // 3. Persist to Firestore
  await addDoc(collection(db, "analyses"), finalResult)
    .catch(err => handleFirestoreError(err, 'create', 'analyses'));

  return finalResult;
};
