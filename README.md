# Port Checker

A local web tool for Windows developers to check what's running on a port, inspect the process, and kill it — all from the browser.

![Node.js](https://img.shields.io/badge/Node.js-18%2B-green) ![Platform](https://img.shields.io/badge/platform-Windows-blue) ![License](https://img.shields.io/badge/license-MIT-brightgreen)

## Features

- **Check any port** (1–65535) — see which process is using it
- **Process details** — PID, name, memory usage, connection state
- **Kill button** — terminate the process directly from the UI
- **Quick port buttons** — one-click check for common dev ports (React, Vite, Django, etc.)
- **Active port indicators** — quick buttons highlight ports currently in use
- **Kill log** — history of killed processes in the session

## Screenshot

![Port Checker UI](https://github.com/onopuccino/port-checker/raw/master/public/screenshot.png)

## Requirements

- Windows (uses `netstat`, `tasklist`, `taskkill`)
- Node.js 18+

## Quick Start

**Option A — double-click:**

Run `START.bat`. It installs dependencies if needed, opens the browser, and starts the server.

**Option B — terminal:**

```bash
npm install
npm start
```

Then open [http://localhost:4444](http://localhost:4444).

## How It Works

| Layer | Tech | Role |
|-------|------|------|
| Backend | Express (Node.js) | Runs `netstat` and `tasklist` via `child_process.exec` |
| Frontend | Vanilla JS + HTML/CSS | Renders results, handles kill actions |
| Port scan | `netstat -ano` | Lists active connections and listening ports |
| Process info | `tasklist /fi "PID eq ..."` | Maps PID to process name and memory |
| Kill | `taskkill /PID ... /F` | Force-terminates the process |

## API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `GET /api/check/:port` | GET | Check a specific port, returns process list |
| `POST /api/kill/:pid` | POST | Kill a process by PID |
| `GET /api/scan-common` | GET | Returns which common dev ports are active |

## Notes

- **Admin rights may be required** to kill some system processes
- This tool only works on **Windows** (uses Windows CLI commands)
- The server runs on port `4444` — make sure it's free before starting

## License

MIT
