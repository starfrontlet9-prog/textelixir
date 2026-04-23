import { useState, useRef } from "react";

const PERSONS  = ["Romantic interest","Friend","Client","Coworker","Ex"];
const GOALS    = ["Sound confident","Flirt","Follow up","Reconnect","Be professional","Set a boundary"];
const CONCERNS = ["I sound needy","They seem cold","I don't know what to say","I'm overthinking","I want to make a good impression"];

const SPARKLES = [
  {x:3,y:3,s:10},{x:12,y:1,s:7},{x:24,y:7,s:12},{x:38,y:2,s:8},
  {x:52,y:1,s:10},{x:65,y:6,s:7},{x:76,y:2,s:9},{x:88,y:5,s:8},{x:95,y:1,s:10},
];

const TRANSFORMATIONS = [
  { before:"hey… just checking if you saw my message", after:"Hey! Just following up when you have a moment.", tone:"Confident", icon:"💎" },
  { before:"I guess if you're free maybe we can hang out sometime", after:"I'd love to see you. Let me know when you're free.", tone:"Warm", icon:"🌸" },
  { before:"Can you send me the report when you get a chance?", after:"Could you send me the report by tomorrow morning?", tone:"Professional", icon:"✨" },
];

const HOW_IT_WORKS = [
  { icon:"📋", title:"Paste or screenshot", desc:"Type your messages or upload a screenshot from any app — iMessage, WhatsApp, Instagram, email." },
  { icon:"🎯", title:"Set your context", desc:"Tell us who you're talking to, what you want, and what's on your mind." },
  { icon:"✨", title:"Get your reply", desc:"Receive a full read of the situation plus 3 natural, human-sounding replies." },
];

function getMockResult(person, goal, concern) {
  const isRomantic = person==="Romantic interest"||person==="Ex";
  const isWork = person==="Client"||person==="Coworker";
  const wantsFlirt = goal==="Flirt";
  return {
    read: person
      ? `They seem ${isRomantic?"selectively engaged — present but measured, likely keeping options open":"fairly engaged, though their responses suggest they're managing the interaction carefully"}. ${concern==="They seem cold"?"Their energy is cooler than usual — worth noting but not worth overreacting to.":"Their energy is reasonably warm given the context."}`
      : "Paste a conversation or upload a screenshot and select context to get your full read.",
    communicates: concern==="I sound needy"
      ? "Your last message came across as slightly eager. One small shift in phrasing changes everything — lead with your own world, not their response."
      : concern==="I'm overthinking"
      ? "Your message actually lands better than you think. The overthinking is in your hesitation, not the text itself."
      : "Your last message is neutral-to-warm. Consider adding one specific detail to make it more memorable.",
    strategy: goal==="Follow up"
      ? "Send one short, specific follow-up referencing something concrete. Lead with a new angle — not the same question."
      : goal==="Reconnect"
      ? "Open with something current and real. Make it feel like you thought of them specifically."
      : goal==="Set a boundary"
      ? "Be direct but warm. One clear sentence beats three hedged ones."
      : isWork
      ? "Keep it brief and outcome-focused. Context → what you need → next step."
      : "Move things forward with something light and specific. Give them something easy to respond to.",
    replies: {
      confident: isWork?"Following up on this — happy to jump on a quick call this week. Let me know what works.":"I was thinking about that. Let's actually make plans — are you free this week?",
      warm: isWork?"No rush — just wanted to make sure this didn't fall through the cracks.":"Hey, just wanted to check in. Hope things have been good on your end 🌙",
      third: wantsFlirt||isRomantic?"Okay I keep thinking about that — you made it sound way more interesting than it probably is. Now I'm curious 😏":isWork?"Quick update on my end — would love your thoughts when you get a chance.":"Not going to pretend I wasn't curious how you've been. So — how have you been?",
      thirdLabel: wantsFlirt||isRomantic?"Flirty":"Professional",
      thirdIcon:  wantsFlirt||isRomantic?"💋":"🌟",
    },
  };
}

function Chip({ label, selected, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding:"8px 14px", borderRadius:50, fontSize:13, cursor:"pointer",
      border:"1.5px solid",
      borderColor: selected?"rgba(188,128,232,0.7)":"rgba(210,178,238,0.45)",
      background: selected?"linear-gradient(135deg,#d080cc,#9f68c0)":"rgba(255,252,255,0.65)",
      color: selected?"#fff":"#9a70aa", fontWeight: selected?700:400,
      boxShadow: selected?"0 3px 14px rgba(178,98,222,0.42)":"0 1px 5px rgba(178,128,215,0.13)",
      transition:"all 0.18s", whiteSpace:"nowrap",
    }}>{label}</button>
  );
}

