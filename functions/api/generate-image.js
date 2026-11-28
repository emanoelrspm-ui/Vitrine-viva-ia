function decodeBase64Image(base64) {
  const cleaned = base64.replace(/\s/g, '').replace(/^data:image\/[^;]+;base64,/, '');
  const padded = cleaned.padEnd(Math.ceil(cleaned.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function getImageBase64(result) {
  if (typeof result === 'string') return result;
  if (typeof result?.image === 'string') return result.image;
  if (typeof result?.data === 'string') return result.data;
  if (typeof result?.data?.[0] === 'string') return result.data[0];
  return '';
}

function getImageMime(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP') return 'image/webp';
  return '';
}

export async function onRequestPost(context) {
  try {
    let body;
    try {
      body = await context.request.json();
    } catch {
      return new Response(JSON.stringify({ error: 'O conteúdo enviado não é um JSON válido.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (!body || typeof body !== 'object') {
      return new Response(JSON.stringify({ error: 'Informe o prompt visual.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const prompt = typeof body.prompt === 'string'
      ? body.prompt.trim().replace(/\s+/g, ' ').slice(0, 2048)
      : '';

    if (!prompt) {
      return new Response(JSON.stringify({ error: 'Informe o prompt visual.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const model = context.env.IMAGE_MODEL;
    if (!model) {
      return new Response(JSON.stringify({ error: 'O modelo de imagem não está configurado.' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const result = await context.env.AI.run(model, {
      prompt,
      steps: 4
    });

    const imageBase64 = getImageBase64(result);
    if (!imageBase64.trim()) {
      return new Response(JSON.stringify({ error: 'O modelo não entregou uma imagem válida. Tente novamente.' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    let imageBytes;
    try {
      imageBytes = decodeBase64Image(imageBase64);
    } catch {
      return new Response(JSON.stringify({ error: 'Não foi possível processar a imagem gerada.' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (imageBytes.byteLength === 0) {
      return new Response(JSON.stringify({ error: 'Não foi possível processar a imagem gerada.' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const mimeType = getImageMime(imageBytes);
    if (!mimeType) {
      return new Response(JSON.stringify({ error: 'A imagem recebida não está em um formato suportado.' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(imageBytes, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Cache-Control': 'no-store'
      }
    });
  } catch (error) {
    console.error('Falha em generate-image:', error);
    const quotaReached = /quota|limit|capacity|unavailable/i.test(error?.message || '');
    const message = quotaReached
      ? 'Não foi possível gerar a imagem agora. A cota pode ter sido atingida ou o serviço pode estar temporariamente indisponível.'
      : 'Não foi possível gerar a imagem agora. Tente novamente.';

    return new Response(JSON.stringify({ error: message }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

