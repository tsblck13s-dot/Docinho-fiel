import { useState, useEffect, useRef } from "react";

/* ═══════════════════════════════════════════════════════
   TEMA
═══════════════════════════════════════════════════════ */
const T = {
  bg:"#0e0a1a", card:"#16112a", card2:"#1e1838",
  border:"rgba(255,255,255,0.08)",
  a1:"#ff6b35", a2:"#ffd700", a3:"#ff3d6e", a4:"#00d4aa", a5:"#a78bfa",
  text:"#f5f0ff", muted:"#6b6080",
  font:"'Nunito',sans-serif", display:"'Lilita One',cursive",
};

/* ═══════════════════════════════════════════════════════
   DADOS
═══════════════════════════════════════════════════════ */
const FIGURINHAS = [
  {id:1,  nome:"Brigadeiro Clássico", emoji:"🍫", raridade:"comum",    cor:"#92400e", desc:"O queridinho de todos!"},
  {id:2,  nome:"Beijinho de Coco",    emoji:"🤍", raridade:"comum",    cor:"#0d9488", desc:"Suave e irresistível"},
  {id:3,  nome:"Cajuzinho",           emoji:"🥜", raridade:"comum",    cor:"#d97706", desc:"Sabor de infância"},
  {id:4,  nome:"Olho de Sogra",       emoji:"🌺", raridade:"raro",     cor:"#be185d", desc:"Exótico e marcante"},
  {id:5,  nome:"Cocada Baiana",       emoji:"🥥", raridade:"raro",     cor:"#0f766e", desc:"Direto da Bahia!"},
  {id:6,  nome:"Paçoca Real",         emoji:"✨", raridade:"raro",     cor:"#b45309", desc:"Crocante perfeita"},
  {id:7,  nome:"Trufa de Maracujá",   emoji:"💛", raridade:"épico",    cor:"#ca8a04", desc:"Uma explosão tropical"},
  {id:8,  nome:"Docinho Arco-Íris",   emoji:"🌈", raridade:"épico",    cor:"#7c3aed", desc:"7 sabores em 1!"},
  {id:9,  nome:"Bala de Mel",         emoji:"🍯", raridade:"épico",    cor:"#a16207", desc:"Mel puro da roça"},
  {id:10, nome:"Cristal de Açúcar",   emoji:"💎", raridade:"lendário", cor:"#6366f1", desc:"Só 1 em 20 saem!"},
  {id:11, nome:"Doce do Rei",         emoji:"👑", raridade:"lendário", cor:"#dc2626", desc:"Receita secreta!"},
  {id:12, nome:"Figurinha Dourada",   emoji:"⭐", raridade:"lendário", cor:"#fbbf24", desc:"A mais rara de todas!"},
];

const RARIDADE = {
  comum:    {cor:"#6b7280", label:"Comum",    prob:60, brilho:"#9ca3af"},
  raro:     {cor:"#2563eb", label:"Raro",     prob:25, brilho:"#60a5fa"},
  épico:    {cor:"#7c3aed", label:"Épico",    prob:10, brilho:"#a78bfa"},
  lendário: {cor:"#d97706", label:"Lendário", prob:5,  brilho:"#fbbf24"},
};

const ALBUM = {
  nome:"Sabores do Brasil", emoji:"🇧🇷",
  desc:"12 doces que contam a história do Brasil",
  prazo:"31/01/2026", premio:"Caixa de doces GRÁTIS",
};

const DESAFIOS = [
  {id:1, emoji:"⚡", titulo:"Compra Relâmpago",  desc:"Compre 3x nesta semana",          meta:3, recomp:"1 figurinha épica",   cor:"#f59e0b"},
  {id:2, emoji:"🌅", titulo:"Madrugador",         desc:"Compre antes das 9h",             meta:1, recomp:"Figurinha surpresa",  cor:"#ec4899"},
  {id:3, emoji:"👥", titulo:"Traga um Amigo",     desc:"Indique 1 amigo novo",            meta:1, recomp:"2 figurinhas raras",  cor:"#10b981"},
  {id:4, emoji:"📸", titulo:"Influencer do Doce", desc:"Poste foto e mostre ao vendedor", meta:1, recomp:"Figurinha lendária",  cor:"#8b5cf6"},
];

const PRODUTOS = [
  {id:1, nome:"Brigadeiro", emoji:"🍫", preco:3.00},
  {id:2, nome:"Beijinho",   emoji:"🤍", preco:3.00},
  {id:3, nome:"Cajuzinho",  emoji:"🥜", preco:2.50},
  {id:4, nome:"Cocada",     emoji:"🥥", preco:4.00},
  {id:5, nome:"Trufa",      emoji:"💛", preco:5.00},
  {id:6, nome:"Combo x3",  emoji:"🎁", preco:8.00},
];

const NIVEIS = [
  {min:0,  titulo:"Doceiro Novato",     emoji:"🌱", cor:"#22c55e"},
  {min:5,  titulo:"Amigo dos Doces",    emoji:"🍬", cor:"#f59e0b"},
  {min:15, titulo:"Expert em Dulçor",   emoji:"🍫", cor:"#a855f7"},
  {min:30, titulo:"Mestre Confeiteiro", emoji:"👨‍🍳", cor:"#3b82f6"},
  {min:50, titulo:"Lenda dos Doces",    emoji:"👑", cor:"#ffd700"},
];

/* ═══════════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════════ */
function sortear() {
  const r = Math.random() * 100;
  let acum = 0, raridade = "comum";
  for (const [k, v] of Object.entries(RARIDADE)) {
    acum += v.prob;
    if (r < acum) { raridade = k; break; }
  }
  const pool = FIGURINHAS.filter(f => f.raridade === raridade);
  return pool[Math.floor(Math.random() * pool.length)];
}

function brl(v) {
  return "R$ " + Number(v).toFixed(2).replace(".", ",");
}

function getNivel(xp) {
  return NIVEIS.reduce((best, n) => xp >= n.min ? n : best, NIVEIS[0]);
}

function getProgresso(xp) {
  const idx = NIVEIS.reduce((bi, n, i) => xp >= n.min ? i : bi, 0);
  if (idx >= NIVEIS.length - 1) return 100;
  const cur = NIVEIS[idx].min, next = NIVEIS[idx+1].min;
  return Math.min(((xp - cur) / (next - cur)) * 100, 100);
}

/* ═══════════════════════════════════════════════════════
   STORAGE — usa localStorage (multiusuário por telefone)
═══════════════════════════════════════════════════════ */
function salvarUser(u) {
  try { localStorage.setItem("docinho-user-" + u.numero, JSON.stringify(u)); } catch(e) {}
}

function carregarUser(numero) {
  try {
    const raw = localStorage.getItem("docinho-user-" + numero);
    return raw ? JSON.parse(raw) : null;
  } catch(e) { return null; }
}

function salvarUserAtual(numero) {
  try { localStorage.setItem("docinho-sessao", numero); } catch(e) {}
}

function carregarUserAtual() {
  try { return localStorage.getItem("docinho-sessao") || null; } catch(e) { return null; }
}

function removerUserAtual() {
  try { localStorage.removeItem("docinho-sessao"); } catch(e) {}
}

