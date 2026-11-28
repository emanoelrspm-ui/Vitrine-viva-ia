const form = document.querySelector('#offer-form');
const status = document.querySelector('#status');
const textButton = document.querySelector('#generate-text');
const imageButton = document.querySelector('#generate-image');
const downloadButton = document.querySelector('#download-image');
const imageOutput = document.querySelector('#image-output');

let visualPrompt = '';
let imageObjectUrl = '';

const exampleBriefing = {
  businessName: 'Café Ipê',
  product: 'Bolo de laranja',
  description: 'Feito no local e vendido em fatias',
  price: 'R$ 12 por fatia',
  validity: 'Válido até domingo, enquanto houver disponibilidade',
  audience: 'Pessoas que moram ou trabalham nas proximidades',
  tone: 'Acolhedor e simples',
  restrictions: 'Não afirmar que é sem glúten ou sem lactose'
};

function showStatus(message, type = '') {
  status.textContent = message;
  status.className = `status visible${type ? ` ${type}` : ''}`;
  window.clearTimeout(showStatus.timer);

  if (type !== 'loading') {
    showStatus.timer = window.setTimeout(() => {
      status.className = 'status';
    }, 5000);
  }
}

function setButtonLoading(button, loading, loadingText, normalText) {
  button.disabled = loading;
  button.textContent = loading ? loadingText : normalText;
}

function getBriefing() {
  const data = new FormData(form);
  return Object.fromEntries(data.entries());
}

function updatePreview() {
  const briefing = getBriefing();
  document.querySelector('#preview-brand').textContent = briefing.businessName || 'Café Ipê';
  document.querySelector('#preview-product').textContent = briefing.product || 'Produto fictício';
  document.querySelector('#preview-description').textContent = briefing.description || 'Descrição da oferta';
  document.querySelector('#preview-price').textContent = briefing.price || 'Preço a conferir';
  document.querySelector('#preview-validity').textContent = briefing.validity || 'Validade a conferir';
}

function validateRequiredBriefing(briefing) {
  const requiredFields = [
    ['businessName', 'nome do negócio'],
    ['product', 'produto'],
    ['description', 'descrição'],
    ['price', 'preço'],
    ['validity', 'validade']
  ];

  for (const [field, label] of requiredFields) {
    if (!briefing[field] || !briefing[field].trim()) {
      return `Informe o ${label}.`;
    }
  }

  return '';
}

async function readError(response) {
  try {
    const data = await response.json();
    return data.error || 'Não foi possível concluir esta ação.';
  } catch {
    return 'Não foi possível concluir esta ação.';
  }
}

function setResult(fieldId, value) {
  const element = document.querySelector(`#${fieldId}`);
  element.textContent = value;
  element.classList.remove('empty-result');

  const copyButton = document.querySelector(`[data-copy="${fieldId}"]`);
  if (copyButton) copyButton.disabled = !value;
}

function clearGeneratedCampaign() {
  const placeholders = {
    'concept-output': 'A ideia principal aparecerá aqui.',
    'headline-output': 'A chamada principal aparecerá aqui.',
    'caption-output': 'A legenda aparecerá aqui.',
    'story-output': 'O texto curto aparecerá aqui.',
    'landing-output': 'O resumo para a prévia aparecerá aqui.'
  };

  for (const [fieldId, placeholder] of Object.entries(placeholders)) {
    const element = document.querySelector(`#${fieldId}`);
    element.textContent = placeholder;
    element.classList.add('empty-result');

    const copyButton = document.querySelector(`[data-copy="${fieldId}"]`);
    if (copyButton) copyButton.disabled = true;
  }

  document.querySelector('#preview-offer-text').textContent = 'O texto da campanha aparecerá aqui.';
  visualPrompt = '';
  imageButton.disabled = true;

  if (imageObjectUrl) {
    URL.revokeObjectURL(imageObjectUrl);
    imageObjectUrl = '';
  }

  imageOutput.replaceChildren();
  const imagePlaceholder = document.createElement('p');
  imagePlaceholder.textContent = 'A imagem aparecerá aqui depois de gerada.';
  imageOutput.append(imagePlaceholder);

  document.querySelector('#preview-image').hidden = true;
  document.querySelector('#preview-image').removeAttribute('src');
  downloadButton.disabled = true;
}

form.addEventListener('input', updatePreview);

