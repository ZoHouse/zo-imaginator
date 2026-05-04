import { LocalModelManager } from './LocalModelManager.js';
import { isLocalAIAvailable } from '../lib/localInferenceClient.js';

export function SettingsModal(onClose) {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.8);display:flex;align-items:center;justify-content:center;z-index:100;';

    const modal = document.createElement('div');
    modal.style.cssText = 'background:var(--bg-card,#111);border-radius:1rem;border:1px solid rgba(255,255,255,0.08);width:min(90vw,36rem);max-height:85vh;display:flex;flex-direction:column;overflow:hidden;';

    // ── Header ────────────────────────────────────────────────────────────────
    const header = document.createElement('div');
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:1.25rem 1.5rem;border-bottom:1px solid rgba(255,255,255,0.06);flex-shrink:0;';
    header.innerHTML = `
        <div style="display:flex;align-items:center;gap:0.75rem;">
            <div style="width:32px;height:32px;background:#F26430;border-radius:0.5rem;display:flex;align-items:center;justify-content:center;box-shadow:0 0 20px rgba(242,100,48,0.4);">
                <img src="/zo/zo-symbol.svg" alt="Zo" style="width:20px;height:20px;filter:brightness(0) invert(1);" />
            </div>
            <div style="display:flex;flex-direction:column;line-height:1;">
                <h2 style="font-size:0.95rem;font-weight:800;color:#fff;margin:0;">Settings</h2>
                <span style="font-size:0.6rem;font-weight:700;color:#F26430;text-transform:uppercase;letter-spacing:0.2em;margin-top:2px;">Zo Imaginator</span>
            </div>
        </div>
        <button id="settings-close-btn" style="color:rgba(255,255,255,0.4);background:none;border:none;cursor:pointer;padding:4px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
    `;
    modal.appendChild(header);

    // ── Tabs ──────────────────────────────────────────────────────────────────
    const TABS = [
        { id: 'api', label: 'API Key' },
        ...(isLocalAIAvailable() ? [{ id: 'local', label: 'Local Models' }] : []),
    ];

    let activeTab = 'api';

    const tabBar = document.createElement('div');
    tabBar.style.cssText = 'display:flex;gap:0.25rem;padding:0.75rem 1.5rem 0;border-bottom:1px solid rgba(255,255,255,0.06);flex-shrink:0;';

    const tabBtns = {};
    TABS.forEach(({ id, label }) => {
        const btn = document.createElement('button');
        btn.textContent = label;
        btn.style.cssText = 'padding:0.4rem 0.75rem;border-radius:0.5rem 0.5rem 0 0;font-size:0.75rem;font-weight:700;border:none;cursor:pointer;transition:all 0.15s;';
        btn.onclick = () => switchTab(id);
        tabBtns[id] = btn;
        tabBar.appendChild(btn);
    });
    modal.appendChild(tabBar);

    // ── Body ──────────────────────────────────────────────────────────────────
    const body = document.createElement('div');
    body.style.cssText = 'flex:1;overflow-y:auto;padding:1.5rem;';
    modal.appendChild(body);

    // ── Tab: API Key (BYOK across vendors) ────────────────────────────────────
    const VENDORS = [
        { storage: 'muapi_key',     label: 'Muapi.ai',   subtitle: '200+ cloud models — REQUIRED for Image / Video / Lipsync / Cinema / Workflow studios', getUrl: 'https://muapi.ai/access-keys', placeholder: 'mk-...' },
        { storage: 'zo_tripo_key',  label: 'Tripo3D',    subtitle: 'Direct text-to-3D and image-to-3D — required for the 3D Studio',                       getUrl: 'https://platform.tripo3d.ai/api-keys',  placeholder: 'tsk_...' },
        { storage: 'zo_fal_key',    label: 'fal.ai',     subtitle: 'Direct fal.ai for Seedance, Wan, LTX — optional, falls back to Muapi if missing',      getUrl: 'https://fal.ai/dashboard/keys',         placeholder: '<id>:<secret>' },
        { storage: 'zo_openai_key', label: 'OpenAI',     subtitle: 'Direct OpenAI for GPT Image — optional, falls back to Muapi if missing',               getUrl: 'https://platform.openai.com/api-keys',  placeholder: 'sk-proj-...' },
    ];
    const apiPanel = document.createElement('div');
    apiPanel.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:1.25rem;">
            <p style="font-size:0.75rem;color:rgba(255,255,255,0.4);margin:0;line-height:1.5;">
                Bring your own keys. Each is stored only in your browser localStorage and sent directly to the corresponding vendor — never to a Zo server.
            </p>
            ${VENDORS.map((v, i) => `
                <div>
                    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:0.4rem;">
                        <label style="font-size:0.8rem;color:#fff;font-weight:700;">${v.label}${i === 0 ? ' <span style="color:#F26430;font-size:0.65rem;text-transform:uppercase;letter-spacing:0.15em;margin-left:0.4rem;">required</span>' : ' <span style="color:rgba(255,255,255,0.3);font-size:0.65rem;text-transform:uppercase;letter-spacing:0.15em;margin-left:0.4rem;">optional</span>'}</label>
                        <a href="${v.getUrl}" target="_blank" rel="noreferrer" style="font-size:0.65rem;color:#F26430;text-decoration:none;font-weight:600;">Get a key →</a>
                    </div>
                    <p style="font-size:0.7rem;color:rgba(255,255,255,0.35);margin:0 0 0.4rem 0;line-height:1.45;">${v.subtitle}</p>
                    <input id="settings-${v.storage}" type="password" data-storage="${v.storage}"
                        style="width:100%;box-sizing:border-box;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:0.6rem;padding:0.55rem 0.85rem;color:#fff;font-size:0.85rem;outline:none;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;"
                        placeholder="${v.placeholder}"
                        value="${localStorage.getItem(v.storage) || ''}">
                </div>
            `).join('')}
            <div style="display:flex;justify-content:flex-end;gap:0.5rem;padding-top:0.5rem;border-top:1px solid rgba(255,255,255,0.05);">
                <button id="settings-cancel-btn" style="padding:0.5rem 1rem;border-radius:0.5rem;background:none;border:1px solid rgba(255,255,255,0.1);color:rgba(255,255,255,0.6);font-size:0.75rem;font-weight:700;cursor:pointer;">Cancel</button>
                <button id="settings-save-btn" style="padding:0.5rem 1.25rem;border-radius:0.5rem;background:#F26430;color:#000;font-size:0.75rem;font-weight:700;cursor:pointer;border:none;">Save All Keys</button>
            </div>
        </div>
    `;

    // ── Tab: Local Models ─────────────────────────────────────────────────────
    const localPanel = LocalModelManager();

    // ── Tab switching ─────────────────────────────────────────────────────────
    const switchTab = (id) => {
        activeTab = id;
        body.innerHTML = '';

        TABS.forEach(({ id: tid }) => {
            const btn = tabBtns[tid];
            if (tid === id) {
                btn.style.background = 'rgba(255,255,255,0.08)';
                btn.style.color = '#fff';
            } else {
                btn.style.background = 'transparent';
                btn.style.color = 'rgba(255,255,255,0.4)';
            }
        });

        if (id === 'api') body.appendChild(apiPanel);
        if (id === 'local') body.appendChild(localPanel);
    };

    switchTab('api');

    // ── API key save/cancel handlers ──────────────────────────────────────────
    const close = () => {
        if (document.body.contains(overlay)) document.body.removeChild(overlay);
        if (onClose) onClose();
    };

    apiPanel.querySelector('#settings-cancel-btn').onclick = close;
    apiPanel.querySelector('#settings-save-btn').onclick = () => {
        const inputs = apiPanel.querySelectorAll('input[data-storage]');
        let muapiSet = false;
        inputs.forEach((input) => {
            const storage = input.dataset.storage;
            const val = input.value.trim();
            if (val) {
                localStorage.setItem(storage, val);
                if (storage === 'muapi_key') muapiSet = true;
            } else {
                localStorage.removeItem(storage);
            }
        });
        if (!muapiSet && !localStorage.getItem('muapi_key')) {
            alert('Muapi key is required to use the cloud studios. Add it now or you can only use direct-vendor studios (3D Studio).');
            return;
        }
        close();
    };

    header.querySelector('#settings-close-btn').onclick = close;
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

    overlay.appendChild(modal);
    return overlay;
}