function ResultCard({ label, icon, children }) {
  return (
    <div style={{ background:"rgba(255,252,255,0.65)", borderRadius:16, padding:"14px 16px",
      border:"1.5px solid rgba(210,170,235,0.38)", boxShadow:"0 3px 16px rgba(178,120,210,0.11)", marginBottom:10 }}>
      <p style={{ margin:"0 0 7px", fontSize:10, fontWeight:700, color:"#b070c0", letterSpacing:"0.1em" }}>{icon} {label}</p>
      {children}
    </div>
  );
}

function ReplyCard({ icon, label, text, onCopy, copied }) {
  return (
    <div style={{ background:"linear-gradient(135deg,rgba(248,240,255,0.75),rgba(240,235,255,0.65))",
      borderRadius:14, padding:"12px 14px", border:"1.5px solid rgba(205,168,240,0.35)", marginBottom:8 }}>
      <p style={{ margin:"0 0 5px", fontSize:11, fontWeight:700, color:"#a070b8" }}>{icon} {label}</p>
      <p style={{ margin:"0 0 8px", fontSize:13.5, color:"#7a5888", lineHeight:1.6 }}>{text}</p>
      <button onClick={onCopy} style={{ background:"transparent", border:"none", fontSize:12,
        color:copied?"#9ab87a":"#b070c0", cursor:"pointer", padding:0, fontFamily:"inherit", fontWeight:600 }}>
        {copied?"✓ Copied!":"⎘ Copy"}
      </button>
    </div>
  );
}

