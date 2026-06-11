# Amazon Mix — Conveniência Gourmet

Aplicativo web de conveniência com delivery. Inclui **loja do cliente**, **painel administrativo** (vendas, separação de pedidos, cadastro de produtos, ajustes) e **app do entregador**. Todas as telas compartilham os mesmos dados em tempo real dentro do navegador.

---

## 🚀 Como rodar

Não precisa instalar nada. É um site estático (HTML/CSS/JS).

**Opção 1 — abrir direto:** abra o arquivo `index.html` no navegador.

**Opção 2 — servidor local (recomendado):** dentro da pasta do projeto, rode um servidor simples:

```bash
# Com Python instalado:
python3 -m http.server 8000
# depois abra http://localhost:8000
```

> Algumas funções (carregar os scripts) funcionam melhor via servidor do que abrindo o arquivo direto.

---

## 🌐 Como publicar (Hostinger / GitHub Pages)

É um site **estático** — basta enviar todos os arquivos.

**Hostinger:** envie o conteúdo da pasta para `public_html/` pelo Gerenciador de Arquivos ou FTP. O `index.html` será a página inicial.

**GitHub Pages:** suba a pasta para um repositório, vá em *Settings → Pages*, escolha a branch `main` e a pasta raiz (`/root`). O site sai em `https://SEU-USUARIO.github.io/REPOSITORIO/`.

---

## 📁 Estrutura

```
index.html          → Página inicial (hub) com acesso às 3 áreas
loja.html           → Loja do cliente (catálogo, carrinho, checkout)
painel.html         → Painel admin (visão geral, pedidos, produtos, ajustes)
entregador.html     → App do entregador (mobile)
theme.css           → Cores, fontes e estilos compartilhados

shared/
  store.js          → Camada de dados (produtos, pedidos, ajustes) via localStorage

loja/               → Componentes da loja (catálogo, carrinho, checkout, extras)
painel/             → Componentes do painel (dashboard, pedidos, produtos, ajustes)
entregador/         → Componente do app do entregador
assets/             → Logo e recortes (medalhão, círculo, wordmark)
```

---

## ⚙️ Tecnologia

- **HTML + React (via CDN)** com Babel no navegador — sem build/compilação.
- **CSS puro** com variáveis de tema.
- **localStorage** para persistir produtos, pedidos e ajustes.

---

## ⚠️ Importante sobre os dados (leia!)

Atualmente os dados (produtos e pedidos) ficam salvos **no navegador de cada aparelho** (localStorage). Isso é ideal para **demonstração e testes**, mas significa que:

- Um pedido feito no celular do cliente **NÃO** aparece automaticamente no computador da loja nem no app do entregador de outra pessoa.
- Cada dispositivo/navegador tem sua própria cópia dos dados.

➡️ Para virar um **sistema real multiusuário** (cliente pede → loja vê no balcão → entregador recebe, tudo em aparelhos diferentes), o próximo passo é adicionar um **back-end com banco de dados** (ex: Node + banco na Hostinger). Essa é a evolução natural do projeto.

### Botão "Restaurar demo"
No painel (menu lateral) há a opção **↺ Restaurar demo**, que recria os produtos e pedidos de exemplo. Útil se quiser zerar os testes.

---

## 🎨 Marca

- **Nome:** Amazon Mix
- **Assinatura:** Conveniência Gourmet
- **Logo:** `assets/logo-amazonmix.jpg` (original) · `assets/logo-mark.png` (medalhão, usado no cabeçalho) · `assets/logo-circle.png` (círculo limpo para telas grandes) · `assets/logo-wordmark.png` (lettering)

---

Feito com carinho para a Amazon Mix. 🌿
