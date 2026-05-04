import { NextResponse } from 'next/server';

// Zo Imaginator — Tripo3D direct adapter (BYOK).
// Submits a text-to-model or image-to-model task and returns task_id.
// The user's Tripo key is sent in the request body and never logged or stored server-side.

const TRIPO_BASE = 'https://api.tripo3d.ai/v2/openapi';
const MODEL_VERSION = 'v2.5-20250123';

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return NextResponse.json({ error: 'invalid JSON body' }, { status: 400 });
  }

  const key = (body.key || '').trim();
  const type = body.type;

  if (!key) return NextResponse.json({ error: 'missing Tripo API key — set it in Settings' }, { status: 401 });
  if (!['text', 'image'].includes(type)) return NextResponse.json({ error: 'type must be "text" or "image"' }, { status: 400 });

  const auth = { Authorization: `Bearer ${key}` };

  try {
    let taskBody;

    if (type === 'text') {
      const prompt = (body.prompt || '').trim();
      if (!prompt) return NextResponse.json({ error: 'prompt required for text-to-model' }, { status: 400 });
      taskBody = {
        type: 'text_to_model',
        prompt,
        model_version: MODEL_VERSION,
        texture: true,
        pbr: true,
        auto_size: true,
      };
    } else {
      const imageB64 = body.image_b64;
      const imageUrl = body.image_url;
      if (!imageB64 && !imageUrl) return NextResponse.json({ error: 'image_b64 or image_url required for image-to-model' }, { status: 400 });

      let buf, mime;
      if (imageB64) {
        const match = imageB64.match(/^data:(image\/[a-z]+);base64,(.*)$/);
        if (!match) return NextResponse.json({ error: 'image_b64 must be a data URL: data:image/png;base64,...' }, { status: 400 });
        mime = match[1];
        buf = Buffer.from(match[2], 'base64');
      } else {
        const r = await fetch(imageUrl);
        if (!r.ok) return NextResponse.json({ error: `failed to fetch image_url: ${r.status}` }, { status: 400 });
        const ct = r.headers.get('content-type') || 'image/png';
        mime = ct.split(';')[0];
        buf = Buffer.from(await r.arrayBuffer());
      }

      const ext = mime === 'image/jpeg' ? 'jpg' : mime === 'image/webp' ? 'webp' : 'png';
      const form = new FormData();
      form.append('file', new Blob([buf], { type: mime }), `upload.${ext}`);
      const uploadResp = await fetch(`${TRIPO_BASE}/upload`, { method: 'POST', headers: auth, body: form });
      const uploadData = await uploadResp.json();
      if (!uploadResp.ok || uploadData.code !== 0) {
        return NextResponse.json({ error: 'tripo upload failed', detail: uploadData }, { status: 502 });
      }
      const fileToken = uploadData.data?.image_token;
      if (!fileToken) return NextResponse.json({ error: 'tripo upload missing image_token', detail: uploadData }, { status: 502 });

      taskBody = {
        type: 'image_to_model',
        file: { type: ext === 'jpg' ? 'jpg' : ext === 'webp' ? 'webp' : 'png', file_token: fileToken },
        model_version: MODEL_VERSION,
        texture: true,
        pbr: true,
        auto_size: true,
      };
    }

    const taskResp = await fetch(`${TRIPO_BASE}/task`, {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify(taskBody),
    });
    const taskData = await taskResp.json();
    if (!taskResp.ok || taskData.code !== 0) {
      return NextResponse.json({ error: 'tripo task creation failed', detail: taskData }, { status: 502 });
    }
    const taskId = taskData.data?.task_id;
    if (!taskId) return NextResponse.json({ error: 'tripo task missing task_id', detail: taskData }, { status: 502 });

    return NextResponse.json({ task_id: taskId, type });
  } catch (e) {
    return NextResponse.json({ error: e.message || String(e) }, { status: 500 });
  }
}