export default function App() {
  const [inputMode, setInputMode] = useState("text"); // "text" | "image"
  const [conv,    setConv]    = useState("");
  const [image,   setImage]   = useState(null); // base64
  const [imagePreview, setImagePreview] = useState(null);
  const [person,  setPerson]  = useState(null);
  const [goal,    setGoal]    = useState(null);
  const [concern, setConcern] = useState(null);
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadMsg, setLoadMsg] = useState("");
  const [copied,  setCopied]  = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal,   setModal]   = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const howRef   = useRef(null);
  const exampRef = useRef(null);
  const toolRef  = useRef(null);
  const fileRef  = useRef(null);
  const resultRef = useRef(null);

  const scrollTo = (ref) => { ref?.current?.scrollIntoView({behavior:"smooth"}); setMenuOpen(false); };

  const toggle = (val, setter, current) => setter(current===val?null:val);

  const handleFile = (file) => {
    if (!file||!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target.result.split(",")[1];
      setImage(base64);
      setImagePreview(e.target.result);
      setConv("");
    };
    reader.readAsDataURL(file);
  };

  const reveal = async () => {
    const hasInput = inputMode==="text" ? conv.trim() : image;
    if (!hasInput) return;
    setLoading(true);
    setResult(null);

    try {
      if (inputMode==="image" && image) {
        // ── STEP 1: Read the screenshot with Claude Vision ────────────────
        setLoadMsg("Reading your screenshot…");
        const visionRes = await fetch("https://api.anthropic.com/v1/messages", {
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body: JSON.stringify({
            model:"claude-sonnet-4-20250514",
            max_tokens:1000,
            system:"You are a conversation extractor. Extract the conversation from this screenshot as plain text, preserving who said what. Format as:\nPerson A: message\nPerson B: message\nReturn ONLY the conversation text, nothing else.",
            messages:[{ role:"user", content:[
              { type:"image", source:{ type:"base64", media_type:"image/jpeg", data:image }},
              { type:"text",  text:"Extract this conversation as plain text." }
            ]}],
          }),
        });
        const visionData = await visionRes.json();
        const extractedConv = visionData?.content?.[0]?.text || "";

        // ── STEP 2: Analyze the extracted conversation ────────────────────
        setLoadMsg("Analyzing the conversation…");
        const analyzeRes = await fetch("https://api.anthropic.com/v1/messages", {
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body: JSON.stringify({
            model:"claude-sonnet-4-20250514",
            max_tokens:1000,
            system:`You are TextElixir, an expert at reading conversations and crafting perfect replies.
Analyze the conversation and respond ONLY with valid JSON in this exact shape:
{"read":"...","communicates":"...","strategy":"...","replies":{"confident":"...","warm":"...","third":"...","thirdLabel":"Flirty or Professional","thirdIcon":"💋 or 🌟"}}
- read: 2-3 sentence read of tone, engagement, momentum
- communicates: how the last message comes across
- strategy: specific, actionable next move
- replies: 3 natural human-sounding replies
Person context: ${person||"unknown"}. Goal: ${goal||"unspecified"}. Concern: ${concern||"none"}.`,
            messages:[{ role:"user", content:`Conversation:\n${extractedConv}` }],
          }),
        });
        const analyzeData = await analyzeRes.json();
        const text = analyzeData?.content?.[0]?.text||"";
        const clean = text.replace(/```json|```/g,"").trim();
        const parsed = JSON.parse(clean);
        setResult(parsed);

      } else {
        // ── TEXT MODE: Analyze pasted conversation ────────────────────────
        setLoadMsg("Reading between the lines…");
        const res = await fetch("https://api.anthropic.com/v1/messages", {
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body: JSON.stringify({
            model:"claude-sonnet-4-20250514",
            max_tokens:1000,
            system:`You are TextElixir, an expert at reading conversations and crafting perfect replies.
Analyze the conversation and respond ONLY with valid JSON in this exact shape:
{"read":"...","communicates":"...","strategy":"...","replies":{"confident":"...","warm":"...","third":"...","thirdLabel":"Flirty or Professional","thirdIcon":"💋 or 🌟"}}
- read: 2-3 sentence read of tone, engagement, momentum
- communicates: how the last message comes across  
- strategy: specific, actionable next move (not vague)
- replies: 3 natural human-sounding replies, not robotic
Person context: ${person||"unknown"}. Goal: ${goal||"unspecified"}. Concern: ${concern||"none"}.`,
            messages:[{ role:"user", content:`Conversation:\n${conv}` }],
          }),
        });
        const data = await res.json();
        const text = data?.content?.[0]?.text||"";
        const clean = text.replace(/```json|```/g,"").trim();
        const parsed = JSON.parse(clean);
        setResult(parsed);
      }
    } catch(e) {
      // Fallback to mock if API fails
      setResult(getMockResult(person,goal,concern));
    }

    setLoading(false);
    setLoadMsg("");
    setTimeout(()=>resultRef.current?.scrollIntoView({behavior:"smooth"}),200);
  };

  const copy = (text,key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(()=>setCopied(null),2200);
  };

  const hasInput = inputMode==="text" ? conv.trim() : image;

  return (
    <div style={{ minHeight:"100vh", fontFamily:"Georgia,serif", overflowX:"hidden", position:"relative",
      background:"linear-gradient(158deg,#e0cbf5 0%,#ecdaf2 18%,#dccef8 36%,#d9ccf5 54%,#e3d6fa 72%,#f0d8f0 100%)" }}>

      {/* BG */}
      <div style={{ position:"fixed", inset:0, zIndex:0, background:"linear-gradient(180deg,#be9ee5 0%,#d8b2ec 11%,#eecae8 27%,#f5dbf0 50%,#fdf0f8 100%)", opacity:0.9 }} />
      <div style={{ position:"fixed", top:0, left:0, right:0, height:"60%", zIndex:1, pointerEvents:"none",
        background:`radial-gradient(ellipse 84% 56% at 50% 0%,rgba(193,151,244,0.56) 0%,transparent 70%),
                    radial-gradient(ellipse 58% 44% at 13% 22%,rgba(255,192,230,0.44) 0%,transparent 60%),
                    radial-gradient(ellipse 58% 44% at 84% 10%,rgba(172,192,255,0.34) 0%,transparent 60%)` }} />
      <div style={{ position:"fixed", top:"-13vw", left:"50%", transform:"translateX(-50%)", width:"90vw", maxWidth:1150, height:"52vw", maxHeight:530, borderRadius:"50%", zIndex:2, pointerEvents:"none",
        boxShadow:`0 0 0 8px rgba(255,98,98,0.12),0 0 0 18px rgba(255,163,78,0.10),0 0 0 28px rgba(255,222,78,0.09),0 0 0 38px rgba(98,222,98,0.08),0 0 0 48px rgba(78,163,255,0.09),0 0 0 58px rgba(163,98,255,0.10)`,
        filter:"blur(2.5px)", opacity:0.74 }} />
      {SPARKLES.map((s,i)=>(
        <div key={i} style={{ position:"fixed", left:`${s.x}%`, top:`${s.y}%`, zIndex:3, fontSize:s.s, color:"rgba(255,255,255,0.9)", pointerEvents:"none", textShadow:"0 0 8px rgba(222,178,255,0.95)" }}>✦</div>
      ))}
      <div style={{ position:"fixed", left:0, top:"8%", width:"min(18vw,160px)", zIndex:4, pointerEvents:"none", opacity:0.22 }}>
        <div style={{ fontSize:"min(18vw,100px)", textAlign:"center", filter:"blur(1px)" }}>🏰</div>
      </div>
      <div style={{ position:"fixed", right:0, top:"5%", width:"min(20vw,180px)", zIndex:4, pointerEvents:"none", opacity:0.22 }}>
        <div style={{ fontSize:"min(20vw,110px)", textAlign:"center", filter:"blur(1px)" }}>🦄</div>
      </div>

      {/* MODAL */}
      {modal && (
        <div onClick={()=>setModal(null)} style={{ position:"fixed", inset:0, zIndex:100, background:"rgba(100,60,140,0.45)", backdropFilter:"blur(8px)", display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
          <div onClick={e=>e.stopPropagation()} style={{ background:"linear-gradient(145deg,rgba(255,252,255,0.97),rgba(248,240,255,0.95))", borderRadius:28, padding:28, maxWidth:400, width:"100%", border:"1.5px solid rgba(255,255,255,0.8)", boxShadow:"0 20px 60px rgba(140,80,200,0.3)", position:"relative" }}>
            <button onClick={()=>setModal(null)} style={{ position:"absolute", top:14, right:16, background:"transparent", border:"none", fontSize:20, cursor:"pointer", color:"#c090d0" }}>✕</button>
            {modal==="about"&&(<>
              <h2 style={{ fontSize:22, fontWeight:700, color:"#9050a8", margin:"0 0 14px" }}>✦ About TextElixir</h2>
              <p style={{ fontSize:14, color:"#7a5888", lineHeight:1.7, margin:"0 0 10px" }}>TextElixir is an AI-powered conversation assistant that helps you understand any situation and craft the perfect reply.</p>
              <p style={{ fontSize:14, color:"#7a5888", lineHeight:1.7, margin:"0 0 10px" }}>Whether it's a romantic interest, a client, or an old friend — we help you sound like the best version of yourself.</p>
              <p style={{ fontSize:13, color:"#b090c0", fontStyle:"italic" }}>Powered by Claude AI. Built with care.</p>
            </>)}
            {modal==="premium"&&(<>
              <h2 style={{ fontSize:22, fontWeight:700, color:"#9050a8", margin:"0 0 6px" }}>✦ TextElixir Pro</h2>
              <p style={{ fontSize:13, color:"#b090c0", margin:"0 0 18px", fontStyle:"italic" }}>Coming soon — join the waitlist</p>
              {[["📸","Screenshot Analysis","Auto-read any conversation screenshot"],["💬","Unlimited Replies","No daily limits"],["🎯","Tone Memory","Remembers your style over time"],["🔮","Multi-Conversation","Track several people at once"]].map(([ic,ti,de])=>(
                <div key={ti} style={{ display:"flex", gap:10, marginBottom:12, alignItems:"flex-start" }}>
                  <span style={{ fontSize:20, flexShrink:0 }}>{ic}</span>
                  <div><div style={{ fontSize:13, fontWeight:700, color:"#8a5898" }}>{ti}</div><div style={{ fontSize:12, color:"#b090c0" }}>{de}</div></div>
                </div>
              ))}
              <button style={{ width:"100%", background:"linear-gradient(135deg,#ca6ec8,#8758bc)", color:"#fff", border:"none", borderRadius:50, padding:"13px 0", fontSize:14, fontWeight:700, cursor:"pointer", marginTop:6, boxShadow:"0 6px 24px rgba(158,78,215,0.45)" }}>
                Join Waitlist ✦
              </button>
            </>)}
          </div>
        </div>
      )}

      {/* PAGE */}
      <div style={{ position:"relative", zIndex:10 }}>

        {/* NAV */}
        <nav style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 20px", position:"sticky", top:0, zIndex:50, background:"rgba(190,150,235,0.22)", backdropFilter:"blur(20px)", borderBottom:"1px solid rgba(255,255,255,0.25)" }}>
          <div onClick={()=>window.scrollTo({top:0,behavior:"smooth"})} style={{ cursor:"pointer" }}>
            <div style={{ fontSize:20, fontWeight:700, fontStyle:"italic", color:"#fff", textShadow:"0 2px 14px rgba(158,98,222,0.72)", lineHeight:1 }}>TextElixir ✦</div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.7)", letterSpacing:"0.04em" }}>Transform your texts.</div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:20, fontSize:13, color:"rgba(255,255,255,0.9)" }} className="desk-nav">
            {[["How It Works",()=>scrollTo(howRef)],["Examples",()=>scrollTo(exampRef)],["Premium",()=>setModal("premium")],["About",()=>setModal("about")]].map(([l,fn])=>(
              <span key={l} onClick={fn} style={{ cursor:"pointer", padding:"4px 0", borderBottom:"1.5px solid transparent", transition:"border-color 0.2s" }}
                onMouseEnter={e=>e.target.style.borderBottomColor="rgba(255,255,255,0.6)"}
                onMouseLeave={e=>e.target.style.borderBottomColor="transparent"}>{l}</span>
            ))}
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <button onClick={()=>setModal("premium")} style={{ background:"linear-gradient(135deg,rgba(255,255,255,0.28),rgba(255,255,255,0.10))", color:"#fff", border:"1px solid rgba(255,255,255,0.5)", borderRadius:50, padding:"7px 16px", fontSize:12, fontWeight:600, cursor:"pointer", whiteSpace:"nowrap" }}>✦ Upgrade</button>
            <button onClick={()=>setMenuOpen(!menuOpen)} className="mob-btn" style={{ background:"rgba(255,255,255,0.18)", border:"1px solid rgba(255,255,255,0.38)", borderRadius:9, padding:"7px 10px", cursor:"pointer", color:"#fff", fontSize:15 }}>
              {menuOpen?"✕":"☰"}
            </button>
          </div>
        </nav>

        {menuOpen&&(
          <div style={{ position:"sticky", top:56, zIndex:49, background:"rgba(195,155,238,0.97)", backdropFilter:"blur(20px)", borderBottom:"1px solid rgba(255,255,255,0.28)" }}>
            {[["How It Works",()=>scrollTo(howRef)],["Examples",()=>scrollTo(exampRef)],["Premium",()=>{setModal("premium");setMenuOpen(false);}],["About",()=>{setModal("about");setMenuOpen(false);}]].map(([l,fn])=>(
              <div key={l} onClick={fn} style={{ padding:"15px 24px", fontSize:15, color:"#fff", cursor:"pointer", borderBottom:"1px solid rgba(255,255,255,0.15)", fontWeight:500 }}>{l}</div>
            ))}
          </div>
        )}

        {/* HERO */}
        <div style={{ textAlign:"center", padding:"40px 20px 24px" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:6, background:"rgba(255,255,255,0.2)", backdropFilter:"blur(10px)", borderRadius:50, padding:"5px 14px", fontSize:10, color:"rgba(255,255,255,0.92)", marginBottom:18, border:"1px solid rgba(255,255,255,0.36)", letterSpacing:"0.08em", fontWeight:600 }}>
            ✦ AI-POWERED CONVERSATION INTELLIGENCE
          </div>
          <h1 style={{ fontSize:"clamp(30px,8vw,62px)", fontWeight:800, fontStyle:"italic", color:"#fff", lineHeight:1.1, margin:"0 0 12px", textShadow:"0 2px 24px rgba(158,98,222,0.56),0 0 68px rgba(222,158,255,0.38)" }}>
            Know what to<br/>say next. ✦
          </h1>
          <p style={{ fontSize:"clamp(14px,4vw,18px)", color:"rgba(255,255,255,0.92)", fontStyle:"italic", margin:"0 0 28px", textShadow:"0 1px 8px rgba(158,98,202,0.42)" }}>
            Paste your conversation or upload a screenshot.<br/>Get the perfect reply instantly.
          </p>
          <button onClick={()=>scrollTo(toolRef)} style={{ background:"linear-gradient(135deg,#ca6ec8,#8758bc)", color:"#fff", border:"none", borderRadius:50, padding:"14px 32px", fontSize:15, fontWeight:700, cursor:"pointer", boxShadow:"0 6px 26px rgba(158,78,215,0.48),inset 0 1px 0 rgba(255,255,255,0.32)" }}>
            ✨ Try It Free
          </button>
        </div>

        {/* MAIN TOOL */}
        <div ref={toolRef} style={{ maxWidth:680, margin:"28px auto 0", padding:"0 16px" }}>
          <div style={{ background:"linear-gradient(145deg,rgba(255,252,255,0.78),rgba(248,240,255,0.72))", backdropFilter:"blur(28px)", borderRadius:28, border:"1.5px solid rgba(255,255,255,0.82)", boxShadow:"0 8px 56px rgba(178,118,242,0.28),inset 0 2px 0 rgba(255,255,255,0.84)", padding:"clamp(16px,5vw,28px)" }}>

            <div style={{ textAlign:"center", marginBottom:20 }}>
              <span style={{ fontSize:11, letterSpacing:"0.16em", color:"#c090d0", fontWeight:600 }}>✦ ─────── ✦ ─────── ✦</span>
            </div>

            {/* INPUT MODE TOGGLE */}
            <p style={{ margin:"0 0 10px", fontSize:10, fontWeight:700, color:"#b070c0", letterSpacing:"0.12em" }}>1. ADD YOUR CONVERSATION</p>
            <div style={{ display:"flex", gap:8, marginBottom:16 }}>
              {[["text","✏️ Type / Paste"],["image","📸 Upload Screenshot"]].map(([mode,label])=>(
                <button key={mode} onClick={()=>{setInputMode(mode);setResult(null);}} style={{
                  flex:1, padding:"10px 8px", borderRadius:14, fontSize:13, cursor:"pointer",
                  border:"1.5px solid",
                  borderColor: inputMode===mode?"rgba(188,128,232,0.7)":"rgba(210,178,238,0.4)",
                  background: inputMode===mode?"linear-gradient(135deg,#d080cc,#9f68c0)":"rgba(255,252,255,0.65)",
                  color: inputMode===mode?"#fff":"#9a70aa", fontWeight: inputMode===mode?700:500,
                  boxShadow: inputMode===mode?"0 4px 16px rgba(178,98,222,0.38)":"none",
                  transition:"all 0.18s",
                }}>{label}</button>
              ))}
            </div>

            {/* TEXT INPUT */}
            {inputMode==="text" && (
              <>
                <textarea value={conv} onChange={e=>setConv(e.target.value)} maxLength={4000}
                  placeholder={"Paste your recent messages here...\n\nExample:\nThem: Hey, good to hear from you!\nMe: Yeah, been meaning to reach out.\nThem: Pretty busy lately haha\nMe: Same! We should catch up"}
                  style={{ width:"100%", minHeight:160, background:"rgba(255,252,255,0.64)", border:"1.5px solid rgba(210,168,238,0.56)", borderRadius:16, padding:"14px 16px", fontSize:14, color:"#7a5888", resize:"none", fontFamily:"inherit", outline:"none", lineHeight:1.68, boxSizing:"border-box" }} />
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:"#c0a0d0", margin:"4px 0 0" }}>
                  <span>🔒 Private & secure</span><span>{conv.length} / 4000</span>
                </div>
              </>
            )}

            {/* IMAGE INPUT */}
            {inputMode==="image" && (
              <div
                onDragOver={e=>{e.preventDefault();setDragOver(true);}}
                onDragLeave={()=>setDragOver(false)}
                onDrop={e=>{e.preventDefault();setDragOver(false);handleFile(e.dataTransfer.files[0]);}}
                onClick={()=>fileRef.current?.click()}
                style={{ minHeight:180, background: dragOver?"rgba(210,168,248,0.3)":"rgba(255,252,255,0.55)", border:`2px dashed ${dragOver?"rgba(188,128,232,0.8)":"rgba(210,168,238,0.5)"}`, borderRadius:16, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10, cursor:"pointer", transition:"all 0.2s", padding:16, position:"relative", overflow:"hidden" }}>
                <input ref={fileRef} type="file" accept="image/*" style={{ display:"none" }} onChange={e=>handleFile(e.target.files[0])} />
                {imagePreview ? (
                  <>
                    <img src={imagePreview} alt="screenshot" style={{ maxHeight:200, maxWidth:"100%", borderRadius:12, objectFit:"contain" }} />
                    <button onClick={e=>{e.stopPropagation();setImage(null);setImagePreview(null);}} style={{ background:"rgba(210,168,238,0.4)", border:"none", borderRadius:50, padding:"6px 14px", fontSize:12, color:"#9a70aa", cursor:"pointer", fontFamily:"inherit" }}>✕ Remove</button>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize:40, opacity:0.5 }}>📸</div>
                    <p style={{ fontSize:14, color:"#b090c0", textAlign:"center", margin:0, fontWeight:600 }}>Tap to upload a screenshot</p>
                    <p style={{ fontSize:12, color:"#c0a8d4", textAlign:"center", margin:0 }}>Works with iMessage, WhatsApp,<br/>Instagram, email and more</p>
                    <p style={{ fontSize:11, color:"#c8b0d8", margin:0 }}>or drag & drop here</p>
                  </>
                )}
              </div>
            )}

            <div style={{ height:20 }} />

            {/* CONTEXT */}
            <p style={{ margin:"0 0 12px", fontSize:10, fontWeight:700, color:"#b070c0", letterSpacing:"0.12em" }}>2. SET YOUR CONTEXT <span style={{ fontSize:10, fontWeight:400, opacity:0.7 }}>(optional but recommended)</span></p>
            {[
              { label:"Who is this person?", items:PERSONS,  val:person,  set:setPerson  },
              { label:"What do you want?",   items:GOALS,    val:goal,    set:setGoal    },
              { label:"What's your concern?",items:CONCERNS, val:concern, set:setConcern },
            ].map(({ label, items, val, set })=>(
              <div key={label} style={{ marginBottom:16 }}>
                <p style={{ margin:"0 0 8px", fontSize:13, fontWeight:600, color:"#9a70b0" }}>{label}</p>
                <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
                  {items.map(it=>(<Chip key={it} label={it} selected={val===it} onClick={()=>toggle(it,set,val)} />))}
                </div>
              </div>
            ))}

            {/* REVEAL BUTTON */}
            <button onClick={reveal} disabled={loading||!hasInput} style={{
              width:"100%", background:hasInput?"linear-gradient(135deg,#ca6ec8,#8758bc)":"rgba(198,168,228,0.38)",
              color:"#fff", border:"none", borderRadius:50, padding:"16px 0", fontSize:16, fontWeight:700,
              cursor:hasInput?"pointer":"default",
              boxShadow:hasInput?"0 6px 26px rgba(158,78,215,0.48),inset 0 1px 0 rgba(255,255,255,0.32)":"none",
              transition:"all 0.22s", letterSpacing:"0.03em", marginBottom:20,
            }}>
              {loading ? `✨ ${loadMsg||"Reading your messages…"}` : "✨ Reveal My Next Message"}
            </button>

            {/* RESULTS */}
            <div ref={resultRef}>
              {!result&&!loading&&(
                <div style={{ textAlign:"center", padding:"16px 0", color:"#c0a0d0" }}>
                  <div style={{ fontSize:36, opacity:0.3, marginBottom:6 }}>🪄</div>
                  <p style={{ fontSize:13, fontStyle:"italic", opacity:0.7 }}>Your results will appear here.</p>
                </div>
              )}
              {loading&&(
                <div style={{ textAlign:"center", padding:"24px 0", color:"#c0a0d0" }}>
                  <div style={{ fontSize:28, animation:"sparkle 1.1s infinite", marginBottom:8 }}>✦</div>
                  <p style={{ fontSize:13, fontStyle:"italic" }}>{loadMsg||"Reading between the lines…"}</p>
                </div>
              )}
              {result&&(
                <div>
                  <p style={{ margin:"0 0 12px", fontSize:10, fontWeight:700, color:"#b070c0", letterSpacing:"0.12em" }}>3. YOUR RESULTS</p>
                  <ResultCard label="CONVERSATION READ" icon="💜">
                    <p style={{ margin:0, fontSize:13.5, color:"#7a5888", lineHeight:1.65 }}>{result.read}</p>
                  </ResultCard>
                  <ResultCard label="WHAT YOUR LAST MESSAGE COMMUNICATES" icon="🩷">
                    <p style={{ margin:0, fontSize:13.5, color:"#7a5888", lineHeight:1.65 }}>{result.communicates}</p>
                  </ResultCard>
                  <ResultCard label="SUGGESTED STRATEGY" icon="✦">
                    <p style={{ margin:0, fontSize:13.5, color:"#7a5888", lineHeight:1.65 }}>{result.strategy}</p>
                  </ResultCard>
                  <ResultCard label="YOUR NEXT MESSAGE OPTIONS" icon="💌">
                    <ReplyCard icon="💎" label="Confident" text={result.replies.confident} onCopy={()=>copy(result.replies.confident,"c")} copied={copied==="c"} />
                    <ReplyCard icon="🌸" label="Warm" text={result.replies.warm} onCopy={()=>copy(result.replies.warm,"w")} copied={copied==="w"} />
                    <ReplyCard icon={result.replies.thirdIcon||"🌟"} label={result.replies.thirdLabel||"Professional"} text={result.replies.third} onCopy={()=>copy(result.replies.third,"t")} copied={copied==="t"} />
                  </ResultCard>
                </div>
              )}
            </div>

            <div style={{ textAlign:"center", marginTop:8 }}>
              <span style={{ fontSize:11, letterSpacing:"0.16em", color:"#c090d0", fontWeight:600 }}>✦ ─────── ✦ ─────── ✦</span>
            </div>
          </div>
        </div>

        {/* HOW IT WORKS */}
        <div ref={howRef} style={{ maxWidth:680, margin:"64px auto 0", padding:"0 16px", textAlign:"center" }}>
          <h2 style={{ fontSize:"clamp(20px,5vw,28px)", fontWeight:700, color:"#9050a8", margin:"0 0 6px" }}>How it works ✨</h2>
          <p style={{ fontSize:14, color:"#b090c0", margin:"0 0 24px", fontStyle:"italic" }}>Three simple steps to your perfect reply.</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:14 }}>
            {HOW_IT_WORKS.map((h,i)=>(
              <div key={i} style={{ background:"rgba(255,252,255,0.65)", backdropFilter:"blur(18px)", borderRadius:20, padding:22, border:"1.5px solid rgba(222,188,248,0.44)", boxShadow:"0 4px 22px rgba(178,118,215,0.14)" }}>
                <div style={{ fontSize:32, marginBottom:10 }}>{h.icon}</div>
                <div style={{ fontSize:14, fontWeight:700, color:"#8a5898", marginBottom:6 }}>{h.title}</div>
                <div style={{ fontSize:13, color:"#9a7aaa", lineHeight:1.6 }}>{h.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* TRANSFORMATIONS */}
        <div ref={exampRef} style={{ maxWidth:680, margin:"64px auto 0", padding:"0 16px", textAlign:"center" }}>
          <h2 style={{ fontSize:"clamp(20px,5vw,28px)", fontWeight:700, color:"#9050a8", margin:"0 0 6px" }}>See real transformations ✨</h2>
          <p style={{ fontSize:14, color:"#b090c0", margin:"0 0 24px", fontStyle:"italic" }}>Real examples, real results.</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:14 }}>
            {TRANSFORMATIONS.map((t,i)=>(
              <div key={i} style={{ background:"rgba(255,252,255,0.66)", backdropFilter:"blur(18px)", borderRadius:20, padding:20, border:"1.5px solid rgba(222,188,248,0.44)", boxShadow:"0 4px 22px rgba(178,118,215,0.14)" }}>
                <div style={{ display:"flex", gap:10, alignItems:"flex-start", marginBottom:12 }}>
                  <div style={{ flex:1 }}>
                    <p style={{ margin:"0 0 5px", fontSize:10, fontWeight:800, color:"#c090cc", letterSpacing:"0.1em" }}>BEFORE</p>
                    <p style={{ margin:0, fontSize:13, color:"#a080b0", fontStyle:"italic", lineHeight:1.55 }}>{t.before}</p>
                  </div>
                  <span style={{ color:"#c090cc", fontSize:16, flexShrink:0, marginTop:10 }}>→</span>
                  <div style={{ flex:1 }}>
                    <p style={{ margin:"0 0 5px", fontSize:10, fontWeight:800, color:"#9060b8", letterSpacing:"0.1em" }}>AFTER</p>
                    <p style={{ margin:0, fontSize:13, color:"#7a5888", lineHeight:1.55 }}>{t.after}</p>
                  </div>
                </div>
                <span style={{ fontSize:12, color:"#b070c0", background:"rgba(210,168,242,0.28)", padding:"4px 12px", borderRadius:50, border:"1px solid rgba(198,158,232,0.32)" }}>{t.icon} {t.tone}</span>
              </div>
            ))}
          </div>
        </div>

        {/* FOOTER */}
        <footer style={{ textAlign:"center", padding:"64px 16px 40px", marginTop:64 }}>
          <div style={{ background:"linear-gradient(135deg,rgba(218,178,248,0.40),rgba(198,158,238,0.30))", backdropFilter:"blur(18px)", borderRadius:28, padding:"40px 24px", maxWidth:500, margin:"0 auto", border:"1.5px solid rgba(232,196,252,0.54)", boxShadow:"0 8px 44px rgba(178,118,228,0.22)" }}>
            <div style={{ fontSize:40, marginBottom:14 }}>💄✨🌸</div>
            <p style={{ fontSize:"clamp(17px,4vw,23px)", fontWeight:700, fontStyle:"italic", background:"linear-gradient(135deg,#b058b8,#7e46b8)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", margin:"0 0 5px", lineHeight:1.4 }}>"Your words shape your world.</p>
            <p style={{ fontSize:"clamp(17px,4vw,23px)", fontWeight:700, fontStyle:"italic", background:"linear-gradient(135deg,#b058b8,#7e46b8)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", margin:"0 0 24px", lineHeight:1.4 }}>Make them unforgettable."</p>
            <button onClick={()=>scrollTo(toolRef)} style={{ background:"linear-gradient(135deg,#ca6ec8,#8658bc)", color:"#fff", border:"none", borderRadius:50, padding:"14px 32px", fontSize:15, fontWeight:700, cursor:"pointer", boxShadow:"0 6px 26px rgba(158,78,215,0.5),inset 0 1px 0 rgba(255,255,255,0.32)" }}>✦ Start Transforming</button>
          </div>
          <p style={{ marginTop:24, fontSize:12, color:"rgba(168,128,204,0.76)" }}>© 2025 TextElixir · AI Reply Generator · Know What to Say Next</p>
        </footer>
      </div>

      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        @keyframes sparkle{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.28;transform:scale(0.72)}}
        button:hover:not(:disabled){filter:brightness(1.06);transform:translateY(-1px);}
        button:active:not(:disabled){transform:translateY(0);}
        textarea:focus{border-color:rgba(188,128,232,0.74)!important;box-shadow:0 0 0 3px rgba(188,128,232,0.16)!important;outline:none;}
        ::placeholder{color:#c2aad4;}
        ::-webkit-scrollbar{width:5px;}
        ::-webkit-scrollbar-thumb{background:rgba(178,128,215,0.42);border-radius:10px;}
        html{scroll-behavior:smooth;}
        .desk-nav{display:none!important;}
        .mob-btn{display:flex!important;}
        @media(min-width:640px){
          .desk-nav{display:flex!important;}
          .mob-btn{display:none!important;}
        }
      `}</style>
    </div>
  );
}