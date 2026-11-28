# Vitrine Viva IA

Aplicação didática de marketing digital criada em HTML, CSS e JavaScript. Nesta primeira versão, o aluno cria uma campanha fictícia para o Café Ipê e pode gerar textos, uma imagem e uma prévia de landing page.

## Estrutura

```text
public/
  index.html
  styles.css
  app.js
functions/
  api/
    generate-text.js
    generate-image.js
.github/
  copilot-instructions.md
package.json
.dev.vars.example
```

## Pré-requisitos

- Node.js
- Conta Cloudflare com Workers AI disponível
- Wrangler instalado pelo projeto

## Configuração local

1. Instale as dependências:

```powershell
npm install
```

2. Copie `.dev.vars.example` para `.dev.vars`.

3. Substitua os valores explicativos pelos IDs oficiais dos modelos escolhidos:

```text
TEXT_MODEL=ID_DO_MODELO_A_CONFIRMAR
IMAGE_MODEL=ID_DO_MODELO_A_CONFIRMAR
```

4. Execute:

```powershell
npm run dev
```

Não use IDs, formatos ou parâmetros até conferir a documentação oficial atual dos modelos escolhidos.

## Endpoints

- `POST /api/generate-text`
- `POST /api/generate-image`

Ambos chamam Workers AI pelo binding `AI` fornecido pelo ambiente Cloudflare Pages.

## Limites desta versão

- Não publica nem agenda conteúdo em redes sociais.
- Não abre WhatsApp, telefone, endereço, e-mail ou redes sociais.
- Não inclui banco de dados, armazenamento, login, pagamento ou integrações externas.
- O CTA “Ver detalhes da oferta fictícia” é demonstrativo.

## Cloudflare Pages

Na criação do projeto:

- Diretório de saída: `public`.
- Comando de build: vazio.
- Binding: `AI`.
- Variáveis: `TEXT_MODEL` e `IMAGE_MODEL`.
