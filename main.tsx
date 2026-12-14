import React from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  const [prompt, setPrompt] = React.useState("");
  const [reply, setReply] = React.useState("Your proactive workspace is ready. Connect a sandbox integration to begin.");
  const [busy, setBusy] = React.useState(false);
  async function send() {
    if (!prompt.trim()) return;
    setBusy(true);
    try {
      const response = await fetch("http://localhost:4100/v1/agent/run", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ threadId: "desktop-main", role: "user", content: prompt })
      });
      const data = await response.json();
      setReply(data.text || JSON.stringify(data));
      setPrompt("");
    } catch { setReply("API unavailable. Start the backend with pnpm dev."); }
    finally { setBusy(false); }
  }
  return <main><aside><div className="brand">✦ Duet</div><nav><button>Inbox</button><button>Work</button><button>Sales</button><button>Finance</button><button>Personal</button></nav><div className="muted">Workspace · Local simulator</div></aside><section><header><div><h1>Good evening</h1><p>Your work, thoughtfully in motion.</p></div><span className="pill">● Offline-safe mode</span></header><div className="brief"><h2>Today’s briefing</h2><p>Connect Gmail, Calendar, Slack or your business tools to generate prioritized briefs and event alerts. Demo connectors never access real accounts.</p></div><article><div className="avatar">✦</div><div><b>Duet</b><p>{reply}</p></div></article><footer><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Ask Duet to research, plan, or prepare a draft…"/><button className="send" disabled={busy} onClick={send}>{busy ? "Working…" : "Send ↑"}</button></footer></section></main>;
}
createRoot(document.getElementById("root")!).render(<App />);
