import { useState } from "react";

const PERSONS   = ["Romantic interest","Friend","Client","Coworker","Ex"];
const GOALS     = ["Sound confident","Flirt","Follow up","Reconnect","Be professional","Set a boundary"];
const CONCERNS  = ["I sound needy","They seem cold","I don't know what to say","I'm overthinking","I want to make a good impression"];

const SPARKLES = [
  {x:2,y:4,s:11,o:0.8},{x:11,y:2,s:7,o:0.6},{x:22,y:8,s:13,o:0.85},
  {x:36,y:3,s:8,o:0.65},{x:50,y:1,s:10,o:0.7},{x:63,y:6,s:7,o:0.6},
  {x:74,y:2,s:12,o:0.8},{x:86,y:5,s:8,o:0.65},{x:95,y:2,s:10,o:0.75},
  {x:7,y:15,s:7,o:0.45},{x:29,y:20,s:9,o:0.5},{x:56,y:13,s:6,o:0.45},
  {x:80,y:17,s:11,o:0.55},{x:43,y:23,s:7,o:0.4},{x:91,y:19,s:8,o:0.5},
];

const TRANSFORMATIONS = [
  { before:"hey… just checking if you saw my message", after:"Hey! Just following up when you have a moment.", tone:"Confident", icon:"💎" },
  { before:"I guess if you're free maybe we can hang out sometime", after:"I'd love to see you. Let me know when you're free.", tone:"Warm", icon:"🌸" },
  { before:"Can you send me the report when you get a chance?", after:"Could you send me the report by tomorrow morning?", tone:"Professional", icon:"✨" },
];

function getMockResult(person, goal, concern) {
  const isRomantic = person==="Romantic interest" || person==="Ex";
  const isWork     = person==="Client" || person==="Coworker";
  const wantsFlirt = goal==="Flirt";

  return {
    read: person
      ? `They seem ${isRomantic?"selectively engaged — present but measured, likely keeping options open":"fairly engaged, though their responses suggest they're managing the interaction carefully"}. The conversation has ${isRomantic?"romantic potential but hasn't tipped either way yet":"a clear purpose, though the dynamic still needs to be established"}. Don't read too much into the pace — their energy is ${concern==="They seem cold"?"cooler than usual, which is worth noting":"reasonably warm given the context"}.`
      : "Paste a conversation and select context above to get your full read.",
    communicates: concern==="I sound needy"
      ? "Your last message came across as slightly eager — not a dealbreaker, but it's leaning into their frame instead of your own. The subtext reads as 'please respond' rather than 'I'm just checking in.' One small shift in phrasing changes everything."
      : concern==="I'm overthinking"
      ? "Your message actually lands better than you think. The overthinking is showing up more in your hesitation than in the text itself — which means you're already ahead of the problem."
      : "Your last message is neutral-to-warm. It invites a response without demanding one, which gives them space. The risk is it might read as slightly low-stakes — consider adding one specific detail to make it memorable.",
    strategy: goal==="Follow up"
      ? "Send one short, specific follow-up that references something concrete from your last exchange. Avoid re-asking the same question. Lead with a new angle — a thought, an update, or something lightly observational."
      : goal==="Reconnect"
      ? "Don't lead with 'hey stranger' energy. Instead, open with something current and real — a reference to something they'd appreciate, or a light callback to a shared memory. Make it feel like you thought of them specifically."
      : goal==="Set a boundary"
      ? "Be direct but warm. State what you need without over-explaining or apologizing for it. A single clear sentence beats three hedged ones. Confidence here isn't coldness — it's clarity."
      : isWork
      ? "Keep it brief and outcome-focused. One sentence on context, one on what you need, one on next step. Respect their time and they'll respect yours."
      : "Move the conversation forward with something light and specific. Give them something easy to respond to — a question, an observation, or a small reveal.",
    replies: {
      confident: isWork
        ? "Following up on this — happy to jump on a quick call this week to align. Let me know what works."
        : "I was thinking about that thing you said. Let's actually make plans — are you free this week?",
      warm: isWork
        ? "No rush at all — just wanted to make sure this didn't fall through the cracks. Let me know whenever you're ready."
        : "Hey, just wanted to check in. Hope things have been good on your end 🌙",
      third: wantsFlirt||isRomantic
        ? "Okay so I keep thinking about that — you made it sound way more interesting than it probably is. Now I'm curious 😏"
        : isWork
        ? "Quick update on my end — would love your thoughts when you get a chance."
        : "Not going to pretend I wasn't a little curious how you've been. So — how have you been?",
      thirdLabel: wantsFlirt||isRomantic ? "Flirty" : "Professional",
      thirdIcon:  wantsFlirt||isRomantic ? "💋" : "🌟",
    },
  };
}

