export async function onRequestPost(context) {
  try {
    const offer = await context.request.json();
    const brand = String(offer.brand || '').trim().slice(0, 80);
    const product = String(offer.product || '').trim().slice(0, 120);
    const price = String(offer.price || '').trim().slice(0, 40);
    const validity = String(offer.validity || '').trim().slice(0, 180);
    const notes = String(offer.notes || '').trim().slice(0, 300);

    if (!brand || !product || !price || !validity) {
      return Response.json({ error: 'Informe marca, produto, preço e validade.' }, { status: 400 });
    }

    const model = context.env.TEXT_MODEL;
    if (!model) {
      return Response.json({ error: 'TEXT_MODEL não configurada. Consulte a documentação oficial do modelo antes de configurar o valor.' }, { status: 500 });
    }

    // Consulte a documentação oficial do modelo escolhido; a entrada pode variar.
    const result = await context.env.AI.run(model, {
      messages: [{
        role: 'user',
        content: `Crie textos curtos em português para uma campanha fictícia didática. Marca: ${brand}. Produto: ${product}. Preço: ${price}. Validade: ${validity}. Observações: ${notes}. Não invente telefone, endereço, links ou redes sociais. Inclua uma sugestão de título, texto principal e chamada para ação demonstrativa.`
      }]
    });

    const text = typeof result === 'string'
      ? result
      : result.response || result.text || '';

    if (!text) {
      return Response.json({ error: 'O modelo não retornou texto em um formato reconhecido. Confira o formato atual na documentação oficial.' }, { status: 502 });
    }

    return Response.json({ text });
  } catch (error) {
    return Response.json({ error: `Falha ao gerar texto: ${error.message}` }, { status: 500 });
  }
}
