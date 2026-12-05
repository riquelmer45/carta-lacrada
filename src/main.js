import "./style.css";

// ====== Configuração: defina VITE_DISCORD_URL na Vercel (ou em .env.local) ======
const DISCORD_URL = (import.meta.env.VITE_DISCORD_URL || "").trim(); // ex.: "https://discord.gg/abc123"

const $ = (id) => document.getElementById(id);
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
const espera = (ms) => new Promise((r) => setTimeout(r, reduz ? 0 : ms));

// Nome do jogador vindo da URL: ?para=Nome
const nome = (new URLSearchParams(location.search).get("para") || "").trim().slice(0, 40);
if (nome) {
  $("nome-env").textContent = nome;
  $("saudacao").textContent = "A Vossa Mercê, " + nome + ",";
  $("texto-final").textContent = nome + ", o chamado foi aceito. Os demais convocados já se reúnem à luz das velas da Yawning Portal, e sua cadeira junto à lareira está reservada.";
}
const portal = $("portal");
if (DISCORD_URL) { portal.href = DISCORD_URL; portal.target = "_blank"; portal.rel = "noopener"; }
else {
  portal.setAttribute("aria-disabled", "true");
  portal.innerHTML = "O portal ainda está selado<small>o link do Discord chega em breve</small>";
  portal.addEventListener("click", (e) => e.preventDefault());
}

// ====== Selo de cera (borda irregular gerada) ======
function seloSVG(id) {
  let d = "";
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r = 52 + 2.6 * Math.sin(a * 5 + 1) + 1.8 * Math.sin(a * 11) + 1.2 * Math.cos(a * 17);
    d += (i ? "L" : "M") + (60 + r * Math.cos(a)).toFixed(1) + " " + (60 + r * Math.sin(a)).toFixed(1);
  }
  return `<svg viewBox="0 0 120 120"><defs><radialGradient id="${id}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#d0473f"/><stop offset=".55" stop-color="#9b1c1c"/><stop offset="1" stop-color="#5a0b0b"/></radialGradient></defs>
  <path d="${d}Z" fill="url(#${id})"/><circle cx="60" cy="60" r="37" fill="none" stroke="#5e0d0d" stroke-width="3" opacity=".7"/>
  <circle cx="60" cy="60" r="37" fill="none" stroke="#e07060" stroke-width="1" opacity=".35" transform="translate(-1 -1)"/>
  <text x="61" y="77" text-anchor="middle" font-family="Cinzel Decorative,serif" font-weight="700" font-size="50" fill="#e06a5a" opacity=".45">V</text>
  <text x="60" y="76" text-anchor="middle" font-family="Cinzel Decorative,serif" font-weight="700" font-size="50" fill="#5e0d0d">V</text></svg>`;
}
document.querySelectorAll(".selo .metade").forEach((m, i) => (m.innerHTML = seloSVG("gs" + i)));
$("selo-assina").innerHTML = seloSVG("gsa");

