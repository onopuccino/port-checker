const express = require("express");
const { exec } = require("child_process");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 4444;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Check port - returns processes using that port
app.get("/api/check/:port", (req, res) => {
  const port = parseInt(req.params.port);
  if (!port || port < 1 || port > 65535) {
    return res.json({ error: "Port harus 1-65535" });
  }

  // Use netstat to find processes (works on Windows without admin)
  const cmd = `netstat -ano | findstr ":${port} "`;

  exec(cmd, (err, stdout) => {
    if (!stdout || !stdout.trim()) {
      return res.json({ port, status: "free", processes: [] });
    }

    const lines = stdout.trim().split("\n");
    const pidSet = new Set();
    const connections = [];

    lines.forEach((line) => {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 5) {
        const localAddr = parts[1];
        // Make sure it's actually our port (not e.g. port 30001 matching 3000)
        const addrParts = localAddr.split(":");
        const foundPort = parseInt(addrParts[addrParts.length - 1]);
        if (foundPort === port) {
          const pid = parseInt(parts[parts.length - 1]);
          if (pid && pid > 0) {
            pidSet.add(pid);
            connections.push({
              proto: parts[0],
              local: parts[1],
              foreign: parts[2],
              state: parts[3],
              pid: pid,
            });
          }
        }
      }
    });

    if (pidSet.size === 0) {
      return res.json({ port, status: "free", processes: [] });
    }

    // Get process details for each PID
    const pids = Array.from(pidSet);
    const promises = pids.map((pid) => {
      return new Promise((resolve) => {
        exec(
          `tasklist /fi "PID eq ${pid}" /fo csv /nh`,
          (err2, stdout2) => {
            if (err2 || !stdout2.trim()) {
              resolve({ pid, name: "Unknown", memory: "N/A" });
              return;
            }
            const csvParts = stdout2.trim().split(",");
            if (csvParts.length >= 5) {
              const name = csvParts[0].replace(/"/g, "");
              const memory = csvParts[4].replace(/"/g, "").trim();
              resolve({ pid, name, memory });
            } else {
              resolve({ pid, name: "Unknown", memory: "N/A" });
            }
          }
        );
      });
    });

    Promise.all(promises).then((processes) => {
      const connsByPid = {};
      connections.forEach((c) => {
        if (!connsByPid[c.pid]) connsByPid[c.pid] = [];
        connsByPid[c.pid].push(c);
      });

      const enriched = processes.map((p) => ({
        ...p,
        connections: connsByPid[p.pid] || [],
      }));

      res.json({ port, status: "occupied", processes: enriched });
    });
  });
});

// Kill process by PID
app.post("/api/kill/:pid", (req, res) => {
  const pid = parseInt(req.params.pid);
  if (!pid || pid < 1) {
    return res.json({ success: false, error: "Invalid PID" });
  }

  exec(`taskkill /PID ${pid} /F`, (err, stdout, stderr) => {
    if (err) {
      return res.json({
        success: false,
        error: stderr || "Gagal kill. Coba jalankan sebagai Administrator.",
      });
    }
    res.json({ success: true, message: `PID ${pid} killed` });
  });
});

// Scan common ports
app.get("/api/scan-common", (req, res) => {
  const commonPorts = [80, 443, 3000, 3001, 4200, 5000, 5173, 8000, 8080, 8888, 9000];
  const cmd = `netstat -ano | findstr "LISTENING"`;

  exec(cmd, (err, stdout) => {
    if (!stdout) return res.json({ ports: [] });

    const activePorts = [];
    const lines = stdout.trim().split("\n");

    lines.forEach((line) => {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 5) {
        const localAddr = parts[1];
        const addrParts = localAddr.split(":");
        const port = parseInt(addrParts[addrParts.length - 1]);
        if (commonPorts.includes(port) && !activePorts.includes(port)) {
          activePorts.push(port);
        }
      }
    });

    res.json({ ports: activePorts.sort((a, b) => a - b) });
  });
});

app.listen(PORT, () => {
  console.log("");
  console.log("  ======================================");
  console.log(`  Port Checker running on http://localhost:${PORT}`);
  console.log("  ======================================");
  console.log("");
});
