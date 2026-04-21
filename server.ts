import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  // This endpoint simulates a high-fidelity malware sandbox.
  // In a production environment, this would interface with Cuckoo, Any.Run, or similar.
  app.post("/api/v1/analyze", (req, res) => {
    const { name, type } = req.body;
    
    const analysisPayload = {
      timestamp: new Date().toISOString(),
      jobId: `SCAN_${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      metadata: {
        filename: name || "unknown_sample",
        fileType: type || "application/octet-stream",
        entropy: (Math.random() * (8 - 4) + 4).toFixed(4),
        sha256: Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join("")
      },
      rawBehaviors: [
        "Process injection into explorer.exe via SetThreadContext",
        "Encrypted traffic detected over port 443 (non-standard SSL pinning)",
        "Registry persistence: HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run",
        "Mutex identification: Global\\{7FB23512-B8E5-46D1-9B5A-4FE28C3C9103}",
        "Dynamic API resolution (GetProcAddress) used for hiding imports"
      ],
      networkLogs: [
        { dest: "45.12.88.2", protocol: "HTTPS", alert: "C2_KNOWN_SHADOW_IP" },
        { dest: "update-service-microsoft.com", protocol: "DNS", alert: "TYPOSQUATTING_DOMAIN" }
      ]
    };

    // Simulate network latency
    setTimeout(() => {
      res.json(analysisPayload);
    }, 1500);
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "operational", node: "sentinel-4" });
  });

  // Vite middleware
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
