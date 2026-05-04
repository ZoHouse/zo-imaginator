// Zo Imaginator — 3D Studio (text-to-3D and image-to-3D via Tripo BYOK).
// Vanilla JS to match the existing studio pattern (Image / Video / Lipsync / Cinema).

const MODEL_VIEWER_SRC = 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js';

function ensureModelViewerLoaded() {
  if (document.querySelector(`script[src="${MODEL_VIEWER_SRC}"]`)) return;
  const s = document.createElement('script');
  s.type = 'module';
  s.src = MODEL_VIEWER_SRC;
  document.head.appendChild(s);
}

export function ThreeDStudio() {
  ensureModelViewerLoaded();

  const root = document.createElement('div');
  root.className = 'h-full w-full flex flex-col overflow-y-auto bg-[#050505] text-white';

  let mode = 'text';            // 'text' | 'image'
  let imageDataUrl = '';
  let polling = null;
  let modelUrl = '';

  root.innerHTML = `
    <div class="max-w-5xl mx-auto w-full px-6 py-8 flex flex-col gap-6">
      <!-- header -->
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl bg-[#F26430] flex items-center justify-center shadow-glow">
          <img src="/zo/zo-symbol.svg" alt="Zo" class="w-7 h-7" style="filter: brightness(0) invert(1);" />
        </div>
        <div>
          <h1 class="text-2xl font-black tracking-tight">3D Studio</h1>
          <p class="text-[10px] font-bold text-[#F26430] uppercase tracking-[0.25em] mt-1">Tripo3D · text-to-3D · image-to-3D · BYOK</p>
        </div>
      </div>

      <!-- mode toggle -->
      <div class="inline-flex bg-white/5 p-1 rounded-lg w-fit">
        <button id="zo-3d-mode-text" class="px-5 py-2 text-[11px] font-black uppercase tracking-widest rounded-md transition-all bg-[#F26430] text-black">Text → 3D</button>
        <button id="zo-3d-mode-image" class="px-5 py-2 text-[11px] font-black uppercase tracking-widest rounded-md transition-all text-white/40 hover:text-white">Image → 3D</button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6 min-h-[500px]">
        <!-- input panel -->
        <div class="bg-white/[0.02] border border-white/5 rounded-xl p-5 flex flex-col gap-4">
          <div id="zo-3d-text-form" class="flex flex-col gap-3">
            <label class="text-[11px] font-bold text-white/60 uppercase tracking-wider">Prompt</label>
            <textarea id="zo-3d-prompt" rows="6"
              class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26430]/60 transition-colors resize-none font-medium"
              placeholder="A glossy enamel collectible badge of a snow-capped mountain with the Zo wordmark, 3D miniature game asset reference..."></textarea>
            <p class="text-[10px] text-white/30 leading-relaxed">Tripo3D generates a textured GLB mesh with PBR materials in 30–90 seconds.</p>
          </div>

          <div id="zo-3d-image-form" class="hidden flex-col gap-3">
            <label class="text-[11px] font-bold text-white/60 uppercase tracking-wider">Reference Image</label>
            <div id="zo-3d-drop" class="border-2 border-dashed border-white/10 rounded-lg p-6 text-center cursor-pointer hover:border-[#F26430]/40 transition-colors">
              <input id="zo-3d-file" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" />
              <div id="zo-3d-drop-empty">
                <div class="text-[11px] font-bold text-white/40 uppercase tracking-widest">Click or drop a PNG / JPG</div>
                <div class="text-[10px] text-white/20 mt-1">Best results: clean isolated subject, transparent or plain background</div>
              </div>
              <img id="zo-3d-drop-preview" class="hidden mx-auto max-h-48 rounded" />
            </div>
            <p class="text-[10px] text-white/30 leading-relaxed">Image becomes the visual DNA for the 3D model. PBR + textured GLB output.</p>
          </div>

          <button id="zo-3d-go" class="w-full py-3 bg-[#F26430] text-black text-xs font-black uppercase tracking-[0.2em] rounded-lg hover:bg-[#FFD2B8] transition-all transform hover:scale-[1.01] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_30px_rgba(242,100,48,0.15)]">
            Generate 3D
          </button>
        </div>

        <!-- preview panel -->
        <div class="relative bg-white/[0.02] border border-white/5 rounded-xl overflow-hidden min-h-[500px] flex flex-col">
          <div id="zo-3d-empty" class="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/30">
            <img src="/zo/zo-coin.png" alt="Zo" class="w-16 h-16 opacity-30" />
            <div class="text-[11px] font-bold uppercase tracking-widest">No model yet</div>
            <div class="text-xs text-center max-w-xs">Pick text or image, hit generate, watch a GLB appear.</div>
          </div>
          <div id="zo-3d-progress" class="hidden absolute inset-0 flex flex-col items-center justify-center gap-4">
            <img src="/zo/zo-coin.png" alt="Zo" class="w-20 h-20 animate-pulse drop-shadow-[0_0_30px_rgba(242,100,48,0.5)]" />
            <div class="text-[11px] font-black text-[#F26430] uppercase tracking-[0.3em]">Generating</div>
            <div id="zo-3d-progress-text" class="text-xs text-white/40">queued</div>
          </div>
          <div id="zo-3d-error" class="hidden absolute inset-0 flex flex-col items-center justify-center gap-3 px-8">
            <div class="text-red-400 text-sm font-bold">Generation failed</div>
            <div id="zo-3d-error-msg" class="text-xs text-white/40 text-center max-w-md font-mono"></div>
          </div>
          <div id="zo-3d-result" class="hidden flex-1 relative">
            <model-viewer id="zo-3d-viewer" auto-rotate camera-controls shadow-intensity="1" exposure="1.1"
              style="width:100%;height:100%;background:#0a0a0a;"></model-viewer>
            <a id="zo-3d-download" download="zo-imaginator-model.glb"
              class="absolute bottom-4 right-4 px-4 py-2 bg-[#F26430] text-black text-[11px] font-black uppercase tracking-widest rounded-lg hover:bg-[#FFD2B8] transition-all shadow-lg flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
              Download GLB
            </a>
          </div>
        </div>
      </div>
    </div>
  `;

  const $ = (id) => root.querySelector('#' + id);

  const setMode = (m) => {
    mode = m;
    $('zo-3d-mode-text').className = 'px-5 py-2 text-[11px] font-black uppercase tracking-widest rounded-md transition-all ' + (m === 'text' ? 'bg-[#F26430] text-black' : 'text-white/40 hover:text-white');
    $('zo-3d-mode-image').className = 'px-5 py-2 text-[11px] font-black uppercase tracking-widest rounded-md transition-all ' + (m === 'image' ? 'bg-[#F26430] text-black' : 'text-white/40 hover:text-white');
    $('zo-3d-text-form').classList.toggle('hidden', m !== 'text');
    $('zo-3d-text-form').classList.toggle('flex', m === 'text');
    $('zo-3d-image-form').classList.toggle('hidden', m !== 'image');
    $('zo-3d-image-form').classList.toggle('flex', m === 'image');
  };

  const showState = (state) => {
    $('zo-3d-empty').classList.toggle('hidden', state !== 'empty');
    $('zo-3d-progress').classList.toggle('hidden', state !== 'progress');
    $('zo-3d-progress').classList.toggle('flex', state === 'progress');
    $('zo-3d-error').classList.toggle('hidden', state !== 'error');
    $('zo-3d-error').classList.toggle('flex', state === 'error');
    $('zo-3d-result').classList.toggle('hidden', state !== 'result');
  };

  $('zo-3d-mode-text').onclick = () => setMode('text');
  $('zo-3d-mode-image').onclick = () => setMode('image');

  // image upload handling
  const drop = $('zo-3d-drop');
  const fileInput = $('zo-3d-file');
  drop.onclick = () => fileInput.click();
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('border-[#F26430]'); };
  drop.ondragleave = () => drop.classList.remove('border-[#F26430]');
  drop.ondrop = (e) => {
    e.preventDefault();
    drop.classList.remove('border-[#F26430]');
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  };
  fileInput.onchange = () => {
    const f = fileInput.files?.[0];
    if (f) handleFile(f);
  };
  const handleFile = (f) => {
    const reader = new FileReader();
    reader.onload = () => {
      imageDataUrl = reader.result;
      $('zo-3d-drop-empty').classList.add('hidden');
      const p = $('zo-3d-drop-preview');
      p.src = imageDataUrl;
      p.classList.remove('hidden');
    };
    reader.readAsDataURL(f);
  };

  // generate handler
  $('zo-3d-go').onclick = async () => {
    const key = (localStorage.getItem('zo_tripo_key') || '').trim();
    if (!key) {
      alert('Add your Tripo3D API key in Settings first.\n\nGet one at https://platform.tripo3d.ai/api-keys');
      return;
    }
    const body = { key, type: mode };
    if (mode === 'text') {
      body.prompt = $('zo-3d-prompt').value.trim();
      if (!body.prompt) { alert('Enter a prompt first.'); return; }
    } else {
      if (!imageDataUrl) { alert('Drop or pick an image first.'); return; }
      body.image_b64 = imageDataUrl;
    }
    showState('progress');
    $('zo-3d-progress-text').textContent = 'submitting…';
    $('zo-3d-go').disabled = true;
    try {
      const resp = await fetch('/api/zo/tripo/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || `submit failed (${resp.status})`);
      const taskId = data.task_id;
      $('zo-3d-progress-text').textContent = `task ${taskId.slice(0, 8)} · queued`;

      if (polling) clearInterval(polling);
      polling = setInterval(async () => {
        try {
          const sResp = await fetch(`/api/zo/tripo/status?task_id=${encodeURIComponent(taskId)}&key=${encodeURIComponent(key)}`);
          const sData = await sResp.json();
          if (!sResp.ok) throw new Error(sData.error || `status failed (${sResp.status})`);
          $('zo-3d-progress-text').textContent = `${sData.status} · ${sData.progress ?? 0}%`;
          if (sData.status === 'success' && sData.model_url) {
            clearInterval(polling); polling = null;
            modelUrl = sData.model_url;
            $('zo-3d-viewer').src = modelUrl;
            $('zo-3d-download').href = modelUrl;
            showState('result');
            $('zo-3d-go').disabled = false;
          } else if (['failed', 'cancelled', 'banned', 'expired'].includes(sData.status)) {
            clearInterval(polling); polling = null;
            throw new Error(`task ${sData.status}`);
          }
        } catch (e) {
          clearInterval(polling); polling = null;
          showState('error');
          $('zo-3d-error-msg').textContent = e.message || String(e);
          $('zo-3d-go').disabled = false;
        }
      }, 4000);
    } catch (e) {
      showState('error');
      $('zo-3d-error-msg').textContent = e.message || String(e);
      $('zo-3d-go').disabled = false;
    }
  };

  setMode('text');
  showState('empty');
  return root;
}