function salvarVendas(v) {
  try { localStorage.setItem("docinho-vendas", JSON.stringify(v)); } catch(e) {}
}

function carregarVendas() {
  try {
    const raw = localStorage.getItem("docinho-vendas");
    return raw ? JSON.parse(raw) : [];
  } catch(e) { return []; }
}

/* ═══════════════════════════════════════════════════════
   COMPONENTES BASE
═══════════════════════════════════════════════════════ */
function Btn({ children, onClick, cor, disabled, small, outline }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      padding: small ? "9px 18px" : "15px 20px", borderRadius:14,
      border: outline ? ("2px solid " + cor) : "none",
      background: disabled ? "#1a1a2e" : outline ? "transparent" : ("linear-gradient(135deg," + cor + "," + cor + "bb)"),
      color: disabled ? T.muted : (outline ? cor : "#fff"),
      fontFamily:T.font, fontSize: small ? 13 : 15, fontWeight:800,
      cursor: disabled ? "not-allowed" : "pointer",
      boxShadow: (disabled || outline) ? "none" : ("0 4px 18px " + cor + "44"),
      transition:"all .2s", width: small ? "auto" : "100%",
    }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.transform = "translateY(-2px)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; }}
    >{children}</button>
  );
}

function Card({ children, style }) {
  return (
    <div style={{ background:T.card, borderRadius:20, border:"1px solid " + T.border, ...style }}>
      {children}
    </div>
  );
}

function FigCard({ fig, coletada, onClick }) {
  const cfg = RARIDADE[fig.raridade];
  return (
    <div onClick={onClick} style={{
      width:100, position:"relative", overflow:"hidden",
      background: coletada ? (fig.cor + "33") : "rgba(255,255,255,0.03)",
      border: "1.5px solid " + (coletada ? fig.cor : "rgba(255,255,255,0.06)"),
      borderRadius:16, padding:"12px 6px", textAlign:"center",
      opacity: coletada ? 1 : 0.35, transition:"all .3s",
      boxShadow: coletada ? ("0 0 18px " + fig.cor + "44") : "none",
      cursor: coletada && onClick ? "pointer" : "default",
    }}>
      {coletada && fig.raridade === "lendário" && (
        <div style={{
          position:"absolute", inset:0,
          background:"linear-gradient(45deg,transparent 30%," + cfg.brilho + "28 50%,transparent 70%)",
          animation:"shimmer 2.5s infinite",
        }} />
      )}
      <div style={{ fontSize:32 }}>{fig.emoji}</div>
      <div style={{ fontSize:8, fontWeight:800, color:cfg.cor, textTransform:"uppercase", letterSpacing:1, marginTop:4 }}>
        {cfg.label}
      </div>
      <div style={{ fontSize:9, color: coletada ? T.text : T.muted, fontWeight:700, marginTop:3, lineHeight:1.3 }}>
        {fig.nome}
      </div>
      {!coletada && (
        <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, opacity:.12 }}>?</div>
      )}
    </div>
  );
}

