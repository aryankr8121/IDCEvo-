import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { initialTelemetryReport } from "./src/data";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory telemetry database state
let currentTelemetryData = JSON.parse(JSON.stringify(initialTelemetryReport));

// Lazily initialized Gemini instance
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// REST APIs
// 1. Get raw telemetry report dataset
app.get("/api/stability/data", (req, res) => {
  res.json(currentTelemetryData);
});

// 2. Triage / Update ticket workflow
app.post("/api/stability/ticket", (req, res) => {
  const { crashid, ticket_id, ticket_title, ticket_status, ticket_domain } = req.body;

  if (!crashid) {
    return res.status(400).json({ error: "Missing crashid" });
  }

  let updated = false;

  // Search and update the ticket status inside currentTelemetryData
  const swData = currentTelemetryData.sw_data.data;
  for (const crashType of Object.keys(swData)) {
    const appsList = swData[crashType];
    for (const appPkg of Object.keys(appsList)) {
      const appReport = appsList[appPkg];
      for (const reasonHeader of Object.keys(appReport.info)) {
        const group = appReport.info[reasonHeader];
        for (const detail of group.details) {
          if (detail.crashid === crashid) {
            if (ticket_id !== undefined) detail.ticket_id = ticket_id;
            if (ticket_title !== undefined) detail.ticket_title = ticket_title;
            if (ticket_status !== undefined) detail.ticket_status = ticket_status;
            if (ticket_domain !== undefined) detail.ticket_domain = ticket_domain;
            updated = true;
          }
        }
      }
    }
  }

  if (updated) {
    res.json({ success: true, telemetry: currentTelemetryData });
  } else {
    res.status(404).json({ error: `Crash ID ${crashid} not found` });
  }
});

// 3. AI-Powered stability analyzer
app.post("/api/stability/analyze", async (req, res) => {
  const { crashid, appName, crashType, errorReason, rawLogs } = req.body;

  if (!crashid || !appName) {
    return res.status(400).json({ error: "Missing required crash parameters" });
  }

  const ai = getAiClient();
  if (!ai) {
    // Return high quality deterministic offline analysis if Gemini is not configured
    const mockReproductionMapping: Record<string, string[]> = {
      "ANR:fc13ce2a58606632c6534b72d51010cd463bb1b9": [
        "Select Vehicle Media Control from Main Menu.",
        "Rapidly trigger media metadata changes via Steering Wheel Control scroll.",
        "Initiate Vehicle Standby State concurrently while thread lock holds.",
        "Confirm LauncherGoodbyeScreenService fails to bind within the 5000ms system watch interval."
      ],
      "ANR:2b434d0363245c8876c0c151a624eb8707adac73": [
        "Boot ECU infotainment to standard home dashboard.",
        "Initiate Vehicle Shutdown immediately after start sequence (within 3s).",
        "Observe executing service goodbye.LauncherGoodbyeScreenService on main thread blocks the system server looper.",
        "Check /proc/pressure/cpu showing severe pressure (>55% CPU avg10)."
      ],
      "JAVA_CRASH:nav90bc89fac21fdb921473de": [
        "Open Navigation panel during early GPS handshake.",
        "Simulate LocationProvider return value being null (no satellites locked block).",
        "Look for immediate crash in updateCurrentIndicator due to attempt to unwrap null Latitude coords."
      ],
      "TOMBSTONE:sf012abc89fed01": [
        "Connect multiple auxiliary HDMI displays to passenger infotainment node.",
        "Toggle split-screen app loading rapidly under extreme frame drawing rates.",
        "Fatal SIGSEGV occurs as android::GraphicBuffer fails to lock state."
      ]
    };

    const steps = mockReproductionMapping[crashid] || [
      "Simulate extreme CPU load on the vehicle's secondary entertainment channel.",
      "Trigger app lifecycle transition (e.g. exit, standby, pause).",
      "Observe that main thread message queue blocks, causing system reboot/tombstone."
    ];

    return res.json({
      crashid,
      analysis: {
        rootCause: `Local Offline Mode: ${crashType} caused by extreme thread blockage or native handler signal. The main thread in ${appName} was occupied by heavy transaction operations, preventing UI handler dispatching under SW version idcevo-pu2607. (Configure GEMINI_API_KEY in secrets for dynamic Gemini insights)`,
        reproductionSteps: steps,
        performanceImpact: "Severe infotainment unresponsive state; backup display freezes or drops layers momentarily before recovering.",
        recommendedFix: `Offload intensive service functions to background dispatch threads or Executors. Ensure lifecycle handlers like onStop() or onDestroy() complete within <500ms. Avoid holding system locks.`,
        suggestedJiraLabel: `${appName.split(".").pop() || "ECU"}-Stability-Fix`
      }
    });
  }

  try {
    const prompt = `You are a Principal stability engineer specializing in Android Infotainment & Telemetry for BMW ECUs (IDCE, idcevo-pu2607).
Analyze this stability crash telemetry report and produce a professional, highly detailed triage assessment in JSON format.

Crash ID: ${crashid}
App: ${appName}
Crash Type: ${crashType}
Error Signature/Reason: ${errorReason}
Raw Crash Dump Logs / Process Info / CPU load:
${JSON.stringify(rawLogs)}

Provide precise answers mapped exactly to the required JSON schema fields. Make the analysis extremely specialized, citing Android lifecycle rules, thread bindings, or specific memory/CPU pressures.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a specialized diagnostic triage assistant. Answer in precise JSON mapping exactly to the schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rootCause: {
              type: Type.STRING,
              description: "Detailed description of what caused the crash, highlighting thread locks, pressure, or lifecycle issues."
            },
            reproductionSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exactly 3-4 professional vehicle reproduction checklist steps."
            },
            performanceImpact: {
              type: Type.STRING,
              description: "The visual/physical impact on the passenger cluster, infotainment screen, or central backup display."
            },
            recommendedFix: {
              type: Type.STRING,
              description: "Concrete fix steps, such as code snippets or asynchronous dispatcher practices."
            },
            suggestedJiraLabel: {
              type: Type.STRING,
              description: "One unified triage label, e.g. CoreUI-Active-Service, Navigation-Location-NPE."
            }
          },
          required: ["rootCause", "reproductionSteps", "performanceImpact", "recommendedFix", "suggestedJiraLabel"]
        }
      }
    });

    if (response && response.text) {
      const parsedAnalysis = JSON.parse(response.text.trim());
      res.json({
        crashid,
        analysis: parsedAnalysis
      });
    } else {
      throw new Error("No response or text returned from Gemini");
    }
  } catch (error: any) {
    console.error("Gemini triage failure: ", error);
    res.status(500).json({ error: `Gemini execution failed: ${error.message}` });
  }
});

// Configure Vite middleware or static server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
