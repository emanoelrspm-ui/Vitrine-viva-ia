const form = document.querySelector('#offer-form');
const status = document.querySelector('#status');
const textOutput = document.querySelector('#text-output');
const copyButton = document.querySelector('#copy-text');
const downloadButton = document.querySelector('#download-image');
const imageOutput = document.querySelector('#image-output');

let generatedTexts = '';
let generatedImageUrl = '';

function getOffer() {
  const data = new FormData(form);
  return Object.fromEntries(data.entries());
}

function showStatus(message, isError = false) {
  status.textContent = message;
  status.className = `status visible${isError ? ' error' : ''}`;
  window.clearTimeout(showStatus.timer);
  showStatus.timer = window.setTimeout(() => {
    status.className = 'status';
  }, 5000);
}

function updatePreview() {
  const offer = getOffer();
  document.querySelector('#preview-brand').textContent = offer.brand;
  document.querySelector('#preview-product').textContent = offer.product;
  document.querySelector('#preview-price').textContent = offer.price;
  document.querySelector('#preview-validity').textContent = offer.validity;
}

form.addEventListener('input', updatePreview);

document.querySelector('#generate-text').addEventListener('click', async () => {
  try {
    showStatus('Gerando textos...');
    const response = await fetch('/api/generate-text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(getOffer())
    });
    const data = await response.json();

    if (!response.ok) throw new Error(data.error || 'Não foi possível gerar os textos.');

    generatedTexts = data.text;
    textOutput.textContent = generatedTexts;
    document.querySelector('#preview-copy').textContent = generatedTexts;
    copyButton.disabled = false;
    showStatus('Textos gerados com sucesso.');
  } catch (error) {
    showStatus(error.message, true);
  }
});

document.querySelector('#generate-image').addEventListener('click', async () => {
  try {
    showStatus('Gerando imagem...');
    const response = await fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(getOffer())
    });
    const data = await response.json();

    if (!response.ok) throw new Error(data.error || 'Não foi possível gerar a imagem.');

    generatedImageUrl = data.imageUrl;
    imageOutput.replaceChildren();

    const image = document.createElement('img');
    image.src = generatedImageUrl;
    image.alt = `Imagem fictícia de ${getOffer().product}`;
    imageOutput.append(image);

    const previewImage = document.querySelector('#preview-image');
    previewImage.src = generatedImageUrl;
    previewImage.hidden = false;

    downloadButton.disabled = false;
    showStatus('Imagem gerada com sucesso.');
  } catch (error) {
    showStatus(error.message, true);
  }
});

copyButton.addEventListener('click', async () => {
  await navigator.clipboard.writeText(generatedTexts);
  showStatus('Textos copiados.');
});

downloadButton.addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = generatedImageUrl;
  link.download = 'vitrine-viva-ia.png';
  link.click();
});

// Este botão demonstra o CTA; ele não abre links externos.
document.querySelector('#demo-cta').addEventListener('click', () => {
  showStatus('CTA demonstrativo: nenhum contato ou link externo será aberto.');
});

updatePreview();