function Confetti({ trigger }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    if (!trigger) return;
    setItems(Array.from({length:24}, (_, i) => ({
      id: i,
      x: 25 + Math.random() * 50,
      y: 50,
      vx: (Math.random() - 0.5) * 240,
      vy: -(100 + Math.random() * 140),
      rot: Math.random() * 360,
      size: 8 + Math.random() * 10,
      e: ["✨","🌟","🎊","🎉","💫","⭐","🍬","🍫"][Math.floor(Math.random() * 8)],
    })));
    const t = setTimeout(() => setItems([]), 1500);
    return () => clearTimeout(t);
  }, [trigger]);

  return (
    <div style={{ position:"absolute", inset:0, pointerEvents:"none", overflow:"hidden", zIndex:99 }}>
      {items.map(p => (
        <div key={p.id} style={{
          position:"absolute", left: p.x + "%", top: p.y + "%",
          fontSize: p.size, animation:"burst 1.3s ease-out forwards",
          "--vx": p.vx + "px", "--vy": p.vy + "px", "--rot": p.rot + "deg",
        }}>{p.e}</div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TELA LOGIN
═══════════════════════════════════════════════════════ */
function TelaLogin({ onLogin }) {
  const [etapa, setEtapa] = useState("numero");
  const [numero, setNumero] = useState("");
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");

  function fmtTel(v) {
    const d = v.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 7) return "(" + d.slice(0,2) + ") " + d.slice(2);
    return "(" + d.slice(0,2) + ") " + d.slice(2,7) + "-" + d.slice(7);
  }

  function enviar() {
    const digits = numero.replace(/\D/g,"");
    if (digits.length < 10) { setErro("Digite um número válido"); return; }
    setErro("");
    // Verifica se já existe cadastro
    const existente = carregarUser(digits);
    if (existente) {
      onLogin(existente);
    } else {
      setEtapa("nome");
    }
  }

  function entrar() {
    if (nome.trim().length < 2) { setErro("Digite seu nome"); return; }
    const u = {
      nome: nome.trim(),
      numero: numero.replace(/\D/g,""),
      figurinhas: [], compras: 0, xp: 0, desafios: {}, historico: []
    };
    onLogin(u);
  }

  const inp = {
    background:"rgba(255,255,255,0.05)", border:"1px solid " + T.border,
    borderRadius:12, padding:"13px 16px", color:T.text, fontSize:16,
    fontFamily:T.font, outline:"none", width:"100%", boxSizing:"border-box",
    transition:"border-color .2s",
  };

  return (
    <div style={{ minHeight:"100dvh", background:T.bg, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24, fontFamily:T.font }}>
      <div style={{ textAlign:"center", marginBottom:32 }}>
        <div style={{ fontSize:72, lineHeight:1, filter:"drop-shadow(0 0 24px " + T.a1 + "88)" }}>🍬</div>
        <h1 style={{ fontFamily:T.display, fontSize:38, color:T.a1, margin:"10px 0 4px", textShadow:"0 0 40px " + T.a1 + "66" }}>Docinho Fiel</h1>
        <p style={{ color:T.muted, fontSize:14, margin:0 }}>Colete figurinhas a cada compra!</p>
      </div>

      <div style={{ width:"100%", maxWidth:360, background:T.card, borderRadius:24, border:"1px solid " + T.border, padding:"28px 24px", display:"flex", flexDirection:"column", gap:16, boxShadow:"0 20px 60px rgba(0,0,0,.5)" }}>

        {etapa === "numero" && <>
          <div style={{ textAlign:"center" }}>
            <div style={{ fontSize:36 }}>📱</div>
            <h2 style={{ fontFamily:T.display, fontSize:20, color:T.text, margin:"8px 0 4px" }}>Seu WhatsApp</h2>
            <p style={{ color:T.muted, fontSize:13, margin:0 }}>Entre com seu número para acessar</p>
          </div>
          <input value={numero} onChange={e => setNumero(fmtTel(e.target.value))} placeholder="(11) 99999-9999" type="tel"
            style={inp} onFocus={e => e.target.style.borderColor=T.a4} onBlur={e => e.target.style.borderColor=T.border} />
          {erro && <p style={{ color:T.a3, fontSize:13, margin:0 }}>{erro}</p>}
          <Btn onClick={enviar} cor={T.a4}>📲 Continuar</Btn>
        </>}

        {etapa === "nome" && <>
          <div style={{ textAlign:"center" }}>
            <div style={{ fontSize:44, animation:"popIn .5s ease" }}>🎉</div>
            <h2 style={{ fontFamily:T.display, fontSize:20, color:T.text, margin:"8px 0 4px" }}>Primeiro acesso!</h2>
            <p style={{ color:T.muted, fontSize:13, margin:0 }}>Como posso te chamar?</p>
          </div>
          <input value={nome} onChange={e => setNome(e.target.value)} onKeyDown={e => e.key==="Enter" && entrar()}
            placeholder="Seu nome" autoFocus style={{ ...inp, textAlign:"center" }}
            onFocus={e => e.target.style.borderColor=T.a1} onBlur={e => e.target.style.borderColor=T.border} />
          {erro && <p style={{ color:T.a3, fontSize:13, margin:0 }}>{erro}</p>}
          <Btn onClick={entrar} cor={T.a1}>🍬 Entrar no clube!</Btn>
          <button onClick={() => { setEtapa("numero"); setErro(""); }}
            style={{ background:"none", border:"none", color:T.muted, cursor:"pointer", fontSize:13, fontFamily:T.font }}>
            ← Trocar número
          </button>
        </>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TELA HOME
═══════════════════════════════════════════════════════ */
function TelaHome({ user, irPara }) {
  const nivel = getNivel(user.xp);
  const progNivel = getProgresso(user.xp);
  const coletadas = new Set(user.figurinhas).size;
  const pct = Math.round((coletadas / FIGURINHAS.length) * 100);

  return (
    <div style={{ padding:"20px 16px", display:"flex", flexDirection:"column", gap:16 }}>
      {/* card de boas-vindas */}
      <div style={{ background:"linear-gradient(135deg," + T.a1 + "22," + nivel.cor + "18)", border:"1px solid " + T.a1 + "33", borderRadius:22, padding:"18px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
          <div>
            <p style={{ color:T.muted, fontSize:12, margin:"0 0 2px" }}>Olá de volta,</p>
            <h2 style={{ fontFamily:T.display, fontSize:24, color:T.text, margin:"0 0 4px" }}>{user.nome} 👋</h2>
            <div style={{ display:"flex", alignItems:"center", gap:6, background:nivel.cor+"22", border:"1px solid "+nivel.cor+"44", borderRadius:50, padding:"4px 10px", width:"fit-content" }}>
              <span style={{ fontSize:14 }}>{nivel.emoji}</span>
              <span style={{ fontSize:11, fontWeight:800, color:nivel.cor }}>{nivel.titulo}</span>
            </div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontFamily:T.display, fontSize:28, color:T.a2, lineHeight:1 }}>{user.xp}</div>
            <div style={{ fontSize:11, color:T.muted }}>pontos XP</div>
          </div>
        </div>
        <div style={{ marginTop:16 }}>
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:T.muted, marginBottom:5 }}>
            <span>Nível: {progNivel}%</span>
            <span>Álbum: {coletadas}/{FIGURINHAS.length} ({pct}%)</span>
          </div>
          <div style={{ background:"rgba(0,0,0,.35)", borderRadius:20, height:8, overflow:"hidden" }}>
            <div style={{ height:"100%", width:pct + "%", background:"linear-gradient(90deg," + T.a1 + "," + T.a2 + ")", borderRadius:20, transition:"width .8s" }} />
          </div>
        </div>
      </div>

      {/* CTA */}
      <div style={{ background:"linear-gradient(135deg," + T.a1 + "," + T.a2 + ")", borderRadius:20, padding:"18px 20px", display:"flex", alignItems:"center", justifyContent:"space-between", cursor:"pointer", boxShadow:"0 8px 28px " + T.a1 + "55" }} onClick={() => irPara("comprar")}>
        <div>
          <p style={{ fontFamily:T.display, fontSize:20, color:"#fff", margin:"0 0 2px" }}>Comprar agora!</p>
          <p style={{ color:"rgba(255,255,255,.75)", fontSize:13, margin:0 }}>Ganhe uma figurinha em cada compra 🎴</p>
        </div>
        <span style={{ fontSize:36 }}>🛒</span>
      </div>

      {/* stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10 }}>
        {[
          {v:user.compras,    l:"Compras",    e:"🛒", c:T.a4},
          {v:coletadas+"/12", l:"Figurinhas", e:"🃏", c:T.a5},
          {v:user.xp,         l:"XP Total",   e:"⭐", c:T.a2},
        ].map(s => (
          <Card key={s.l} style={{ padding:"14px 8px", textAlign:"center" }}>
            <div style={{ fontSize:22 }}>{s.e}</div>
            <div style={{ fontFamily:T.display, fontSize:20, color:s.c, marginTop:2 }}>{s.v}</div>
            <div style={{ fontSize:10, color:T.muted }}>{s.l}</div>
          </Card>
        ))}
      </div>

      {/* desafios */}
      <div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
          <h3 style={{ fontFamily:T.display, color:T.text, fontSize:17, margin:0 }}>⚡ Desafios ativos</h3>
          <button onClick={() => irPara("desafios")} style={{ background:"none", border:"none", color:T.a4, fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:T.font }}>Ver todos →</button>
        </div>
        {DESAFIOS.slice(0,2).map(d => {
          const prog = user.desafios?.[d.id] || 0;
          const done = prog >= d.meta;
          return (
            <Card key={d.id} style={{ padding:"14px 16px", marginBottom:8, border:"1px solid " + (done ? d.cor+"66" : T.border), boxShadow: done ? "0 0 16px " + d.cor + "33" : "none" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <span style={{ fontSize:22 }}>{d.emoji}</span>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", justifyContent:"space-between" }}>
                    <span style={{ fontWeight:800, fontSize:14, color:T.text }}>{d.titulo}</span>
                    {done && <span style={{ fontSize:11, color:d.cor, fontWeight:800 }}>✅</span>}
                  </div>
                  <p style={{ color:T.muted, fontSize:12, margin:"2px 0 6px" }}>{d.desc}</p>
                  <div style={{ background:"rgba(0,0,0,.35)", borderRadius:20, height:5, overflow:"hidden" }}>
                    <div style={{ height:"100%", width:Math.min((prog/d.meta)*100,100) + "%", background:d.cor, borderRadius:20 }} />
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* últimas figurinhas */}
      {user.figurinhas.length > 0 && (
        <div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
            <h3 style={{ fontFamily:T.display, color:T.text, fontSize:17, margin:0 }}>🃏 Últimas figurinhas</h3>
            <button onClick={() => irPara("album")} style={{ background:"none", border:"none", color:T.a4, fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:T.font }}>Ver álbum →</button>
          </div>
          <div style={{ display:"flex", gap:8, overflowX:"auto", paddingBottom:4 }}>
            {[...new Set(user.figurinhas)].slice(-5).map(id => {
              const f = FIGURINHAS.find(x => x.id === id);
              return f ? <FigCard key={id} fig={f} coletada /> : null;
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TELA ÁLBUM
═══════════════════════════════════════════════════════ */
function TelaAlbum({ user }) {
  const [filtro, setFiltro] = useState("todas");
  const [detalhe, setDetalhe] = useState(null);
  const set = new Set(user.figurinhas);
  const coletadas = set.size;

  const lista = FIGURINHAS.filter(f => {
    if (filtro === "tenho")  return set.has(f.id);
    if (filtro === "faltam") return !set.has(f.id);
    return true;
  });

  return (
    <div style={{ padding:"20px 16px", display:"flex", flexDirection:"column", gap:16 }}>
      <div style={{ background:"linear-gradient(135deg," + T.a1 + "2a," + T.a5 + "1a)", border:"1px solid " + T.a1 + "44", borderRadius:22, padding:"18px", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:-10, right:-10, fontSize:90, opacity:.06, pointerEvents:"none" }}>🇧🇷</div>
        <h2 style={{ fontFamily:T.display, fontSize:20, color:T.text, margin:"0 0 2px" }}>{ALBUM.emoji} {ALBUM.nome}</h2>
        <p style={{ color:T.muted, fontSize:13, margin:"0 0 12px" }}>{ALBUM.desc}</p>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
          <span style={{ fontSize:13, fontWeight:700, color:T.text }}>{coletadas}/12 coletadas</span>
          <span style={{ fontSize:11, color:T.a3, fontWeight:700 }}>⏰ Até {ALBUM.prazo}</span>
        </div>
        <div style={{ background:"rgba(0,0,0,.4)", borderRadius:20, height:10, overflow:"hidden" }}>
          <div style={{ height:"100%", width:((coletadas/12)*100) + "%", background:"linear-gradient(90deg," + T.a1 + "," + T.a2 + ")", borderRadius:20, transition:"width .6s" }} />
        </div>
        {coletadas === 12 && (
          <div style={{ marginTop:12, background:T.a2+"22", border:"1px solid " + T.a2+"66", borderRadius:12, padding:"10px 14px", textAlign:"center" }}>
            <span style={{ color:T.a2, fontWeight:800, fontSize:14 }}>🏆 ÁLBUM COMPLETO! Prêmio: {ALBUM.premio}</span>
          </div>
        )}
      </div>

      <div style={{ display:"flex", gap:8 }}>
        {[["todas","Todas 📚"],["tenho","✅ Tenho"],["faltam","❓ Faltam"]].map(([v,l]) => (
          <button key={v} onClick={() => setFiltro(v)} style={{
            padding:"8px 14px", borderRadius:50, fontSize:12, fontWeight:filtro===v ? 800 : 500,
            cursor:"pointer", transition:"all .2s", fontFamily:T.font,
            background: filtro===v ? T.a4+"28" : "rgba(255,255,255,.04)",
            border: "2px solid " + (filtro===v ? T.a4 : T.border),
            color: filtro===v ? "#fff" : T.muted,
          }}>{l}</button>
        ))}
      </div>

      <div style={{ display:"flex", flexWrap:"wrap", gap:8, justifyContent:"center" }}>
        {lista.map(f => (
          <FigCard key={f.id} fig={f} coletada={set.has(f.id)} onClick={() => set.has(f.id) && setDetalhe(f)} />
        ))}
      </div>

      <Card style={{ padding:"12px 14px" }}>
        <p style={{ fontSize:10, color:T.muted, textTransform:"uppercase", letterSpacing:1.5, margin:"0 0 8px", fontWeight:700 }}>Raridades</p>
        <div style={{ display:"flex", gap:14, flexWrap:"wrap" }}>
          {Object.entries(RARIDADE).map(([k,v]) => (
            <div key={k} style={{ display:"flex", alignItems:"center", gap:5 }}>
              <div style={{ width:9, height:9, borderRadius:3, background:v.cor }} />
              <span style={{ fontSize:11, color:T.muted }}>{v.label} ({v.prob}%)</span>
            </div>
          ))}
        </div>
      </Card>

      {detalhe && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.82)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }} onClick={() => setDetalhe(null)}>
          <div style={{ background:T.card, borderRadius:24, padding:28, maxWidth:300, width:"100%", border:"2px solid " + detalhe.cor, textAlign:"center", boxShadow:"0 0 40px " + detalhe.cor + "55", animation:"popIn .4s ease" }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize:64, filter:"drop-shadow(0 0 20px " + detalhe.cor + "88)" }}>{detalhe.emoji}</div>
            <div style={{ fontSize:11, fontWeight:800, color:RARIDADE[detalhe.raridade].cor, textTransform:"uppercase", letterSpacing:2, marginTop:8 }}>{RARIDADE[detalhe.raridade].label}</div>
            <h2 style={{ fontFamily:T.display, fontSize:22, color:T.text, margin:"8px 0 6px" }}>{detalhe.nome}</h2>
            <p style={{ color:T.muted, fontSize:14, margin:"0 0 14px" }}>{detalhe.desc}</p>
            <p style={{ fontSize:12, color:T.muted, margin:"0 0 16px" }}>
              Coletada <strong style={{ color:T.a2 }}>{user.figurinhas.filter(id => id===detalhe.id).length}x</strong>
            </p>
            <Btn onClick={() => setDetalhe(null)} cor={detalhe.cor} small>Fechar</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TELA COMPRAR
═══════════════════════════════════════════════════════ */
function TelaComprar({ user, onPagar }) {
  const [cart, setCart] = useState([]);
  const [etapa, setEtapa] = useState("cart");
  const [fig, setFig]   = useState(null);
  const [revelado, setRevelado] = useState(false);
  const [confetti, setConfetti] = useState(0);

  const total = cart.reduce((s, id) => s + (PRODUTOS.find(p => p.id===id)?.preco||0), 0);
  const qty = id => cart.filter(x => x===id).length;
  const add = id => setCart(p => [...p, id]);
  const rem = id => setCart(p => { const i=p.lastIndexOf(id); return i<0?p:[...p.slice(0,i),...p.slice(i+1)]; });

  function confirmar() { setFig(sortear()); setEtapa("revelar"); }

  function revelar() {
    setRevelado(true);
    setConfetti(c => c+1);
  }

  function concluir() {
    onPagar(fig, cart.length, total);
    setCart([]); setEtapa("cart"); setFig(null); setRevelado(false);
  }

  if (etapa === "cart") return (
    <div style={{ padding:"20px 16px", display:"flex", flexDirection:"column", gap:12 }}>
      <h2 style={{ fontFamily:T.display, fontSize:22, color:T.text, margin:0 }}>🛒 O que você comprou?</h2>
      <p style={{ color:T.muted, fontSize:13, margin:0 }}>Selecione os itens da compra</p>

      {PRODUTOS.map(p => {
        const q = qty(p.id);
        return (
          <Card key={p.id} style={{ padding:"14px 16px", display:"flex", alignItems:"center", gap:12, border:"1.5px solid " + (q > 0 ? T.a4+"aa" : T.border), background: q > 0 ? T.a4+"10" : T.card, transition:"all .2s" }}>
            <span style={{ fontSize:28 }}>{p.emoji}</span>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, color:T.text, fontSize:15 }}>{p.nome}</div>
              <div style={{ color:T.a2, fontWeight:800, fontSize:14 }}>{brl(p.preco)}</div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              {q > 0 && <button onClick={() => rem(p.id)} style={{ width:32, height:32, borderRadius:50, border:"none", background:"rgba(255,255,255,.1)", color:T.text, fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>−</button>}
              {q > 0 && <span style={{ fontWeight:900, color:T.a4, fontSize:18, minWidth:18, textAlign:"center" }}>{q}</span>}
              <button onClick={() => add(p.id)} style={{ width:32, height:32, borderRadius:50, border:"none", background: q > 0 ? T.a4 : T.a4+"44", color:"#fff", fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>+</button>
            </div>
          </Card>
        );
      })}

      {cart.length > 0 && (
        <Card style={{ padding:"16px", border:"1px solid " + T.a1+"44", background:T.card2 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div>
              <p style={{ color:T.muted, fontSize:12, margin:"0 0 2px" }}>{cart.length} item(ns)</p>
              <p style={{ fontFamily:T.display, fontSize:26, color:T.a1, margin:0 }}>{brl(total)}</p>
            </div>
            <div style={{ textAlign:"right" }}>
              <p style={{ color:T.muted, fontSize:11, margin:"0 0 2px" }}>Você ganha</p>
              <p style={{ fontSize:22 }}>🎴 figurinha!</p>
            </div>
          </div>
        </Card>
      )}
      <Btn onClick={() => cart.length && setEtapa("pix")} cor={T.a1} disabled={!cart.length}>
        💳 Pagar via Pix · {cart.length ? brl(total) : "selecione itens"}
      </Btn>
    </div>
  );

  if (etapa === "pix") return (
    <div style={{ padding:"24px 16px", display:"flex", flexDirection:"column", gap:20, alignItems:"center" }}>
      <h2 style={{ fontFamily:T.display, fontSize:22, color:T.text, margin:0 }}>💳 Pagamento via Pix</h2>
      <Card style={{ width:"100%", maxWidth:340, padding:24, textAlign:"center" }}>
        <div style={{ width:190, height:190, margin:"0 auto 16px", background:"#fff", borderRadius:16, padding:14, display:"grid", gridTemplateColumns:"repeat(10,1fr)", gap:1.5 }}>
          {Array.from({length:100},(_,i) => (
            <div key={i} style={{ background:(i%3===0||i%7===0||(i>30&&i<40)||(i>55&&i<65))?"#111":"transparent", borderRadius:1 }} />
          ))}
        </div>
        <p style={{ color:T.muted, fontSize:12, margin:"0 0 6px" }}>Chave Pix</p>
        <div style={{ background:"rgba(0,0,0,.3)", borderRadius:10, padding:"10px 14px", fontFamily:"monospace", fontSize:13, color:T.a2, marginBottom:16, cursor:"pointer" }}>
          docinho@fiel.com.br
        </div>
        <div style={{ fontFamily:T.display, fontSize:34, color:T.a1, marginBottom:4 }}>{brl(total)}</div>
        <p style={{ color:T.muted, fontSize:12, margin:"0 0 20px" }}>{cart.length} item(ns) · 🎴 figurinha garantida!</p>
        <Btn onClick={confirmar} cor={T.a4}>✅ Já paguei!</Btn>
        <button onClick={() => setEtapa("cart")} style={{ marginTop:10, background:"none", border:"none", color:T.muted, cursor:"pointer", fontSize:13, fontFamily:T.font }}>← Voltar</button>
      </Card>
    </div>
  );

  if (etapa === "revelar") return (
    <div style={{ padding:"24px 16px", display:"flex", flexDirection:"column", gap:20, alignItems:"center", position:"relative" }}>
      <Confetti trigger={confetti} />
      <div style={{ textAlign:"center" }}>
        <h2 style={{ fontFamily:T.display, fontSize:22, color:T.a2, margin:"0 0 4px" }}>🎉 Pago! Sua figurinha chegou!</h2>
        {!revelado && <p style={{ color:T.muted, fontSize:14, margin:0 }}>Toque para revelar!</p>}
      </div>

      <div onClick={!revelado ? revelar : undefined} style={{
        width:220, height:220, borderRadius:28, cursor: revelado ? "default" : "pointer",
        display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:8,
        position:"relative", overflow:"hidden", transition:"all .5s",
        background: revelado ? (fig.cor + "33") : "linear-gradient(135deg,#ffd700,#ff6b35)",
        border: revelado ? ("3px solid " + fig.cor) : "none",
        boxShadow: revelado ? ("0 0 50px " + fig.cor + "77") : "0 0 40px rgba(255,184,0,.4)",
      }}>
        {!revelado ? (
          <>
            <div style={{ fontSize:60, animation:"pulse 1.5s infinite" }}>🎰</div>
            <p style={{ color:"#fff", fontWeight:900, fontSize:18, margin:0, textShadow:"0 2px 8px rgba(0,0,0,.5)" }}>TOQUE AQUI!</p>
          </>
        ) : (
          <>
            {fig.raridade === "lendário" && (
              <div style={{ position:"absolute", inset:0, background:"linear-gradient(45deg,transparent 30%," + RARIDADE.lendário.brilho + "33 50%,transparent 70%)", animation:"shimmer 1.5s infinite" }} />
            )}
            <div style={{ fontSize:70, filter:"drop-shadow(0 0 20px " + fig.cor + ")" }}>{fig.emoji}</div>
            <div style={{ fontSize:11, fontWeight:800, color:RARIDADE[fig.raridade].cor, textTransform:"uppercase", letterSpacing:2 }}>{RARIDADE[fig.raridade].label}</div>
            <div style={{ fontSize:14, fontWeight:900, color:T.text, textAlign:"center", padding:"0 10px" }}>{fig.nome}</div>
          </>
        )}
      </div>

      {revelado && (
        <div style={{ width:"100%", maxWidth:320, textAlign:"center", animation:"slideUp .4s ease" }}>
          <Card style={{ padding:"16px 20px", marginBottom:12, border:"2px solid " + fig.cor + "66", background:fig.cor+"11" }}>
            <p style={{ color:T.muted, fontSize:12, margin:"0 0 4px" }}>Você acabou de ganhar</p>
            <p style={{ fontFamily:T.display, fontSize:20, color:fig.cor, margin:"0 0 2px" }}>{fig.emoji} {fig.nome}</p>
            <p style={{ fontSize:12, color:T.muted, margin:0 }}>{fig.desc}</p>
          </Card>
          <Btn onClick={concluir} cor={T.a1}>🎴 Adicionar ao álbum!</Btn>
        </div>
      )}
    </div>
  );

  return null;
}

/* ═══════════════════════════════════════════════════════
   TELA DESAFIOS
═══════════════════════════════════════════════════════ */
function TelaDesafios({ user }) {
  return (
    <div style={{ padding:"20px 16px", display:"flex", flexDirection:"column", gap:14 }}>
      <div>
        <h2 style={{ fontFamily:T.display, fontSize:22, color:T.text, margin:"0 0 4px" }}>⚡ Desafios</h2>
        <p style={{ color:T.muted, fontSize:13, margin:0 }}>Complete e ganhe figurinhas especiais!</p>
      </div>
      {DESAFIOS.map(d => {
        const prog = user.desafios?.[d.id] || 0;
        const done = prog >= d.meta;
        const pct  = Math.min((prog / d.meta) * 100, 100);
        return (
          <Card key={d.id} style={{ padding:"18px 16px", border:"1.5px solid " + (done ? d.cor+"88" : T.border), boxShadow: done ? "0 0 20px " + d.cor + "33" : "none", transition:"all .3s" }}>
            <div style={{ display:"flex", alignItems:"flex-start", gap:12 }}>
              <div style={{ width:48, height:48, borderRadius:14, background:d.cor+"22", border:"1px solid "+d.cor+"44", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0 }}>{d.emoji}</div>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:2 }}>
                  <span style={{ fontWeight:800, color:T.text, fontSize:15 }}>{d.titulo}</span>
                  {done ? <span style={{ fontSize:12, color:d.cor, fontWeight:800 }}>✅ Completo!</span>
                        : <span style={{ fontSize:12, color:T.muted }}>{prog}/{d.meta}</span>}
                </div>
                <p style={{ color:T.muted, fontSize:13, margin:"0 0 6px" }}>{d.desc}</p>
                <div style={{ background:"rgba(0,0,0,.4)", borderRadius:20, height:6, overflow:"hidden", marginBottom:8 }}>
                  <div style={{ height:"100%", width:pct+"%", background:d.cor, borderRadius:20, transition:"width .6s" }} />
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:5, background:d.cor+"18", border:"1px solid "+d.cor+"33", borderRadius:8, padding:"5px 10px", width:"fit-content" }}>
                  <span style={{ fontSize:12 }}>🎁</span>
                  <span style={{ fontSize:11, fontWeight:700, color:d.cor }}>{d.recomp}</span>
                </div>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TELA PERFIL
═══════════════════════════════════════════════════════ */
function TelaPerfil({ user, onLogout }) {
  const nivel = getNivel(user.xp);
  const progNivel = getProgresso(user.xp);
  const unicas = new Set(user.figurinhas).size;
  const lendarias = user.figurinhas.filter(id => FIGURINHAS.find(f=>f.id===id)?.raridade==="lendário").length;
  const epicas    = user.figurinhas.filter(id => FIGURINHAS.find(f=>f.id===id)?.raridade==="épico").length;

  const conquistas = [
    {e:"🛒", t:"Primeira Compra",    d:"Faça sua 1ª compra",            ok:user.compras>=1},
    {e:"🎯", t:"Colecionador",       d:"Colete 5 figurinhas diferentes", ok:unicas>=5},
    {e:"💎", t:"Caçador de Raridades",d:"Ganhe 1 figurinha lendária",    ok:lendarias>=1},
    {e:"👑", t:"Mestre do Álbum",    d:"Complete o álbum inteiro",       ok:unicas>=12},
    {e:"🔥", t:"Fiel Fervoroso",     d:"Faça 10 compras",                ok:user.compras>=10},
  ];

  return (
    <div style={{ padding:"20px 16px", display:"flex", flexDirection:"column", gap:16 }}>
      {/* header */}
      <div style={{ background:"linear-gradient(135deg," + T.a5 + "22," + nivel.cor + "18)", border:"1px solid " + T.a5 + "44", borderRadius:22, padding:"22px 18px", textAlign:"center" }}>
        <div style={{ width:72, height:72, borderRadius:24, background:nivel.cor+"22", border:"2px solid "+nivel.cor+"66", display:"flex", alignItems:"center", justifyContent:"center", fontSize:34, margin:"0 auto 12px" }}>{nivel.emoji}</div>
        <h2 style={{ fontFamily:T.display, fontSize:22, color:T.text, margin:"0 0 2px" }}>{user.nome}</h2>
        <p style={{ color:nivel.cor, fontWeight:800, fontSize:13, margin:"0 0 8px" }}>{nivel.titulo}</p>
        <p style={{ color:T.muted, fontSize:12, margin:"0 0 12px" }}>📱 {user.numero.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")}</p>
        <div style={{ background:"rgba(0,0,0,.35)", borderRadius:20, height:8, overflow:"hidden", marginBottom:6 }}>
          <div style={{ height:"100%", width:progNivel+"%", background:"linear-gradient(90deg,"+nivel.cor+","+T.a2+")", borderRadius:20, transition:"width .8s" }} />
        </div>
        <p style={{ color:T.muted, fontSize:11, margin:0 }}>{progNivel.toFixed(0)}% para o próximo nível</p>
      </div>

      {/* estatísticas */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 }}>
        {[
          {v:user.compras,                               l:"Compras",   e:"🛒", c:T.a4},
          {v:unicas,                                     l:"Únicas",    e:"🃏", c:T.a5},
          {v:lendarias,                                  l:"Lendárias", e:"💎", c:"#d97706"},
          {v:epicas,                                     l:"Épicas",    e:"🔮", c:"#a855f7"},
        ].map(s => (
          <Card key={s.l} style={{ padding:"12px 6px", textAlign:"center" }}>
            <div style={{ fontSize:20 }}>{s.e}</div>
            <div style={{ fontFamily:T.display, fontSize:18, color:s.c, marginTop:2 }}>{s.v}</div>
            <div style={{ fontSize:9, color:T.muted }}>{s.l}</div>
          </Card>
        ))}
      </div>

      {/* conquistas */}
      <div>
        <h3 style={{ fontFamily:T.display, fontSize:17, color:T.text, margin:"0 0 10px" }}>🏆 Conquistas</h3>
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {conquistas.map((c,i) => (
            <div key={i} style={{ background: c.ok ? T.a2+"12" : T.card, border:"1px solid " + (c.ok ? T.a2+"44" : T.border), borderRadius:14, padding:"12px 16px", display:"flex", alignItems:"center", gap:12, opacity:c.ok?1:0.4, transition:"all .3s" }}>
              <div style={{ width:40, height:40, borderRadius:12, background: c.ok ? T.a2+"22" : "rgba(255,255,255,.04)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, filter:c.ok?"none":"grayscale(1)" }}>{c.e}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:800, fontSize:13, color:c.ok?T.text:T.muted }}>{c.t}</div>
                <div style={{ fontSize:11, color:T.muted }}>{c.d}</div>
              </div>
              {c.ok && <span>✅</span>}
            </div>
          ))}
        </div>
      </div>

      {/* figurinhas repetidas */}
      {(() => {
        const cnt = {};
        user.figurinhas.forEach(id => { cnt[id]=(cnt[id]||0)+1; });
        const rep = Object.entries(cnt).filter(([,v])=>v>1);
        if (!rep.length) return null;
        return (
          <Card style={{ padding:"14px 16px", border:"1px solid " + T.a5+"44", background:T.a5+"0e" }}>
            <h3 style={{ fontFamily:T.display, color:T.a5, fontSize:15, margin:"0 0 6px" }}>🔄 Para trocar com amigos</h3>
            <p style={{ color:T.muted, fontSize:12, margin:"0 0 10px" }}>
              {rep.reduce((s,[,v])=>s+(v-1),0)} figurinha(s) disponíveis para troca!
            </p>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {rep.map(([id,q]) => {
                const f = FIGURINHAS.find(x=>x.id===+id);
                if (!f) return null;
                return (
                  <div key={id} style={{ background:f.cor+"22", border:"1px solid " + f.cor+"55", borderRadius:10, padding:"5px 10px", display:"flex", alignItems:"center", gap:5 }}>
                    <span style={{ fontSize:14 }}>{f.emoji}</span>
                    <span style={{ color:T.text, fontWeight:700, fontSize:11 }}>{f.nome}</span>
                    <span style={{ background:f.cor+"55", borderRadius:50, padding:"1px 6px", color:"#fff", fontWeight:900, fontSize:10 }}>x{q}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })()}

      <button onClick={onLogout} style={{ padding:"14px", background:"rgba(255,61,110,.08)", border:"1px solid rgba(255,61,110,.25)", borderRadius:14, color:T.a3, fontSize:15, fontWeight:700, cursor:"pointer", fontFamily:T.font, transition:"all .2s" }}
        onMouseEnter={e=>e.currentTarget.style.background="rgba(255,61,110,.18)"}
        onMouseLeave={e=>e.currentTarget.style.background="rgba(255,61,110,.08)"}
      >🚪 Sair da conta</button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   PAINEL VENDEDOR
═══════════════════════════════════════════════════════ */
function PainelVendedor({ onClose }) {
  const [auth, setAuth]     = useState(false);
  const [senha, setSenha]   = useState("");
  const [errSenha, setErr]  = useState(false);
  const [vendas, setVendas] = useState([]);
  const [nova, setNova]     = useState({cliente:"", valor:""});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const v = carregarVendas();
    setVendas(v);
    setLoading(false);
  }, []);

  function login() {
    if (senha === "1234") { setAuth(true); setErr(false); }
    else setErr(true);
  }

  function registrar() {
    if (!nova.cliente.trim() || !nova.valor) return;
    const f    = sortear();
    const hora = new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
    const item = { hora, cliente:nova.cliente.trim(), valor:parseFloat(nova.valor), fig:f.emoji+" "+f.nome, raridade:f.raridade };
    const atualizado = [item, ...vendas];
    setVendas(atualizado);
    salvarVendas(atualizado);
    setNova({cliente:"", valor:""});
  }

  const totalDia = vendas.reduce((s,v)=>s+v.valor,0);

  if (!auth) return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.9)", zIndex:500, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
      <Card style={{ width:"100%", maxWidth:340, padding:28 }}>
        <button onClick={onClose} style={{ background:"none", border:"none", color:T.muted, cursor:"pointer", marginBottom:16, fontSize:13, fontFamily:T.font }}>← Voltar</button>
        <div style={{ textAlign:"center", marginBottom:20 }}>
          <div style={{ fontSize:40 }}>🔐</div>
          <h2 style={{ fontFamily:T.display, color:T.text, fontSize:20, margin:"8px 0 4px" }}>Painel do Vendedor</h2>
          <p style={{ color:T.muted, fontSize:13, margin:0 }}>Senha: <strong style={{ color:T.a2, fontFamily:"monospace" }}>1234</strong></p>
        </div>
        <input type="password" value={senha} onChange={e=>setSenha(e.target.value)} onKeyDown={e=>e.key==="Enter"&&login()}
          placeholder="Digite a senha"
          style={{ width:"100%", padding:"13px 16px", background:"rgba(255,255,255,.06)", border:"1px solid " + (errSenha?T.a3:T.border), borderRadius:12, color:T.text, fontSize:16, fontFamily:T.font, outline:"none", boxSizing:"border-box", marginBottom:8 }} />
        {errSenha && <p style={{ color:T.a3, fontSize:12, margin:"0 0 8px" }}>Senha incorreta</p>}
        <Btn onClick={login} cor={T.a1}>Entrar</Btn>
      </Card>
    </div>
  );

  return (
    <div style={{ position:"fixed", inset:0, background:T.bg, zIndex:500, overflowY:"auto", fontFamily:T.font }}>
      <div style={{ padding:"20px 16px", maxWidth:430, margin:"0 auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <h2 style={{ fontFamily:T.display, color:T.text, fontSize:22, margin:0 }}>📊 Painel do Vendedor</h2>
          <button onClick={onClose} style={{ background:T.card, border:"1px solid " + T.border, borderRadius:10, padding:"8px 14px", color:T.muted, cursor:"pointer", fontSize:13, fontFamily:T.font }}>✕ Fechar</button>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginBottom:18 }}>
          {[
            {e:"🛒", l:"Vendas",     v:vendas.length,  c:T.a4},
            {e:"💰", l:"Total",      v:brl(totalDia),  c:T.a2},
            {e:"🎴", l:"Figurinhas", v:vendas.length,  c:T.a5},
          ].map(s => (
            <Card key={s.l} style={{ padding:"14px 8px", textAlign:"center" }}>
              <div style={{ fontSize:22 }}>{s.e}</div>
              <div style={{ fontFamily:T.display, fontSize:18, color:s.c, marginTop:2 }}>{s.v}</div>
              <div style={{ fontSize:10, color:T.muted }}>{s.l}</div>
            </Card>
          ))}
        </div>

        <Card style={{ padding:"18px", border:"1px solid " + T.a1+"44", marginBottom:18 }}>
          <h3 style={{ fontFamily:T.display, color:T.a1, fontSize:16, margin:"0 0 14px" }}>➕ Registrar Venda</h3>
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            <input value={nova.cliente} onChange={e=>setNova(p=>({...p,cliente:e.target.value}))} placeholder="Nome do cliente"
              style={{ padding:"11px 14px", background:"rgba(255,255,255,.05)", border:"1px solid " + T.border, borderRadius:11, color:T.text, fontSize:14, fontFamily:T.font, outline:"none" }} />
            <input value={nova.valor} onChange={e=>setNova(p=>({...p,valor:e.target.value}))} placeholder="Valor em R$ (ex: 8.50)" type="number" step="0.50"
              style={{ padding:"11px 14px", background:"rgba(255,255,255,.05)", border:"1px solid " + T.border, borderRadius:11, color:T.text, fontSize:14, fontFamily:T.font, outline:"none" }} />
            <Btn onClick={registrar} cor={T.a1} disabled={!nova.cliente.trim()||!nova.valor}>✅ Registrar + sortear figurinha</Btn>
          </div>
        </Card>

        <h3 style={{ fontFamily:T.display, color:T.text, fontSize:16, margin:"0 0 10px" }}>📋 Vendas de Hoje</h3>
        {loading ? (
          <p style={{ color:T.muted, textAlign:"center", padding:20 }}>Carregando…</p>
        ) : vendas.length === 0 ? (
          <Card style={{ padding:20, textAlign:"center" }}>
            <p style={{ color:T.muted, fontSize:14, margin:0 }}>Nenhuma venda registrada ainda</p>
          </Card>
        ) : vendas.map((v,i) => (
          <Card key={i} style={{ padding:"12px 16px", display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
            <div>
              <div style={{ fontWeight:700, color:T.text, fontSize:14 }}>{v.cliente}</div>
              <div style={{ fontSize:11, color:T.muted }}>{v.hora} · {v.fig}</div>
            </div>
            <div style={{ fontWeight:800, color:T.a2, fontSize:16 }}>{brl(v.valor)}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   APP PRINCIPAL
═══════════════════════════════════════════════════════ */
const TABS = [
  {id:"home",     icon:"🏠", label:"Início"},
  {id:"album",    icon:"📚", label:"Álbum"},
  {id:"comprar",  icon:"🛒", label:"Comprar"},
  {id:"desafios", icon:"⚡", label:"Desafios"},
  {id:"perfil",   icon:"👤", label:"Perfil"},
];

export default function App() {
  const [user, setUser]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [tela, setTela]     = useState("home");
  const [painel, setPainel] = useState(false);
  const [notif, setNotif]   = useState(null);

  useEffect(() => {
    const numero = carregarUserAtual();
    if (numero) {
      const u = carregarUser(numero);
      if (u) setUser(u);
    }
    setLoading(false);
  }, []);

  function toast(msg, emoji) {
    setNotif({msg, emoji: emoji||"🎉"});
    setTimeout(() => setNotif(null), 3200);
  }

  function handleLogin(u) {
    salvarUser(u);
    salvarUserAtual(u.numero);
    setUser(u);
    toast("Bem-vindo(a), " + u.nome + "! 🍬");
  }

  function handleLogout() {
    removerUserAtual();
    setUser(null);
    setTela("home");
  }

  function handlePagar(fig, qtd, total) {
    const xpGanho = qtd * 5 + (fig.raridade==="épico"?10:fig.raridade==="lendário"?25:0);
    const u2 = {
      ...user,
      figurinhas: [...user.figurinhas, fig.id],
      compras: user.compras + qtd,
      xp: user.xp + xpGanho,
      historico: [{data:new Date().toLocaleDateString("pt-BR"), valor:total, fig:fig.nome}, ...(user.historico||[]).slice(0,19)],
    };
    setUser(u2);
    salvarUser(u2);
    salvarUserAtual(u2.numero);
    toast(fig.emoji + " " + fig.nome + " — " + RARIDADE[fig.raridade].label + "!", fig.raridade==="lendário"?"💎":"🎴");
    setTela("album");
  }

  if (loading) return (
    <div style={{ minHeight:"100dvh", background:T.bg, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:14, fontFamily:T.font }}>
      <div style={{ fontSize:60, animation:"pulse 1.2s infinite" }}>🍬</div>
      <p style={{ color:T.muted, fontSize:14 }}>Carregando…</p>
    </div>
  );

  if (!user) return <TelaLogin onLogin={handleLogin} />;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@400;600;700;800;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        body{background:${T.bg};-webkit-font-smoothing:antialiased;}
        @keyframes popIn{from{opacity:0;transform:scale(.75) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
        @keyframes slideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideDown{from{opacity:0;transform:translateY(-18px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
        @keyframes shimmer{0%{transform:translateX(-100%)}100%{transform:translateX(200%)}}
        @keyframes burst{0%{opacity:1;transform:translate(0,0) rotate(0deg) scale(1)}100%{opacity:0;transform:translate(var(--vx),var(--vy)) rotate(var(--rot)) scale(.2)}}
        ::-webkit-scrollbar{width:3px;height:3px}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,.1);border-radius:4px}
        input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none}
      `}</style>

      {notif && (
        <div style={{ position:"fixed", top:16, left:"50%", transform:"translateX(-50%)", background:T.a4+"f0", borderRadius:50, padding:"11px 20px", display:"flex", alignItems:"center", gap:8, zIndex:999, animation:"slideDown .4s cubic-bezier(.34,1.56,.64,1)", boxShadow:"0 4px 24px rgba(0,0,0,.5)", fontFamily:T.font, maxWidth:"90vw" }}>
          <span style={{ fontSize:18 }}>{notif.emoji}</span>
          <span style={{ fontWeight:800, color:"#fff", fontSize:13 }}>{notif.msg}</span>
        </div>
      )}

      {painel && <PainelVendedor onClose={() => setPainel(false)} />}

      <div style={{ minHeight:"100dvh", color:T.text, fontFamily:T.font, display:"flex", flexDirection:"column", maxWidth:430, margin:"0 auto", background:T.bg }}>
        <div style={{ padding:"13px 18px 11px", display:"flex", justifyContent:"space-between", alignItems:"center", background:"linear-gradient(180deg,rgba(255,107,53,.12) 0%,transparent 100%)", borderBottom:"1px solid " + T.border, position:"sticky", top:0, zIndex:50, backdropFilter:"blur(18px)", WebkitBackdropFilter:"blur(18px)" }}>
          <div>
            <h1 style={{ fontFamily:T.display, fontSize:22, color:T.a1, margin:0, lineHeight:1 }}>🍬 Docinho Fiel</h1>
            <p style={{ fontSize:11, color:T.muted, margin:0 }}>Olá, {user.nome}! 👋</p>
          </div>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            <div style={{ background:T.a2+"22", border:"1px solid " + T.a2+"44", borderRadius:50, padding:"5px 12px", display:"flex", alignItems:"center", gap:5 }}>
              <span style={{ fontSize:14 }}>⭐</span>
              <span style={{ fontWeight:800, color:T.a2, fontSize:13 }}>{user.xp} XP</span>
            </div>
            <button onClick={() => setPainel(true)} title="Painel do Vendedor" style={{ background:"rgba(255,255,255,.06)", border:"1px solid " + T.border, borderRadius:10, padding:"7px 10px", color:T.muted, cursor:"pointer", fontSize:16, lineHeight:1 }}>🏪</button>
          </div>
        </div>

        <div key={tela} style={{ flex:1, overflowY:"auto", paddingBottom:90, animation:"slideUp .3s ease" }}>
          {tela==="home"     && <TelaHome     user={user} irPara={setTela} />}
          {tela==="album"    && <TelaAlbum    user={user} />}
          {tela==="comprar"  && <TelaComprar  user={user} onPagar={handlePagar} />}
          {tela==="desafios" && <TelaDesafios user={user} />}
          {tela==="perfil"   && <TelaPerfil   user={user} onLogout={handleLogout} />}
        </div>

        <nav style={{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:430, background:"rgba(14,10,26,.97)", borderTop:"1px solid " + T.border, backdropFilter:"blur(20px)", WebkitBackdropFilter:"blur(20px)", padding:"10px 6px 14px", display:"flex", justifyContent:"space-around", zIndex:100 }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTela(t.id)} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:3, padding:"8px 12px", borderRadius:14, border:"none", cursor:"pointer", background: tela===t.id ? T.a1+"1a" : "transparent", outline: tela===t.id ? "1px solid " + T.a1+"44" : "none", color: tela===t.id ? T.a1 : T.muted, transition:"all .2s", fontFamily:T.font, fontSize:10, fontWeight:tela===t.id?800:500, minWidth:54 }}>
              <span style={{ fontSize:20 }}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}
