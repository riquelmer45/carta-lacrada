# Uma carta lacrada

Convite interativo da campanha (Vite, sem framework). A carta abre, é lida e arde ao aceitar o chamado.

## Rodar local

```bash
npm install
npm run dev
```

Personalize o nome do jogador pela URL: `https://seu-site.vercel.app/?para=Thorin`

## Link do Discord

Defina a variável `VITE_DISCORD_URL` (copie `.env.example` para `.env.local` no dev).
Sem ela, usa o convite padrão https://discord.gg/DcMzs2McVq.

## Deploy na Vercel

**Pelo painel:** suba esta pasta para um repositório no GitHub, importe em vercel.com/new
(o preset Vite é detectado), adicione `VITE_DISCORD_URL` em Settings > Environment Variables e faça o deploy.

**Pela CLI:**

```bash
npm i -g vercel
vercel            # primeira vez: vincula o projeto
vercel env add VITE_DISCORD_URL production
vercel --prod
```

Obs.: variáveis `VITE_*` entram no build; depois de mudar o link, refaça o deploy.