// ====== Partículas (poeira, brasas, fumaça, cinzas) ======
const fx = $("fx"), ctx = fx.getContext("2d");
let dpr = 1, parts = [];
function dimensiona() { dpr = Math.min(2, devicePixelRatio || 1); fx.width = innerWidth * dpr; fx.height = innerHeight * dpr; }
dimensiona(); addEventListener("resize", dimensiona);
if (!reduz) for (let i = 0; i < 26; i++) parts.push(poeira(true));
function poeira(qualquerY) {
  return { t: "p", x: Math.random() * innerWidth, y: qualquerY ? Math.random() * innerHeight : innerHeight + 10, vx: (Math.random() - .5) * 6, vy: -4 - Math.random() * 8, s: .6 + Math.random() * 1.4, v: 0, max: 1e9, ph: Math.random() * 6 };
}
function solta(tipo, x, y) {
  if (tipo === "b") parts.push({ t: "b", x, y, vx: (Math.random() - .5) * 50, vy: -50 - Math.random() * 110, s: .8 + Math.random() * 2, v: 0, max: .8 + Math.random() * 1.4, ph: Math.random() * 6 });
  else if (tipo === "f") parts.push({ t: "f", x, y, vx: (Math.random() - .5) * 20, vy: -25 - Math.random() * 35, s: 8 + Math.random() * 14, v: 0, max: 2 + Math.random() * 2, ph: 0 });
  else parts.push({ t: "c", x, y, vx: (Math.random() - .5) * 40, vy: -30 - Math.random() * 30, s: 1.5 + Math.random() * 2.5, v: 0, max: 2.5 + Math.random() * 1.5, ph: Math.random() * 6 });
}
let ultimo = performance.now();
function anima(agora) {
  const dt = Math.min(.05, (agora - ultimo) / 1000); ultimo = agora;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const p of parts) {
    p.v += dt; p.ph += dt * 3;
    if (p.t === "c") p.vy += 45 * dt;
    if (p.t === "f") p.s += 10 * dt;
    p.x += (p.vx + Math.sin(p.ph) * (p.t === "b" ? 18 : 6)) * dt; p.y += p.vy * dt;
    const k = Math.max(0, 1 - p.v / p.max);
    ctx.globalCompositeOperation = p.t === "b" || p.t === "p" ? "lighter" : "source-over";
    if (p.t === "p") ctx.fillStyle = `rgba(255,200,120,${.25 + .15 * Math.sin(p.ph)})`;
    else if (p.t === "b") ctx.fillStyle = `rgba(255,${Math.round(120 + 120 * k)},${Math.round(40 * k)},${k})`;
    else if (p.t === "f") ctx.fillStyle = `rgba(70,60,55,${.07 * k})`;
    else ctx.fillStyle = `rgba(40,32,28,${.85 * k})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill();
    if (p.t === "p" && p.y < -10) Object.assign(p, poeira(false));
  }
  parts = parts.filter((p) => p.v < p.max);
  requestAnimationFrame(anima);
}
requestAnimationFrame(anima);

// ====== Abrir o envelope ======
const envelope = $("envelope"), carta = $("carta");
envelope.addEventListener("click", async () => {
  envelope.disabled = true;
  envelope.classList.add("rompido"); await espera(450);
  envelope.classList.add("aberto"); await espera(380);
  envelope.classList.add("aba-atras"); await espera(400);
  envelope.classList.add("sobe"); await espera(850);
  $("palco").classList.add("sai"); await espera(500);
  $("cena-envelope").hidden = true; $("cena-carta").hidden = false;
  scrollTo(0, 0);
  carta.classList.add("desdobra");
  carta.addEventListener("animationend", () => carta.classList.remove("desdobra"), { once: true });
});

// ====== Ruído para a frente de queima ======
const semente = Math.floor(Math.random() * 1e6);
function hash(x, y) {
  let h = (Math.imul(x + semente, 374761393) + Math.imul(y, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function ruido(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y) { let s = 0, amp = .5, f = 1; for (let o = 0; o < 4; o++) { s += amp * ruido(x * f, y * f); amp /= 2; f *= 2; } return s / .9375; }

// ====== Aceitar: a carta arde ======
const fogo = $("fogo");
$("aceitar").addEventListener("click", async () => {
  $("aceitar").disabled = true;
  if (reduz) { carta.style.opacity = "0"; return fim(); }
  // Afasta a carta para caber inteira na tela enquanto queima
  const H = carta.offsetHeight, vh = innerHeight, s = Math.min(1, (vh * .9) / H);
  const topo = carta.getBoundingClientRect().top + scrollY, alvo = topo - (vh - H * s) / 2;
  carta.style.transformOrigin = "50% 0";
  carta.style.transition = "transform .9s cubic-bezier(.3,.7,.2,1)";
  carta.style.transform = `translateY(${Math.max(0, -alvo)}px) scale(${s})`;
  scrollTo({ top: Math.max(0, alvo), behavior: "smooth" });
  await espera(950);
  queima();
});

function queima() {
  const W = carta.offsetWidth, H = carta.offsetHeight;
  const cw = 220, ch = Math.max(1, Math.round((cw * H) / W)), N = cw * ch;
  const mascara = document.createElement("canvas"); mascara.width = cw; mascara.height = ch;
  const chamas = document.createElement("canvas"); chamas.width = cw; chamas.height = ch; chamas.className = "chamas";
  carta.appendChild(chamas);
  const mctx = mascara.getContext("2d"), cctx = chamas.getContext("2d");
  const mImg = mctx.createImageData(cw, ch), cImg = cctx.createImageData(cw, ch);
  const mk = mImg.data, ov = cImg.data;
  for (let i = 0; i < N; i++) { mk[i * 4] = mk[i * 4 + 1] = mk[i * 4 + 2] = 255; }

  // Campo de queima: distância do ponto de ignição (embaixo) + ruído
  const ix = cw * (.3 + Math.random() * .4), iy = ch * 1.02;
  const maxD = Math.hypot(Math.max(ix, cw - ix), iy);
  const F = new Float32Array(N); let fMin = 9, fMax = -9;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const f = .74 * (Math.hypot(x - ix, y - iy) / maxD) + .34 * fbm((x / cw) * 5, (y / cw) * 5);
    F[y * cw + x] = f; if (f < fMin) fMin = f; if (f > fMax) fMax = f;
  }
  const t0 = fMin - .03, t1 = fMax + .16;
  const dur = Math.min(7500, 4200 + 900 * (H / W));
  const inicio = performance.now();
  let mascaraOcupada = false, cand = [];

  function quadro(agora) {
    const p = Math.min(1, (agora - inicio) / dur);
    const ease = .5 * p + .5 * p * p * (3 - 2 * p);
    const t = t0 + (t1 - t0) * ease, fl = .8 + Math.random() * .2;
    cand.length = 0;
    for (let i = 0; i < N; i++) {
      const d = F[i] - t, o = i * 4;
      mk[o + 3] = d <= -.02 ? 0 : d >= -.004 ? 255 : ((d + .02) / .016) * 255;
      if (d > .14 || d < -.03) { ov[o + 3] = 0; continue; }
      let r = 0, g = 0, b = 0, a = 0;
      if (d > 0) {
        a = (d < .03 ? 1 : 1 - (d - .03) / .11) * .5; r = 105; g = 58; b = 22; // chamuscado
        const c = d < .02 ? 1 : d < .06 ? 1 - (d - .02) / .04 : 0;       // carvão
        if (c > 0) { const ca = c * .93, na = ca + a * (1 - ca); r = (22 * ca + r * a * (1 - ca)) / na; g = (12 * ca + g * a * (1 - ca)) / na; b = (6 * ca + b * a * (1 - ca)) / na; a = na; }
      }
      const gl = 1 - Math.abs(d + .003) / .01;                              // brasa viva
      if (gl > 0) {
        const ga = Math.min(1, gl * 1.3) * fl, na = ga + a * (1 - ga);
        r = (255 * ga + r * a * (1 - ga)) / na; g = ((95 + 130 * gl * gl) * ga + g * a * (1 - ga)) / na; b = ((15 + 120 * gl * gl * gl) * ga + b * a * (1 - ga)) / na; a = na;
        if (gl > .4 && Math.random() < .02) cand.push(i);
      }
      ov[o] = r; ov[o + 1] = g; ov[o + 2] = b; ov[o + 3] = a * 255;
    }
    cctx.putImageData(cImg, 0, 0);
    if (!mascaraOcupada) {
      mctx.putImageData(mImg, 0, 0);
      const img = new Image(); img.src = mascara.toDataURL();
      mascaraOcupada = true;
      img.decode().catch(() => {}).then(() => {
        carta.style.webkitMaskImage = carta.style.maskImage = `url(${img.src})`;
        mascaraOcupada = false;
      });
    }
    // Brasas, fumaça e cinzas saindo da borda que queima
    const rect = carta.getBoundingClientRect();
    for (let k = 0; k < Math.min(cand.length, 7); k++) {
      const i = cand[(Math.random() * cand.length) | 0];
      const x = rect.left + (((i % cw) + .5) / cw) * rect.width, y = rect.top + ((((i / cw) | 0) + .5) / ch) * rect.height;
      solta("b", x, y);
      if (Math.random() < .35) solta("f", x, y);
      if (Math.random() < .15) solta("c", x, y);
    }
    fogo.style.opacity = p < 1 ? String(.55 + .35 * Math.random()) : "0";
    if (p < 1) requestAnimationFrame(quadro);
    else { fogo.style.transition = "opacity 1.2s"; carta.style.visibility = "hidden"; chamas.remove(); setTimeout(fim, 700); }
  }
  requestAnimationFrame(quadro);
}

function fim() {
  setTimeout(() => {
    $("cena-carta").hidden = true; $("cena-final").hidden = false; scrollTo(0, 0);
    fogo.style.transition = ""; fogo.style.opacity = "0";
  }, reduz ? 0 : 200);
}

// ====== Reler ======
$("reler").addEventListener("click", () => {
  $("cena-final").hidden = true; $("cena-envelope").hidden = false;
  envelope.className = "envelope"; envelope.disabled = false; $("palco").classList.remove("sai");
  carta.removeAttribute("style"); $("aceitar").disabled = false;
  scrollTo(0, 0);
});