document.querySelector('#use-example').addEventListener('click', () => {
  for (const [field, value] of Object.entries(exampleBriefing)) {
    const input = form.elements[field];
    if (input) input.value = value;
  }

  clearGeneratedCampaign();
  updatePreview();
  showStatus('Exemplo fictício Café Ipê preenchido.');
});

textButton.addEventListener('click', async () => {
  const briefing = getBriefing();
  const validationError = validateRequiredBriefing(briefing);

  if (validationError) {
    showStatus(validationError, 'error');
    return;
  }

  setButtonLoading(textButton, true, 'Gerando textos...', 'Gerar textos');
  imageButton.disabled = true;
  showStatus('Gerando sugestões da campanha...', 'loading');

  try {
    const response = await fetch('/api/generate-text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(briefing)
    });

    if (!response.ok) {
      throw new Error(await readError(response));
    }

    const campaign = await response.json();
    const fields = ['concept', 'headline', 'caption', 'story', 'landingText', 'visualPrompt'];

    for (const field of fields) {
      if (typeof campaign[field] !== 'string' || !campaign[field].trim()) {
        throw new Error('A IA não entregou todos os textos esperados. Revise o briefing e tente novamente.');
      }
    }

    setResult('concept-output', campaign.concept);
    setResult('headline-output', campaign.headline);
    setResult('caption-output', campaign.caption);
    setResult('story-output', campaign.story);
    setResult('landing-output', campaign.landingText);

    document.querySelector('#preview-offer-text').textContent = campaign.landingText;
    visualPrompt = campaign.visualPrompt;
    imageButton.disabled = false;

    showStatus('Textos gerados. Confira cada sugestão antes de usar.');
  } catch (error) {
    clearGeneratedCampaign();
    showStatus(error.message || 'Não foi possível gerar os textos agora.', 'error');
  } finally {
    setButtonLoading(textButton, false, 'Gerando textos...', 'Gerar textos');
  }
});

imageButton.addEventListener('click', async () => {
  if (!visualPrompt) {
    showStatus('Gere os textos primeiro para criar a descrição da imagem.', 'error');
    return;
  }

  setButtonLoading(imageButton, true, 'Gerando imagem...', 'Gerar imagem');
  downloadButton.disabled = true;
  showStatus('Gerando a imagem da campanha...', 'loading');

  try {
    const response = await fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: visualPrompt })
    });

    if (!response.ok) {
      throw new Error(await readError(response));
    }

    const contentType = response.headers.get('Content-Type') || '';
    if (!/^image\/(jpeg|png|webp)/.test(contentType)) {
      throw new Error('A resposta da imagem não está em um formato suportado. Tente novamente.');
    }

    const imageBlob = await response.blob();

    if (imageObjectUrl) {
      URL.revokeObjectURL(imageObjectUrl);
    }

    imageObjectUrl = URL.createObjectURL(imageBlob);
    imageOutput.replaceChildren();

    const image = document.createElement('img');
    image.src = imageObjectUrl;
    image.alt = `Imagem fictícia de ${getBriefing().product || 'produto'}`;
    imageOutput.append(image);

    const previewImage = document.querySelector('#preview-image');
    previewImage.src = imageObjectUrl;
    previewImage.hidden = false;

    downloadButton.disabled = false;
    showStatus('Imagem gerada. Confira se ela representa corretamente a oferta.');
  } catch (error) {
    showStatus(error.message || 'Não foi possível gerar a imagem agora.', 'error');
  } finally {
    setButtonLoading(imageButton, false, 'Gerando imagem...', 'Gerar imagem');
  }
});

document.querySelectorAll('.copy-button').forEach((button) => {
  button.addEventListener('click', async () => {
    const element = document.querySelector(`#${button.dataset.copy}`);
    const text = element ? element.textContent : '';

    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      showStatus('Texto copiado para a área de transferência.');
    } catch {
      showStatus('Não foi possível copiar automaticamente. Selecione o texto e use copiar.', 'error');
    }
  });
});

downloadButton.addEventListener('click', () => {
  if (!imageObjectUrl) return;

  const link = document.createElement('a');
  link.href = imageObjectUrl;
  link.download = 'vitrine-viva-ia-cafe-ipe.jpg';
  document.body.append(link);
  link.click();
  link.remove();
});

document.querySelector('#demo-cta').addEventListener('click', () => {
  showStatus('Este é apenas um CTA demonstrativo. Nenhum link será aberto.');
});

window.addEventListener('beforeunload', () => {
  if (imageObjectUrl) URL.revokeObjectURL(imageObjectUrl);
});

clearGeneratedCampaign();
updatePreview();
