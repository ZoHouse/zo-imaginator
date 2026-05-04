"use client";

import { useEffect, useRef, useState } from "react";

const MODEL_VIEWER_SRC = "https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js";

function ensureModelViewer() {
  if (typeof document === "undefined") return;
  if (document.querySelector(`script[src="${MODEL_VIEWER_SRC}"]`)) return;
  const s = document.createElement("script");
  s.type = "module";
  s.src = MODEL_VIEWER_SRC;
  document.head.appendChild(s);
}

export default function ThreeDStudio() {
  const [mode, setMode] = useState("text");          // 'text' | 'image'
  const [prompt, setPrompt] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState("");
  const [state, setState] = useState("empty");       // 'empty' | 'progress' | 'result' | 'error'
  const [progress, setProgress] = useState({ status: "queued", percent: 0, taskId: "" });
  const [errorMsg, setErrorMsg] = useState("");
  const [modelUrl, setModelUrl] = useState("");
  const fileInputRef = useRef(null);
  const pollRef = useRef(null);

  useEffect(() => {
    ensureModelViewer();
    return () => { if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; } };
  }, []);

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImageDataUrl(reader.result);
    reader.readAsDataURL(file);
  };

  const onFileChange = (e) => handleFile(e.target.files?.[0]);

  const onDrop = (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files?.[0]);
  };

  const onGenerate = async () => {
    const key = (typeof window !== "undefined" && (localStorage.getItem("zo_tripo_key") || "").trim()) || "";
    if (!key) {
      alert("Add your Tripo3D API key in Settings first.\n\nGet one at https://platform.tripo3d.ai/api-keys");
      return;
    }
    const body = { key, type: mode };
    if (mode === "text") {
      const p = prompt.trim();
      if (!p) { alert("Enter a prompt first."); return; }
      body.prompt = p;
    } else {
      if (!imageDataUrl) { alert("Drop or pick an image first."); return; }
      body.image_b64 = imageDataUrl;
    }
    setState("progress");
    setProgress({ status: "submitting", percent: 0, taskId: "" });
    setErrorMsg("");
    setModelUrl("");

    try {
      const resp = await fetch("/api/zo/tripo/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || `submit failed (${resp.status})`);
      const taskId = data.task_id;
      setProgress({ status: "queued", percent: 0, taskId });

      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = setInterval(async () => {
        try {
          const sResp = await fetch(`/api/zo/tripo/status?task_id=${encodeURIComponent(taskId)}&key=${encodeURIComponent(key)}`);
          const sData = await sResp.json();
          if (!sResp.ok) throw new Error(sData.error || `status failed (${sResp.status})`);
          setProgress({ status: sData.status, percent: sData.progress ?? 0, taskId });
          if (sData.status === "success" && sData.model_url) {
            clearInterval(pollRef.current); pollRef.current = null;
            setModelUrl(sData.model_url);
            setState("result");
          } else if (["failed", "cancelled", "banned", "expired"].includes(sData.status)) {
            clearInterval(pollRef.current); pollRef.current = null;
            throw new Error(`task ${sData.status}`);
          }
        } catch (e) {
          if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
          setState("error");
          setErrorMsg(e.message || String(e));
        }
      }, 4000);
    } catch (e) {
      setState("error");
      setErrorMsg(e.message || String(e));
    }
  };

  const tabClass = (active) =>
    `px-5 py-2 text-[11px] font-black uppercase tracking-widest rounded-md transition-all ${active ? "bg-[#F26430] text-black" : "text-white/40 hover:text-white"}`;

  return (
    <div className="h-full w-full flex flex-col overflow-y-auto bg-[#050505] text-white">
      <div className="max-w-5xl mx-auto w-full px-6 py-8 flex flex-col gap-6">
        {/* header */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#F26430] flex items-center justify-center shadow-glow">
            <img src="/zo/zo-symbol.svg" alt="Zo" className="w-7 h-7" style={{ filter: "brightness(0) invert(1)" }} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight">3D Studio</h1>
            <p className="text-[10px] font-bold text-[#F26430] uppercase tracking-[0.25em] mt-1">Tripo3D · text-to-3D · image-to-3D · BYOK</p>
          </div>
        </div>

        {/* mode toggle */}
        <div className="inline-flex bg-white/5 p-1 rounded-lg w-fit">
          <button onClick={() => setMode("text")} className={tabClass(mode === "text")}>Text → 3D</button>
          <button onClick={() => setMode("image")} className={tabClass(mode === "image")}>Image → 3D</button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6 min-h-[500px]">
          {/* input panel */}
          <div className="bg-white/[0.02] border border-white/5 rounded-xl p-5 flex flex-col gap-4">
            {mode === "text" ? (
              <div className="flex flex-col gap-3">
                <label className="text-[11px] font-bold text-white/60 uppercase tracking-wider">Prompt</label>
                <textarea
                  rows={6}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26430]/60 transition-colors resize-none font-medium"
                  placeholder="A glossy enamel collectible badge of a snow-capped mountain with the Zo wordmark, 3D miniature game asset reference..."
                />
                <p className="text-[10px] text-white/30 leading-relaxed">Tripo3D generates a textured GLB mesh with PBR materials in 30–90 seconds.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <label className="text-[11px] font-bold text-white/60 uppercase tracking-wider">Reference Image</label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={onDrop}
                  className="border-2 border-dashed border-white/10 rounded-lg p-6 text-center cursor-pointer hover:border-[#F26430]/40 transition-colors"
                >
                  <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={onFileChange} className="hidden" />
                  {imageDataUrl ? (
                    <img src={imageDataUrl} alt="ref" className="mx-auto max-h-48 rounded" />
                  ) : (
                    <>
                      <div className="text-[11px] font-bold text-white/40 uppercase tracking-widest">Click or drop a PNG / JPG</div>
                      <div className="text-[10px] text-white/20 mt-1">Best results: clean isolated subject, transparent or plain background</div>
                    </>
                  )}
                </div>
                <p className="text-[10px] text-white/30 leading-relaxed">Image becomes the visual DNA for the 3D model. PBR + textured GLB output.</p>
              </div>
            )}

            <button
              onClick={onGenerate}
              disabled={state === "progress"}
              className="w-full py-3 bg-[#F26430] text-black text-xs font-black uppercase tracking-[0.2em] rounded-lg hover:bg-[#FFD2B8] transition-all transform hover:scale-[1.01] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_30px_rgba(242,100,48,0.15)]"
            >
              {state === "progress" ? "Generating…" : "Generate 3D"}
            </button>
          </div>

          {/* preview panel */}
          <div className="relative bg-white/[0.02] border border-white/5 rounded-xl overflow-hidden min-h-[500px] flex flex-col">
            {state === "empty" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/30">
                <img src="/zo/zo-coin.png" alt="Zo" className="w-16 h-16 opacity-30" />
                <div className="text-[11px] font-bold uppercase tracking-widest">No model yet</div>
                <div className="text-xs text-center max-w-xs">Pick text or image, hit generate, watch a GLB appear.</div>
              </div>
            )}

            {state === "progress" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                <img src="/zo/zo-coin.png" alt="Zo" className="w-20 h-20 animate-pulse drop-shadow-[0_0_30px_rgba(242,100,48,0.5)]" />
                <div className="text-[11px] font-black text-[#F26430] uppercase tracking-[0.3em]">Generating</div>
                <div className="text-xs text-white/40">
                  {progress.taskId ? `task ${progress.taskId.slice(0, 8)} · ` : ""}{progress.status} · {progress.percent}%
                </div>
              </div>
            )}

            {state === "error" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8">
                <div className="text-red-400 text-sm font-bold">Generation failed</div>
                <div className="text-xs text-white/40 text-center max-w-md font-mono">{errorMsg}</div>
                <button onClick={() => setState("empty")} className="mt-3 px-4 py-2 bg-white/10 text-white text-[10px] font-bold uppercase tracking-widest rounded-lg hover:bg-white/20">Reset</button>
              </div>
            )}

            {state === "result" && modelUrl && (
              <div className="flex-1 relative">
                {/* model-viewer is a Web Component loaded via CDN; React passes attrs as DOM */}
                <model-viewer
                  src={modelUrl}
                  auto-rotate=""
                  camera-controls=""
                  shadow-intensity="1"
                  exposure="1.1"
                  style={{ width: "100%", height: "100%", background: "#0a0a0a" }}
                />
                <a
                  href={modelUrl}
                  download="zo-imaginator-model.glb"
                  className="absolute bottom-4 right-4 px-4 py-2 bg-[#F26430] text-black text-[11px] font-black uppercase tracking-widest rounded-lg hover:bg-[#FFD2B8] transition-all shadow-lg flex items-center gap-2"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
                  </svg>
                  Download GLB
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
