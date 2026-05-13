# 🍬 Docinho Fiel — Guia de Instalação e Deploy

## O que você vai ter no final
- Um app PWA instalável no celular (Android e iPhone)
- Link para compartilhar com qualquer cliente
- Hospedagem gratuita e permanente na Vercel

---

## ✅ Passo 1 — Instale o Node.js (só uma vez)

Acesse **https://nodejs.org** e baixe a versão **LTS** (a recomendada).
Instale normalmente. Isso instala também o `npm`.

Para verificar se funcionou, abra o terminal e digite:
```
node -v
npm -v
```
Devem aparecer números de versão.

---

## ✅ Passo 2 — Instale as dependências do projeto

Abra o terminal **dentro da pasta `docinho-fiel`** e rode:

```bash
npm install
```

Aguarde baixar tudo (pode levar 1-2 minutos na primeira vez).

---

## ✅ Passo 3 — Teste no computador (opcional)

Para ver o app funcionando localmente antes de publicar:

```bash
npm run dev
```

Acesse **http://localhost:5173** no navegador.
Para parar, pressione `Ctrl + C`.

---

## ✅ Passo 4 — Crie uma conta na Vercel (gratuito)

1. Acesse **https://vercel.com**
2. Clique em **"Sign Up"**
3. Escolha **"Continue with GitHub"** (crie uma conta no GitHub se não tiver)

---

## ✅ Passo 5 — Instale a CLI da Vercel

No terminal, rode:

```bash
npm install -g vercel
```

---

## ✅ Passo 6 — Faça o deploy!

Dentro da pasta `docinho-fiel`, rode:

```bash
vercel
```

Na primeira vez, ele vai pedir para fazer login — siga as instruções na tela.

Responda as perguntas assim:
- **Set up and deploy?** → Y (enter)
- **Which scope?** → escolha sua conta
- **Link to existing project?** → N
- **Project name** → `docinho-fiel` (ou o nome que quiser)
- **In which directory is your code located?** → `./` (só enter)

Ao final, ele vai gerar um link tipo:
```
✅ https://docinho-fiel.vercel.app
```

**Esse é o link do seu app!** 🎉

---

## ✅ Passo 7 — Instalar no celular como app

### Android (Chrome):
1. Abra o link no Chrome
2. Toque nos 3 pontinhos (⋮) no canto superior direito
3. Toque em **"Adicionar à tela inicial"**
4. Confirme — pronto! O ícone aparece como um app normal

### iPhone (Safari):
1. Abra o link no **Safari** (obrigatório, não funciona no Chrome no iPhone)
2. Toque no botão de **compartilhar** (quadrado com seta para cima)
3. Role e toque em **"Adicionar à Tela de Início"**
4. Confirme

---

## 🔗 Compartilhando com clientes

Basta enviar o link pelo WhatsApp:

> "Oi! Baixe nosso app de fidelidade e comece a colecionar figurinhas! 🍬
> 👉 https://docinho-fiel.vercel.app"

Os clientes abrem no celular, fazem o cadastro com o número de WhatsApp deles, e cada um tem seus próprios dados salvos no dispositivo.

---

## 🔐 Painel do Vendedor

Para acessar o painel, toque no ícone 🏪 no canto superior direito do app.
A senha padrão é **1234**.

Para trocar a senha, abra o arquivo `src/App.jsx` e procure por:
```javascript
if (senha === "1234")
```
Troque `"1234"` pela senha que quiser, e rode `vercel` novamente para atualizar.

---

## ⚙️ Personalizações fáceis

Tudo no arquivo `src/App.jsx`:

| O que mudar | Onde encontrar |
|---|---|
| Senha do vendedor | `if (senha === "1234")` |
| Chave Pix | `docinho@fiel.com.br` |
| Nome dos produtos e preços | array `PRODUTOS` |
| Data e prêmio do álbum | objeto `ALBUM` |
| Figurinhas | array `FIGURINHAS` |

Após qualquer alteração, rode `vercel` novamente — o app atualiza em segundos.

---

## ❓ Dúvidas frequentes

**Os dados de um cliente somem se ele trocar de celular?**
Sim. Os dados ficam no celular. Para uma solução com banco de dados em nuvem, é necessário um backend (projeto maior).

**Posso ter vários vendedores usando o painel ao mesmo tempo?**
Sim, mas as vendas de cada dispositivo ficam salvas separadas. O ideal é usar um único dispositivo para o painel do vendedor.

**O app funciona sem internet?**
Sim! Depois de aberto uma vez, o PWA funciona offline graças ao Service Worker.
