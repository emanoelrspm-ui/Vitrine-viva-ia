export async function onRequestPost(context) {
  try {
    const offer = await context.request.json();
    const brand = String(offer.brand || '').trim().slice(0, 80);
    const product = String(offer.product || '').trim().slice(0, 120);
    const price = String(offer.price || '').trim().slice(0, 40);
    const validity = String(offer.validity || '').trim().slice(0, 180);

    if (!brand || !product || !price || !validity) {
      return Response.json({ error: 'Informe marca, produto, preço e validade.' }, { status: 400 });
    }

    const model = context.env.IMAGE_MODEL;
    if (!model) {
      return Response.json({ error: 'IMAGE_MODEL não configurada. Consulte a documentação oficial do modelo antes de configurar o valor.' }, { status: 500 });
    }

    // O formato de entrada e saída depende do modelo escolhido.
    // Confira a documentação oficial atual antes de ajustar esta chamada.
    const result = await context.env.AI.run(model, {
      prompt: `Publicidade fictícia acolhedora para ${brand}: ${product} por ${price}. ${validity}. Ilustração editorial clara, fundo aconchegante, sem telefones, endereços, QR codes, links ou marcas reais.`
    });

    let imageUrl = '';

    if (typeof result === 'string') {
      imageUrl = result.startsWith('data:') ? result : `data:image/png;base64,${result}`;
    } else if (result.image) {
      imageUrl = typeof result.image === 'string'
        ? (result.image.startsWith('data:') ? result.image : `data:image/png;base64,${result.image}`)
        : '';
    } else if (result.data && typeof result.data === 'string') {
      imageUrl = result.data.startsWith('data:') ? result.data : `data:image/png;base64,${result.data}`;
    }

    if (!imageUrl) {
      return Response.json({ error: 'O modelo não retornou imagem em um formato reconhecido. Confira o formato atual na documentação oficial.' }, { status: 502 });
    }

    return Response.json({ imageUrl });
  } catch (error) {
    return Response.json({ error: `Falha ao gerar imagem: ${error.message}` }, { status: 500 });
  }
}
