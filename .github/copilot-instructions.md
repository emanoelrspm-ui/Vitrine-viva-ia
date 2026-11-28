# Instruções para GitHub Copilot

## Produto

Vitrine Viva IA é uma aplicação didática de marketing digital para iniciantes. O caso fictício é o Café Ipê, que vende fatias de bolo de fubá por R$ 12 até domingo enquanto houver disponibilidade.

A aplicação gera textos de campanha, uma imagem e uma prévia de landing page. Os alunos podem copiar textos e baixar a imagem. O conteúdo deve permanecer claramente identificado como fictício.

## Arquitetura

- Frontend simples em HTML, CSS e JavaScript dentro de `public/`.
- Sem framework e sem processo de build.
- Cloudflare Pages Functions dentro de `functions/`, na raiz do projeto e fora de `public/`.
- `POST /api/generate-text` chama a Workers AI por `context.env.AI`.
- `POST /api/generate-image` chama a Workers AI por `context.env.AI`.
- Os modelos são definidos pelas variáveis `TEXT_MODEL` e `IMAGE_MODEL`.
- Não inventar IDs de modelo nem formatos de entrada e saída. Quando necessário, consultar a documentação oficial atual antes de alterar os handlers.

## Segurança e limites

- Nunca colocar chaves, tokens ou credenciais no frontend ou em arquivos versionados.
- Não criar API keys no navegador.
- Validar e limitar os dados recebidos pelos endpoints.
- O CTA deve ser apenas demonstrativo: “Ver detalhes da oferta fictícia”.
- Não abrir WhatsApp, telefone, endereço, e-mail ou redes sociais.
- Não salvar dados pessoalmente identificáveis.

## Fora do escopo

- D1.
- R2.
- Login e cadastro.
- Pagamento.
- Integrações com Instagram ou outras redes sociais.
- Publicação automática.
- Agendamento de posts.
- APIs de WhatsApp, telefone, e-mail ou mapas.

## Estilo de código

- Mantener JavaScript simples e legível para alunos iniciantes.
- Preferir comentários curtos que expliquem a intenção.
- Preservar português claro na interface e nas mensagens de validação.
