import { NextResponse } from 'next/server';

// Zo Imaginator — Tripo3D status poll (BYOK).
// Returns current status + model URL when task succeeds.

const TRIPO_BASE = 'https://api.tripo3d.ai/v2/openapi';

export async function GET(request) {
  const url = new URL(request.url);
  const taskId = url.searchParams.get('task_id');
  const key = (url.searchParams.get('key') || '').trim();

  if (!key) return NextResponse.json({ error: 'missing key query param' }, { status: 401 });
  if (!taskId) return NextResponse.json({ error: 'missing task_id' }, { status: 400 });

  try {
    const resp = await fetch(`${TRIPO_BASE}/task/${encodeURIComponent(taskId)}`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    const data = await resp.json();
    if (!resp.ok || data.code !== 0) {
      return NextResponse.json({ error: 'tripo status failed', detail: data }, { status: 502 });
    }
    const t = data.data || {};
    const modelUrl = t.output?.pbr_model || t.output?.model || t.result?.model || null;
    return NextResponse.json({
      status: t.status,           // queued | running | success | failed | cancelled | banned | expired
      progress: t.progress ?? 0,
      model_url: modelUrl,
      task_id: taskId,
    });
  } catch (e) {
    return NextResponse.json({ error: e.message || String(e) }, { status: 500 });
  }
}