function Chip({ label, selected, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding:"7px 15px", borderRadius:50, fontSize:13, cursor:"pointer",
      border:"1.5px solid",
      borderColor: selected ? "rgba(188,128,232,0.7)" : "rgba(210,178,238,0.45)",
      background: selected ? "linear-gradient(135deg,#d080cc,#9f68c0)" : "rgba(255,252,255,0.62)",
      color: selected ? "#fff" : "#9a70aa",
      fontWeight: selected ? 700 : 400,
      boxShadow: selected ? "0 3px 14px rgba(178,98,222,0.42),0 0 0 2px rgba(222,170,255,0.28)" : "0 1px 5px rgba(178,128,215,0.13)",
      transition:"all 0.18s", backdropFilter:"blur(6px)", whiteSpace:"nowrap",
    }}>{label}</button>
  );
}

function ResultCard({ label, icon, children }) {
  return (
    <div style={{ background:"rgba(255,252,255,0.6)", borderRadius:16, padding:"14px 16px", border:"1.5px solid rgba(210,170,235,0.38)", boxShadow:"0 3px 16px rgba(178,120,210,0.11)" }}>
      <p style={{ margin:"0 0 7px", fontSize:10, fontWeight:700, color:"#b070c0", letterSpacing:"0.1em", display:"flex", alignItems:"center", gap:6 }}>
        <span>{icon}</span>{label}
      </p>
      {children}
    </div>
  );
}

function ReplyCard({ icon, label, text, onCopy, copied }) {
  return (
    <div style={{ background:"linear-gradient(135deg,rgba(248,240,255,0.72),rgba(240,235,255,0.6))", borderRadius:13, padding:"11px 14px", border:"1.5px solid rgba(205,168,240,0.35)", boxShadow:"0 2px 10px rgba(178,120,210,0.1)" }}>
      <p style={{ margin:"0 0 5px", fontSize:11, fontWeight:700, color:"#a070b8", display:"flex", alignItems:"center", gap:5 }}><span>{icon}</span>{label}</p>
      <p style={{ margin:"0 0 8px", fontSize:13, color:"#7a5888", lineHeight:1.58 }}>{text}</p>
      <button onClick={onCopy} style={{ background:"transparent", border:"none", fontSize:11, color:copied?"#9ab87a":"#b070c0", cursor:"pointer", padding:0, fontFamily:"inherit" }}>
        {copied?"✓ Copied!":"⎘ Copy"}
      </button>
    </div>
  );
}

