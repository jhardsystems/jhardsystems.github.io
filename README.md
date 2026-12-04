# JHARD Systems — portfólio

Site interativo da JHARD Systems feito em **React 19 + Vite + TypeScript**, com animações em **Motion** e **GSAP/ScrollTrigger** (licença gratuita, uso comercial permitido) e a marca 3D em **Three.js** (MIT).

- A cena 3D (`src/three/markScene.ts`) só carrega em computadores com rato, WebGL2 e sem "reduzir movimento"; os restantes veem `public/img/jh-3d.webp`. Para testar a alternativa: abra o site com `?sem3d`.
- A secção "do caos ao sistema" (`src/components/Chaos.tsx`) fica presa ao scroll só a partir de 1024 px; no telemóvel mostra antes e depois sem prender o scroll.
O resultado do build (`dist/`) é estático: HTML, CSS, JS e imagens, mais um `enviar.php` para o formulário.
Corre em alojamento partilhado (HostGator) sem Node.js no servidor.

## Trabalhar no computador

```powershell
npm install
npm run dev        # http://localhost:5173
```

- Textos, serviços, projetos, passos e perguntas: `src/data.ts`
- Cores e estilos: `src/styles.css`
- Secções: `src/components/`
- Imagens: `public/img/`

### Acrescentar um projeto

1. Coloque as capturas em `public/img/` (WebP, cerca de 1440 px de largura).
2. Em `src/data.ts`, copie um objeto da lista `projects` e altere nome, estado, problema, funcionalidades,
   tecnologias e capturas (com `w` e `h` reais).
3. Atualize o número em "2 projetos desenvolvidos em 2026" (`src/components/Hero.tsx`) e em "Dois sistemas" (`Projects.tsx`).

## Formulário

O formulário envia para `enviar.php`, que manda um email com a função `mail()` da HostGator.
Antes de publicar, abra `public/enviar.php` e altere:

- `DESTINO`: o email que recebe os pedidos.
- `REMETENTE`: um email **do seu domínio** (crie-o no cPanel > Contas de email), por exemplo `no-reply@seudominio.pt`.
  Sem isto, muitos servidores de email marcam a mensagem como spam.

O botão "Enviar pelo WhatsApp" abre a mesma mensagem no WhatsApp (número em `src/data.ts`).
Em `npm run dev` o PHP não corre: o envio por email só funciona no servidor.

## Publicar na HostGator

1. `npm run build` e depois `npm run zip` (cria `jhard-systems-hostgator.zip`).
2. cPanel > Gestor de Ficheiros > `public_html` > Carregar o ZIP > botão direito > Extrair. Apague o ZIP depois.
3. Confirme que `index.html`, `enviar.php` e `.htaccess` ficam diretamente em `public_html`
   (Definições > Mostrar ficheiros ocultos para ver o `.htaccess`).
4. Ative o SSL (Let's Encrypt / AutoSSL) e depois retire os `#` das linhas "Forçar HTTPS" em `public/.htaccess`.
5. Quando tiver domínio, atualize em `index.html` o `og:image` (endereço absoluto) e ative o `canonical`.
6. Teste o formulário com um pedido real e confirme que o email chega.

## Versão anterior

`_versao-estatica/` guarda a primeira versão (HTML estático com o kit da skill). Não é publicada.