export default function App() {
  const [conv,    setConv]    = useState("");
  const [person,  setPerson]  = useState(null);
  const [goal,    setGoal]    = useState(null);
  const [concern, setConcern] = useState(null);
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied,  setCopied]  = useState(null);

  const toggle = (val, setter, current) => setter(current===val ? null : val);

  const reveal = async () => {
    if (!conv.trim()) return;
    setLoading(true);
    setResult(null);
    await new Promise(r => setTimeout(r, 1800));
    setResult(getMockResult(person, goal, concern));
    setLoading(false);
  };

  const copy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2200);
  };

  return (
    <div style={{ minHeight:"100vh", fontFamily:"'Georgia', serif", position:"relative", overflowX:"hidden",
      background:"linear-gradient(158deg,#e0cbf5 0%,#ecdaf2 18%,#dccef8 36%,#d9ccf5 54%,#e3d6fa 72%,#f0d8f0 100%)" }}>

      <div style={{ position:"fixed", inset:0, zIndex:0, background:"linear-gradient(180deg,#be9ee5 0%,#d8b2ec 11%,#eecae8 27%,#f5dbf0 50%,#fdf0f8 100%)", opacity:0.9 }} />
      <div style={{ position:"fixed", top:0, left:0, right:0, height:"60%", zIndex:1, pointerEvents:"none",
        background:`radial-gradient(ellipse 84% 56% at 50% 0%,rgba(193,151,244,0.56) 0%,transparent 70%),
                    radial-gradient(ellipse 58% 44% at 13% 22%,rgba(255,192,230,0.44) 0%,transparent 60%),
                    radial-gradient(ellipse 58% 44% at 84% 10%,rgba(172,192,255,0.34) 0%,transparent 60%)` }} />
      <div style={{ position:"fixed", top:"-13vw", left:"50%", transform:"translateX(-50%)", width:"90vw", maxWidth:1150, height:"52vw", maxHeight:530, borderRadius:"50%", zIndex:2, pointerEvents:"none",
        boxShadow:`0 0 0 8px rgba(255,98,98,0.12),0 0 0 18px rgba(255,163,78,0.10),0 0 0 28px rgba(255,222,78,0.09),0 0 0 38px rgba(98,222,98,0.08),0 0 0 48px rgba(78,163,255,0.09),0 0 0 58px rgba(163,98,255,0.10)`,
        filter:"blur(2.5px)", opacity:0.74 }} />
      {SPARKLES.map((s,i)=>(
        <div key={i} style={{ position:"fixed", left:`${s.x}%`, top:`${s.y}%`, zIndex:3, fontSize:s.s, opacity:s.o, color:"rgba(255,255,255,0.92)", pointerEvents:"none", textShadow:"0 0 8px rgba(222,178,255,0.95)" }}>✦</div>
      ))}
      <div style={{ position:"fixed", left:0, top:"7%", width:"min(17vw,210px)", zIndex:4, pointerEvents:"none", opacity:0.22 }}>
        <div style={{ fontSize:"min(17vw,120px)", textAlign:"center", filter:"blur(1.5px)" }}>🏰</div>
      </div>
      <div style={{ position:"fixed", right:0, top:"4%", width:"min(18vw,230px)", zIndex:4, pointerEvents:"none", opacity:0.22 }}>
        <div style={{ fontSize:"min(18vw,130px)", textAlign:"center", filter:"blur(1.5px)" }}>🦄</div>
      </div>

      <div style={{ position:"relative", zIndex:10 }}>
        <nav style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"20px clamp(20px,4vw,64px)", flexWrap:"wrap", gap:12 }}>
          <div>
            <div style={{ fontSize:"clamp(22px,2.4vw,29px)", fontWeight:700, fontStyle:"italic", color:"#fff", textShadow:"0 2px 14px rgba(158,98,222,0.72),0 0 40px rgba(222,158,255,0.42)", letterSpacing:"-0.4px" }}>TextElixir ✦</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.74)", letterSpacing:"0.05em", marginTop:2 }}>Transform your texts. Elevate your energy.</div>
          </div>
          <div style={{ display:"flex", gap:"clamp(14px,2.4vw,30px)", fontSize:14, color:"rgba(255,255,255,0.88)" }}>
            {["Home","How It Works","Examples","Premium","About"].map(n=>(<span key={n} style={{ cursor:"pointer" }}>{n}</span>))}
          </div>
          <button style={{ background:"linear-gradient(135deg,rgba(255,255,255,0.32),rgba(255,255,255,0.13))", backdropFilter:"blur(10px)", color:"#fff", border:"1px solid rgba(255,255,255,0.56)", borderRadius:50, padding:"9px 24px", fontSize:13, fontWeight:600, cursor:"pointer", boxShadow:"0 4px 18px rgba(158,98,222,0.32)" }}>✦ Upgrade</button>
        </nav>

        <div style={{ textAlign:"center", padding:"clamp(18px,2.8vw,34px) 20px 14px" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(255,255,255,0.22)", backdropFilter:"blur(10px)", borderRadius:50, padding:"6px 18px", fontSize:11, color:"rgba(255,255,255,0.9)", marginBottom:18, border:"1px solid rgba(255,255,255,0.38)", letterSpacing:"0.08em", fontWeight:600 }}>
            ✦ AI-POWERED CONVERSATION INTELLIGENCE
          </div>
          <h1 style={{ fontSize:"clamp(38px,5.2vw,64px)", fontWeight:800, fontStyle:"italic", color:"#fff", lineHeight:1.1, margin:"0 0 10px", textShadow:"0 2px 24px rgba(158,98,222,0.56),0 0 68px rgba(222,158,255,0.38)" }}>
            Know what to say next. ✦</h1>
          <p style={{ fontSize:"clamp(15px,1.6vw,19px)", color:"rgba(255,255,255,0.9)", fontStyle:"italic", textShadow:"0 1px 8px rgba(158,98,202,0.42)", margin:0 }}>
            Paste your conversation and get the perfect reply.</p>
        </div>

        <div style={{ maxWidth:1140, margin:"clamp(16px,2.4vw,28px) auto 0", padding:"0 clamp(14px,2.8vw,38px)" }}>
          <div style={{ background:"linear-gradient(145deg,rgba(255,252,255,0.77),rgba(248,240,255,0.70))", backdropFilter:"blur(28px)", borderRadius:32, border:"1.5px solid rgba(255,255,255,0.80)", boxShadow:"0 8px 56px rgba(178,118,242,0.28),inset 0 2px 0 rgba(255,255,255,0.84),inset 0 -2px 0 rgba(198,158,242,0.22)", padding:"clamp(16px,2.4vw,30px)" }}>
            <div style={{ textAlign:"center", marginBottom:18 }}>
              <span style={{ fontSize:11, letterSpacing:"0.18em", color:"#c090d0", fontWeight:600 }}>✦ ─────────────── ✦ ─────────────── ✦</span>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", borderBottom:"1px solid rgba(218,178,238,0.32)", marginBottom:0 }}>
              {["1. PASTE YOUR CONVERSATION","2. CONTEXT","3. YOUR RESULTS"].map((h,i)=>(
                <div key={i} style={{ padding:"0 0 10px clamp(4px,1.2vw,16px)", fontSize:10, fontWeight:700, color:"#b070c0", letterSpacing:"0.12em", borderRight:i<2?"1px solid rgba(218,178,238,0.28)":"none" }}>{h}</div>
              ))}
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"clamp(10px,1.8vw,24px)", paddingTop:18 }}>
              <div style={{ display:"flex", flexDirection:"column", gap:10, borderRight:"1px solid rgba(218,178,238,0.28)", paddingRight:"clamp(8px,1.4vw,18px)" }}>
                <textarea value={conv} onChange={e=>setConv(e.target.value)} maxLength={4000}
                  placeholder={`Paste your recent messages here...\n\nExample:\nThem: Hey, good to hear from you!\nMe: Yeah, been meaning to reach out.\nThem: Pretty good, busy as always haha\nMe: Ha same. We should catch up sometime`}
                  style={{ flex:1, minHeight:260, background:"rgba(255,252,255,0.64)", border:"1.5px solid rgba(210,168,238,0.56)", borderRadius:18, padding:"14px 16px", fontSize:13.5, color:"#7a5888", resize:"none", fontFamily:"inherit", outline:"none", lineHeight:1.68, boxSizing:"border-box", backdropFilter:"blur(6px)", boxShadow:"inset 0 2px 8px rgba(178,128,215,0.1)" }} />
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:11.5, color:"#c0a0d0" }}>
                  <span>🔒 We respect your privacy.</span>
                  <span>{conv.length} / 4000</span>
                </div>
                <button onClick={reveal} disabled={loading||!conv.trim()} style={{
                  background:conv.trim()?"linear-gradient(135deg,#ca6ec8,#8758bc)":"rgba(198,168,228,0.38)",
                  color:"#fff", border:"none", borderRadius:50, padding:"15px 0", fontSize:15, fontWeight:700,
                  cursor:conv.trim()?"pointer":"default",
                  boxShadow:conv.trim()?"0 6px 26px rgba(158,78,215,0.48),inset 0 1px 0 rgba(255,255,255,0.32)":"none",
                  transition:"all 0.22s", letterSpacing:"0.03em",
                }}>
                  {loading ? "✨ Reading your messages…" : "✨ Reveal My Next Message"}
                </button>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:18, borderRight:"1px solid rgba(218,178,238,0.28)", paddingRight:"clamp(8px,1.4vw,18px)" }}>
                {[
                  { label:"Who is this person?", items:PERSONS,  val:person,  set:setPerson  },
                  { label:"What do you want?",   items:GOALS,    val:goal,    set:setGoal    },
                  { label:"What's your concern?",items:CONCERNS, val:concern, set:setConcern },
                ].map(({ label, items, val, set })=>(
                  <div key={label}>
                    <p style={{ margin:"0 0 9px", fontSize:12.5, fontWeight:600, color:"#9a70b0" }}>{label}</p>
                    <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
                      {items.map(it=>(<Chip key={it} label={it} selected={val===it} onClick={()=>toggle(it,set,val)} />))}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:11 }}>
                {!result && !loading && (
                  <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:12, color:"#c0a0d0", minHeight:280 }}>
                    <span style={{ fontSize:40, opacity:0.35 }}>🪄</span>
                    <p style={{ fontSize:13, textAlign:"center", fontStyle:"italic", opacity:0.8, lineHeight:1.6 }}>Paste your conversation<br/>and click Reveal to see your results.</p>
                  </div>
                )}
                {loading && (
                  <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:12, color:"#c0a0d0", minHeight:280 }}>
                    <span style={{ fontSize:32, animation:"sparkle 1.1s infinite" }}>✦</span>
                    <p style={{ fontSize:13, fontStyle:"italic" }}>Reading between the lines…</p>
                  </div>
                )}
                {result && (<>
                  <ResultCard label="A. CONVERSATION READ" icon="💜">
                    <p style={{ margin:0, fontSize:12.5, color:"#7a5888", lineHeight:1.6 }}>{result.read}</p>
                  </ResultCard>
                  <ResultCard label="B. WHAT YOUR LAST MESSAGE COMMUNICATES" icon="🩷">
                    <p style={{ margin:0, fontSize:12.5, color:"#7a5888", lineHeight:1.6 }}>{result.communicates}</p>
                  </ResultCard>
                  <ResultCard label="C. SUGGESTED STRATEGY" icon="✦">
                    <p style={{ margin:0, fontSize:12.5, color:"#7a5888", lineHeight:1.6 }}>{result.strategy}</p>
                  </ResultCard>
                  <ResultCard label="D. YOUR NEXT MESSAGE OPTIONS" icon="💌">
                    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                      <ReplyCard icon="💎" label="Confident" text={result.replies.confident} onCopy={()=>copy(result.replies.confident,"confident")} copied={copied==="confident"} />
                      <ReplyCard icon="🌸" label="Warm" text={result.replies.warm} onCopy={()=>copy(result.replies.warm,"warm")} copied={copied==="warm"} />
                      <ReplyCard icon={result.replies.thirdIcon} label={result.replies.thirdLabel} text={result.replies.third} onCopy={()=>copy(result.replies.third,"third")} copied={copied==="third"} />
                    </div>
                  </ResultCard>
                </>)}
              </div>
            </div>
            <div style={{ textAlign:"center", marginTop:18 }}>
              <span style={{ fontSize:11, letterSpacing:"0.18em", color:"#c090d0", fontWeight:600 }}>✦ ─────────────── ✦ ─────────────── ✦</span>
            </div>
          </div>
        </div>

        <div style={{ maxWidth:980, margin:"26px auto 0", padding:"0 clamp(14px,2.8vw,38px)" }}>
          <div style={{ background:"rgba(255,255,255,0.46)", backdropFilter:"blur(18px)", borderRadius:60, border:"1px solid rgba(255,255,255,0.66)", boxShadow:"0 4px 22px rgba(178,118,228,0.16)", padding:"14px clamp(14px,2.5vw,36px)", display:"flex", justifyContent:"space-around", alignItems:"center", flexWrap:"wrap", gap:14 }}>
            {[["💎","AI-Powered","Advanced language model"],["🔒","Privacy First","Your data stays private"],["⚡","Instant Results","In seconds, not minutes"],["📱","Works Anywhere","Web, mobile, everywhere"]].map(([ic,ti,su],i,arr)=>(
              <div key={i} style={{ display:"flex", alignItems:"center", gap:10 }}>
                <span style={{ fontSize:22 }}>{ic}</span>
                <div>
                  <div style={{ fontSize:13, fontWeight:700, color:"#8a5898" }}>{ti}</div>
                  <div style={{ fontSize:11, color:"#b090c0" }}>{su}</div>
                </div>
                {i<arr.length-1 && <div style={{ width:1, height:34, background:"rgba(198,158,232,0.32)", marginLeft:14 }} />}
              </div>
            ))}
          </div>
        </div>

        <div style={{ maxWidth:1140, margin:"54px auto 0", padding:"0 clamp(14px,2.8vw,38px)", textAlign:"center" }}>
          <h2 style={{ fontSize:"clamp(22px,2.4vw,30px)", fontWeight:700, color:"#9050a8", margin:"0 0 6px" }}>See real transformations ✨</h2>
          <p style={{ fontSize:15, color:"#b090c0", margin:"0 0 26px", fontStyle:"italic" }}>Real examples, real results.</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:18 }}>
            {TRANSFORMATIONS.map((t,i)=>(
              <div key={i} style={{ background:"rgba(255,252,255,0.66)", backdropFilter:"blur(18px)", borderRadius:22, padding:24, border:"1.5px solid rgba(222,188,248,0.44)", boxShadow:"0 4px 22px rgba(178,118,215,0.14)" }}>
                <div style={{ display:"flex", gap:14, alignItems:"flex-start" }}>
                  <div style={{ flex:1 }}>
                    <p style={{ margin:"0 0 6px", fontSize:10, fontWeight:800, color:"#c090cc", letterSpacing:"0.1em" }}>BEFORE</p>
                    <p style={{ margin:0, fontSize:13.5, color:"#a080b0", fontStyle:"italic", lineHeight:1.55 }}>{t.before}</p>
                  </div>
                  <span style={{ color:"#c090cc", fontSize:19, flexShrink:0, marginTop:13 }}>→</span>
                  <div style={{ flex:1 }}>
                    <p style={{ margin:"0 0 6px", fontSize:10, fontWeight:800, color:"#9060b8", letterSpacing:"0.1em" }}>AFTER</p>
                    <p style={{ margin:0, fontSize:13.5, color:"#7a5888", lineHeight:1.55 }}>{t.after}</p>
                  </div>
                </div>
                <div style={{ marginTop:13, textAlign:"center" }}>
                  <span style={{ fontSize:12, color:"#b070c0", background:"rgba(210,168,242,0.28)", padding:"5px 15px", borderRadius:50, border:"1px solid rgba(198,158,232,0.32)" }}>{t.icon} {t.tone}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <footer style={{ textAlign:"center", padding:"60px clamp(14px,2.8vw,38px) 40px", marginTop:54 }}>
          <div style={{ position:"relative", maxWidth:1140, margin:"0 auto" }}>
            <div style={{ position:"absolute", left:0, bottom:0, pointerEvents:"none", opacity:0.42, fontSize:"clamp(52px,6vw,84px)", filter:"drop-shadow(0 4px 14px rgba(198,148,232,0.52))" }}>💄</div>
            <div style={{ position:"absolute", right:0, bottom:0, pointerEvents:"none", opacity:0.42, fontSize:"clamp(52px,6vw,84px)", filter:"drop-shadow(0 4px 14px rgba(198,148,232,0.52))" }}>🌸</div>
            <div style={{ background:"linear-gradient(135deg,rgba(218,178,248,0.40),rgba(198,158,238,0.30))", backdropFilter:"blur(18px)", borderRadius:30, padding:"44px clamp(18px,4vw,52px)", maxWidth:630, margin:"0 auto", border:"1.5px solid rgba(232,196,252,0.54)", boxShadow:"0 8px 44px rgba(178,118,228,0.22)" }}>
              <p style={{ fontSize:"clamp(19px,2.3vw,27px)", fontWeight:700, fontStyle:"italic", background:"linear-gradient(135deg,#b058b8,#7e46b8)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", margin:"0 0 7px", lineHeight:1.4 }}>"Your words shape your world.</p>
              <p style={{ fontSize:"clamp(19px,2.3vw,27px)", fontWeight:700, fontStyle:"italic", background:"linear-gradient(135deg,#b058b8,#7e46b8)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", margin:"0 0 28px", lineHeight:1.4 }}>Make them unforgettable."</p>
              <button onClick={()=>window.scrollTo({top:0,behavior:"smooth"})} style={{ background:"linear-gradient(135deg,#ca6ec8,#8658bc)", color:"#fff", border:"none", borderRadius:50, padding:"16px 42px", fontSize:16, fontWeight:700, cursor:"pointer", boxShadow:"0 6px 26px rgba(158,78,215,0.5),inset 0 1px 0 rgba(255,255,255,0.32)", letterSpacing:"0.03em" }}>✦ Start Transforming</button>
            </div>
          </div>
          <p style={{ marginTop:32, fontSize:12.5, color:"rgba(168,128,204,0.76)" }}>© 2025 TextElixir · AI Reply Generator · Know What to Say Next</p>
        </footer>
      </div>

      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        @keyframes sparkle{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.28;transform:scale(0.72)}}
        button:hover:not(:disabled){filter:brightness(1.07);transform:translateY(-1px);}
        button:active:not(:disabled){transform:translateY(0);}
        textarea:focus{border-color:rgba(188,128,232,0.74)!important;box-shadow:0 0 0 3px rgba(188,128,232,0.16),inset 0 2px 8px rgba(178,128,215,0.1)!important;}
        ::placeholder{color:#c2aad4;}
        ::-webkit-scrollbar{width:6px;}
        ::-webkit-scrollbar-thumb{background:rgba(178,128,215,0.42);border-radius:10px;}
        html{scroll-behavior:smooth;}
      `}</style>
    </div>
  );
}git add .
git commit -m "screenshot upload + mobile nav"
git push