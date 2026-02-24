import { useState, useEffect, useRef, useCallback } from "react";

/* ===================== STYLES ===================== */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;600;700&family=Poppins:wght@300;400;500&display=swap');

  :root {
    --pink: #f8b4c8;
    --pink-light: #fce4ec;
    --pink-deep: #f48fb1;
    --cream: #fffaf6;
    --blue-soft: #c9e8f5;
    --lavender: #e8d5f5;
    --text: #7a4f5a;
    --white: #ffffff;
  }

  * { margin: 0; padding: 0; box-sizing: border-box; }
  html { scroll-behavior: smooth; }

  body {
    font-family: 'Poppins', sans-serif;
    background: var(--cream);
    color: var(--text);
    overflow-x: hidden;
  }

  #canvas-bg {
    position: fixed; top: 0; left: 0;
    width: 100%; height: 100%;
    pointer-events: none; z-index: 0;
  }

  /* HERO */
  .hero {
    position: relative; min-height: 100vh;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    text-align: center; padding: 40px 20px; z-index: 1;
    background: linear-gradient(160deg, #fff0f5 0%, #fce4ec 40%, #e8f4fd 100%);
  }
  .hero::before {
    content: ''; position: absolute; inset: 0;
    background: radial-gradient(ellipse at 30% 40%, rgba(248,180,200,0.3) 0%, transparent 60%),
                radial-gradient(ellipse at 70% 70%, rgba(201,232,245,0.3) 0%, transparent 60%);
    pointer-events: none;
  }
  .hero-subtitle {
    font-weight: 300; font-size: clamp(0.75rem, 2vw, 0.9rem);
    letter-spacing: 0.3em; text-transform: uppercase;
    color: var(--pink-deep); margin-bottom: 16px;
    animation: fadeUp 0.8s 0.3s both;
  }
  .hero-title {
    font-family: 'Dancing Script', cursive;
    font-size: clamp(2.8rem, 8vw, 5.5rem);
    color: var(--text); line-height: 1.15; margin-bottom: 32px;
    animation: fadeUp 0.9s 0.5s both;
  }
  .hero-title span { color: var(--pink-deep); }
  .typing-container {
    min-height: 80px; display: flex; align-items: center;
    justify-content: center; max-width: 640px; margin: 0 auto 40px;
    animation: fadeUp 0.8s 0.8s both;
  }
  #typing-text {
    font-size: clamp(0.95rem, 2.5vw, 1.15rem);
    font-weight: 300; text-align: center; line-height: 1.7;
  }
  .cursor {
    display: inline-block; width: 2px; height: 1.1em;
    background: var(--pink-deep); margin-left: 3px;
    vertical-align: middle; animation: blink 0.8s infinite;
  }
  @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }

  /* REASONS */
  .reasons {
    position: relative; z-index: 1;
    padding: 60px 24px 80px; text-align: center;
    background: linear-gradient(180deg, transparent 0%, rgba(252,228,236,0.4) 100%);
  }
  .reasons-title {
    font-family: 'Dancing Script', cursive;
    font-size: clamp(2rem, 5vw, 3rem);
    margin-bottom: 48px; color: var(--text);
  }
  .reasons-grid {
    max-width: 800px; margin: 0 auto;
    display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px;
  }
  .reason-card {
    background: var(--white); border-radius: 18px; padding: 28px 20px;
    box-shadow: 0 4px 20px rgba(248,180,200,0.2);
    opacity: 0; transform: translateY(40px);
    transition: opacity 0.6s ease, transform 0.6s ease;
  }
  .reason-card.visible { opacity: 1; transform: translateY(0); }
  .reason-card .icon { font-size: 2rem; margin-bottom: 12px; }
  .reason-card p { font-size: 0.9rem; line-height: 1.6; color: var(--text); }

  /* PROPOSAL */
  .proposal {
    position: relative; z-index: 1; min-height: 100vh;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    text-align: center; padding: 60px 24px;
    background: linear-gradient(135deg, #fce4ec 0%, #e8f4fd 50%, #f3e8ff 100%);
  }
  .proposal-question {
    font-family: 'Dancing Script', cursive;
    font-size: clamp(2.2rem, 6vw, 4rem); color: var(--text); margin-bottom: 16px;
    opacity: 0; transform: scale(0.8);
    transition: opacity 0.8s ease, transform 0.8s ease;
  }
  .proposal-question.visible { opacity: 1; transform: scale(1); }
  .proposal-sub {
    font-size: 0.95rem; color: var(--pink-deep); margin-bottom: 48px;
    font-weight: 300; opacity: 0; transition: opacity 0.8s 0.3s ease;
  }
  .proposal-sub.visible { opacity: 1; }
  .buttons-wrapper {
    position: relative; display: flex; gap: 20px;
    align-items: center; justify-content: center; flex-wrap: wrap;
    min-height: 60px;
  }
  .btn {
    font-family: 'Poppins', sans-serif; font-size: 1rem; font-weight: 500;
    padding: 14px 40px; border: none; border-radius: 50px;
    cursor: pointer; transition: transform 0.2s, box-shadow 0.2s; letter-spacing: 0.05em;
  }
  .btn-yes {
    background: linear-gradient(135deg, var(--pink-deep), #e91e8c);
    color: white; box-shadow: 0 6px 20px rgba(233,30,140,0.3);
  }
  .btn-yes:hover { transform: scale(1.07); box-shadow: 0 10px 28px rgba(233,30,140,0.4); }
  .btn-no {
    background: var(--white); color: var(--pink-deep);
    border: 2px solid var(--pink);
  }

  /* SUCCESS */
  .success-overlay {
    display: none; position: fixed; inset: 0; z-index: 1000;
    background: linear-gradient(135deg, #fce4ec, #e8f4fd, #f3e8ff);
    flex-direction: column; align-items: center; justify-content: center;
    text-align: center; padding: 40px 24px; animation: fadeIn 0.5s ease;
  }
  .success-overlay.show { display: flex; }
  .success-emoji { font-size: 5rem; margin-bottom: 16px; animation: heartBeat 1s infinite; }
  @keyframes heartBeat { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.2); } }
  .success-title {
    font-family: 'Dancing Script', cursive;
    font-size: clamp(2.5rem, 7vw, 4.5rem); color: var(--text); margin-bottom: 16px;
  }
  .success-msg {
    font-size: clamp(0.95rem, 2.5vw, 1.1rem); max-width: 500px;
    line-height: 1.8; color: var(--text); margin-bottom: 36px;
  }
  .btn-wa {
    display: inline-flex; align-items: center; gap: 10px;
    background: #25d366; color: white; text-decoration: none;
    font-family: 'Poppins', sans-serif; font-weight: 500; font-size: 1rem;
    padding: 14px 36px; border-radius: 50px;
    box-shadow: 0 6px 20px rgba(37,211,102,0.35);
    transition: transform 0.2s, box-shadow 0.2s;
  }
  .btn-wa:hover { transform: scale(1.05); box-shadow: 0 10px 28px rgba(37,211,102,0.4); }

  /* CONFETTI */
  .confetti-piece {
    position: fixed; pointer-events: none; z-index: 999;
    animation: confettiFall linear forwards;
  }
  @keyframes confettiFall {
    0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
    100% { transform: translateY(105vh) rotate(720deg); opacity: 0; }
  }

  /* MUSIC BUTTON */
  .music-btn {
    position: fixed; bottom: 24px; right: 24px; z-index: 500;
    width: 50px; height: 50px; border-radius: 50%;
    background: var(--pink-deep); border: none; color: white;
    font-size: 1.3rem; cursor: pointer;
    box-shadow: 0 4px 16px rgba(244,143,177,0.5);
    display: flex; align-items: center; justify-content: center;
    transition: transform 0.2s;
  }
  .music-btn:hover { transform: scale(1.1); }
  .music-btn.playing { animation: spin 4s linear infinite; }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

  /* ===================== NOTES WIDGET ===================== */
  .notes-toggle {
    position: fixed; bottom: 24px; left: 24px; z-index: 500;
    width: 50px; height: 50px; border-radius: 50%;
    background: linear-gradient(135deg, #f8b4c8, #ce93d8);
    border: none; color: white; font-size: 1.3rem; cursor: pointer;
    box-shadow: 0 4px 16px rgba(248,180,200,0.6);
    display: flex; align-items: center; justify-content: center;
    transition: transform 0.2s, box-shadow 0.2s;
  }
  .notes-toggle:hover { transform: scale(1.1); box-shadow: 0 6px 22px rgba(248,180,200,0.7); }

  .notes-panel {
    position: fixed; bottom: 84px; left: 24px; z-index: 500;
    width: 300px;
    background: linear-gradient(145deg, #fff9fc, #fff0f8);
    border: 1.5px solid var(--pink);
    border-radius: 20px;
    box-shadow: 0 12px 40px rgba(244,143,177,0.25);
    padding: 0;
    overflow: hidden;
    transform-origin: bottom left;
    transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1), opacity 0.25s ease;
  }
  .notes-panel.hidden { transform: scale(0.85); opacity: 0; pointer-events: none; }
  .notes-panel.visible { transform: scale(1); opacity: 1; pointer-events: all; }

  .notes-header {
    background: linear-gradient(135deg, #f8b4c8, #e8d5f5);
    padding: 14px 18px;
    display: flex; align-items: center; justify-content: space-between;
  }
  .notes-header-title {
    font-family: 'Dancing Script', cursive;
    font-size: 1.2rem; color: var(--text); display: flex; align-items: center; gap: 8px;
  }
  .notes-count {
    background: white; color: var(--pink-deep);
    font-family: 'Poppins', sans-serif; font-size: 0.7rem; font-weight: 500;
    padding: 2px 8px; border-radius: 99px;
  }

  .notes-list {
    max-height: 240px; overflow-y: auto;
    padding: 12px;
    display: flex; flex-direction: column; gap: 8px;
  }
  .notes-list::-webkit-scrollbar { width: 4px; }
  .notes-list::-webkit-scrollbar-thumb { background: var(--pink); border-radius: 4px; }

  .note-item {
    background: white; border-radius: 12px; padding: 10px 14px;
    border-left: 3px solid var(--pink-deep);
    display: flex; flex-direction: column; gap: 4px;
    box-shadow: 0 2px 8px rgba(248,180,200,0.15);
    animation: noteSlideIn 0.3s ease;
  }
  @keyframes noteSlideIn {
    from { opacity: 0; transform: translateX(-12px); }
    to { opacity: 1; transform: translateX(0); }
  }
  .note-item-top {
    display: flex; align-items: flex-start; justify-content: space-between; gap: 8px;
  }
  .note-text { font-size: 0.82rem; line-height: 1.55; color: var(--text); flex: 1; word-break: break-word; }
  .note-delete {
    background: none; border: none; cursor: pointer;
    color: #f4b4c0; font-size: 0.85rem; padding: 0 2px; flex-shrink: 0;
    transition: color 0.2s;
  }
  .note-delete:hover { color: #e91e8c; }
  .note-time { font-size: 0.68rem; color: #c4a0a8; }

  .notes-empty {
    text-align: center; padding: 20px 16px;
    font-size: 0.82rem; color: #c4a0a8; line-height: 1.6;
  }
  .notes-empty-icon { font-size: 1.8rem; margin-bottom: 6px; }

  .notes-input-area {
    padding: 12px;
    border-top: 1px solid #fce4ec;
    display: flex; gap: 8px; align-items: flex-end;
  }
  .notes-textarea {
    flex: 1; border: 1.5px solid var(--pink); border-radius: 12px;
    padding: 8px 12px; font-family: 'Poppins', sans-serif;
    font-size: 0.82rem; color: var(--text); resize: none;
    outline: none; background: white; min-height: 60px; max-height: 100px;
    transition: border-color 0.2s;
  }
  .notes-textarea:focus { border-color: var(--pink-deep); }
  .notes-textarea::placeholder { color: #d4a8b8; }
  .notes-send {
    width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
    background: linear-gradient(135deg, var(--pink-deep), #e91e8c);
    border: none; color: white; font-size: 1rem; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 3px 10px rgba(233,30,140,0.3);
    transition: transform 0.2s;
  }
  .notes-send:hover { transform: scale(1.1); }
  .notes-send:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

  /* UTILS */
  .divider {
    width: 60px; height: 3px;
    background: linear-gradient(90deg, var(--pink), var(--blue-soft));
    border-radius: 99px; margin: 0 auto 16px;
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.5; transform: scale(1.4); }
  }

  @media (max-width: 480px) {
    .notes-panel { width: calc(100vw - 48px); }
  }
`;

/* ===================== CANVAS FLOATING ELEMENTS ===================== */
function FloatingCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const symbols = ["❤️", "🌸", "💕", "🌷", "✨", "💖", "🍃"];
    const particles = Array.from({ length: 28 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight - window.innerHeight,
      symbol: symbols[Math.floor(Math.random() * symbols.length)],
      size: 12 + Math.random() * 14,
      speed: 0.4 + Math.random() * 0.7,
      drift: (Math.random() - 0.5) * 0.5,
      opacity: 0.3 + Math.random() * 0.5,
      rot: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 0.8,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.font = `${p.size}px serif`;
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillText(p.symbol, 0, 0);
        ctx.restore();
        p.y += p.speed;
        p.x += p.drift;
        p.rot += p.rotSpeed;
        if (p.y > window.innerHeight + 30) {
          p.y = -30;
          p.x = Math.random() * window.innerWidth;
        }
      });
      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return <canvas id="canvas-bg" ref={canvasRef} />;
}

/* ===================== TYPING EFFECT ===================== */
const SENTENCES = [
  "Ada sesuatu yang pengen aku bilang ke kamu Sindi 🌸",
  "Setiap hari yang aku lalui akhir akhir ini lebih berwarna karena adanya kamu di hidup aku.",
  "Kamu mungkin nggak bakal sadar se berpengaruh apa kamu di hidup aku, intinya kamu berarti banget sayang buat aku.",
  "Aku rasa... udah saatnya aku jujur.",
  "Scroll terus ke bawah ya, ada kejutan buat kamu 💌",
];

function TypingText() {
  const [display, setDisplay] = useState("");
  const state = useRef({ idx: 0, charIdx: 0, deleting: false });

  useEffect(() => {
    let timer;
    const tick = () => {
      const { idx, charIdx, deleting } = state.current;
      const current = SENTENCES[idx];

      if (!deleting && charIdx < current.length) {
        setDisplay(current.substring(0, charIdx + 1));
        state.current.charIdx++;
        timer = setTimeout(tick, 55);
      } else if (!deleting && charIdx === current.length) {
        timer = setTimeout(() => {
          state.current.deleting = true;
          tick();
        }, 2200);
      } else if (deleting && charIdx > 0) {
        setDisplay(current.substring(0, charIdx - 1));
        state.current.charIdx--;
        timer = setTimeout(tick, 28);
      } else {
        state.current.deleting = false;
        state.current.idx = (idx + 1) % SENTENCES.length;
        timer = setTimeout(tick, 400);
      }
    };
    const start = setTimeout(tick, 1200);
    return () => { clearTimeout(start); clearTimeout(timer); };
  }, []);

  return (
    <p id="typing-text">
      <span>{display}</span>
      <span className="cursor" />
    </p>
  );
}

/* ===================== SCROLL REVEAL ===================== */
function useScrollReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return [ref, visible];
}

/* ===================== REASON CARD ===================== */
function ReasonCard({ icon, text, delay }) {
  const [ref, visible] = useScrollReveal();
  return (
    <div
      ref={ref}
      className={`reason-card${visible ? " visible" : ""}`}
      style={{ transitionDelay: `${delay}s` }}
    >
      <div className="icon">{icon}</div>
      <p>{text}</p>
    </div>
  );
}

/* ===================== CONFETTI ===================== */
function launchConfetti() {
  const colors = ["#f48fb1", "#90caf9", "#ce93d8", "#a5d6a7", "#fff176", "#ffcc80"];
  for (let i = 0; i < 130; i++) {
    setTimeout(() => {
      const el = document.createElement("div");
      el.className = "confetti-piece";
      const color = colors[Math.floor(Math.random() * colors.length)];
      const isCircle = Math.random() > 0.5;
      const size = 6 + Math.random() * 8;
      el.style.cssText = `
        left: ${Math.random() * 100}vw;
        top: 0;
        background: ${color};
        width: ${size}px; height: ${size}px;
        border-radius: ${isCircle ? "50%" : "2px"};
        animation-duration: ${2 + Math.random() * 2}s;
        animation-delay: ${Math.random() * 0.5}s;
      `;
      document.body.appendChild(el);
      el.addEventListener("animationend", () => el.remove());
    }, i * 20);
  }
}

/* ===================== FIREBASE CONFIG ===================== */
/*
  =========================================================
  LANGKAH SETUP FIREBASE:
  1. Buka https://console.firebase.google.com
  2. Buat project baru (gratis)
  3. Klik "Realtime Database" → Create Database → Start in test mode
  4. Klik ⚙️ Project Settings → Web App → Register App
  5. Copy nilai firebaseConfig di bawah dan ganti dengan punya kamu
  =========================================================
*/
import { initializeApp } from "firebase/app";
import { getDatabase, ref, push, onValue, remove } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyB5FpuZqsrbTejdtmr5ZguFegUDPyQxzIQ",
  authDomain: "valentopia-a8a59.firebaseapp.com",
  projectId: "valentopia-a8a59",
  storageBucket: "valentopia-a8a59.firebasestorage.app",
  messagingSenderId: "834938203674",
  appId: "1:834938203674:web:2b55ce62dbd024bf926ba3"
};

const app = initializeApp(firebaseConfig);
const db  = getDatabase(app);

/* ===================== NOTES WIDGET ===================== */
function NotesWidget() {
  const [open, setOpen]     = useState(false);
  const [notes, setNotes]   = useState([]);
  const [input, setInput]   = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const textareaRef = useRef(null);

  // ── Real-time listener: auto-update di semua device ──
  useEffect(() => {
    const notesRef = ref(db, "proposal-notes");

    const unsubscribe = onValue(notesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Ubah object Firebase → array, urutkan terbaru di atas
        const arr = Object.entries(data)
          .map(([firebaseKey, val]) => ({ firebaseKey, ...val }))
          .sort((a, b) => b.timestamp - a.timestamp);
        setNotes(arr);
      } else {
        setNotes([]);
      }
      setLoading(false);
    });

    return () => unsubscribe(); // cleanup listener saat unmount
  }, []);

  // ── Tambah catatan ──
  const addNote = async () => {
    const text = input.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      await push(ref(db, "proposal-notes"), {
        text,
        timestamp: Date.now(),
        time: new Date().toLocaleString("id-ID", {
          day: "2-digit", month: "short",
          hour: "2-digit", minute: "2-digit",
        }),
      });
      setInput("");
      textareaRef.current?.focus();
    } catch (e) {
      console.error("Gagal kirim catatan:", e);
    }
    setSending(false);
  };

  // ── Hapus catatan ──
  const deleteNote = async (firebaseKey) => {
    try {
      await remove(ref(db, `proposal-notes/${firebaseKey}`));
    } catch (e) {
      console.error("Gagal hapus catatan:", e);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      addNote();
    }
  };

  return (
    <>
      {/* Notes panel */}
      <div className={`notes-panel ${open ? "visible" : "hidden"}`}>
        <div className="notes-header">
          <span className="notes-header-title">
            📝 Catatan Kita
            <span className="notes-count">{notes.length} catatan</span>
          </span>
          {/* Indikator real-time */}
          <span style={{fontSize:"0.65rem", color:"#a0d4a0", display:"flex", alignItems:"center", gap:4}}>
            <span style={{width:6,height:6,borderRadius:"50%",background:"#4caf50",display:"inline-block",animation:"pulse 2s infinite"}}/>
            live
          </span>
        </div>

        <div className="notes-list">
          {loading ? (
            <div className="notes-empty">
              <div className="notes-empty-icon">⏳</div>
              <p>Memuat catatan...</p>
            </div>
          ) : notes.length === 0 ? (
            <div className="notes-empty">
              <div className="notes-empty-icon">🌸</div>
              <p>Belum ada catatan.<br />Tulis sesuatu yang manis! 💕</p>
            </div>
          ) : (
            notes.map((note) => (
              <div key={note.firebaseKey} className="note-item">
                <div className="note-item-top">
                  <span className="note-text">{note.text}</span>
                  <button
                    className="note-delete"
                    onClick={() => deleteNote(note.firebaseKey)}
                    title="Hapus"
                  >✕</button>
                </div>
                <span className="note-time">{note.time}</span>
              </div>
            ))
          )}
        </div>

        <div className="notes-input-area">
          <textarea
            ref={textareaRef}
            className="notes-textarea"
            placeholder="Tulis catatan manis... 💌"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={2}
          />
          <button
            className="notes-send"
            onClick={addNote}
            disabled={!input.trim() || sending}
            title="Kirim"
          >
            {sending ? "⏳" : "💌"}
          </button>
        </div>
      </div>

      {/* Toggle button */}
      <button className="notes-toggle" onClick={() => setOpen((o) => !o)} title="Catatan Kita">
        {open ? "✕" : "📝"}
      </button>
    </>
  );
}

/* ===================== MUSIC PLAYER ===================== */
function MusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);

  // Auto-play on first interaction
  useEffect(() => {
    const handler = () => {
      if (!playing && audioRef.current) {
        audioRef.current.volume = 0.4;
        audioRef.current.play().then(() => setPlaying(true)).catch(() => {});
      }
    };
    document.body.addEventListener("click", handler, { once: true });
    return () => document.body.removeEventListener("click", handler);
  }, [playing]);

  const toggle = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play();
      setPlaying(true);
    }
  };

  return (
    <>
      {/*
        =====================================================
        GANTI LINK MUSIK DI BAWAH INI:
        Ganti src dengan link MP3 kamu.
        Contoh: src="https://drive.google.com/uc?id=ID_FILE"
        =====================================================
      */}
      <audio ref={audioRef} loop>
        <source src="music.mp3" type="audio/mpeg" />
      </audio>
      <button
        className={`music-btn${playing ? " playing" : ""}`}
        onClick={toggle}
        title="Toggle Music"
      >
        {playing ? "🎵" : "🎶"}
      </button>
    </>
  );
}

/* ===================== SUCCESS OVERLAY ===================== */
function SuccessOverlay({ show }) {
  return (
    <div className={`success-overlay${show ? " show" : ""}`}>
      <div className="success-emoji">💖</div>
      <h2 className="success-title">Yesss! Aku Bahagia Banget! 🎉</h2>
      <p className="success-msg">
        Makasih ya udah mau jadi bagian dari hidupku.<br />
        Aku gabisa selalu janji aku selalu nemenin kamu di setiap saat, tapi aku bakal usahain
        apapun buat sayangnyaa akuu. Kamu yang terbaik yang pernah aku punya. 💕
      </p>
      {/*
        =====================================================
        GANTI NOMOR WHATSAPP DI BAWAH INI:
        Format: https://wa.me/628XXXXXXXXXX
        =====================================================
      */}
      <a
        className="btn-wa"
        href="https://wa.me/6282114073679?text=Hiii%2C%20jawabanku%20YES!%20%F0%9F%8C%B9"
        target="_blank"
        rel="noreferrer"
      >
        💬 Chat di WhatsApp
      </a>
    </div>
  );
}

/* ===================== NO BUTTON ===================== */
function NoButton() {
  const [pos, setPos] = useState({ fixed: false, x: 0, y: 0 });

  const move = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setPos({
      fixed: true,
      x: Math.floor(Math.random() * (vw - 130)),
      y: Math.floor(Math.random() * (vh - 60)),
    });
  }, []);

  const style = pos.fixed
    ? { position: "fixed", left: pos.x, top: pos.y, zIndex: 200 }
    : {};

  return (
    <button
      className="btn btn-no"
      style={style}
      onMouseEnter={move}
      onTouchStart={move}
    >
      No
    </button>
  );
}

/* ===================== MAIN APP ===================== */
const reasons = [
  { icon: "😊", text: "Sebetulnya pas awal aku ga pernah berfikir aku bisa dapetin kamu sayang, aku ragu sayang, aku terlalu takut buat ngebuka hati lagi, apalagi sama orang secantik kamu, aku selalu mikir kalo sama orang secantik se gemes kamu nanti nya aku bisa jadi orang yang pertama dan satu satu nya ga ya?" },
  { icon: "🤝", text: "Tapi perlahan kamu mulai bisa ngeyakinin aku, walaupun kemarin kamu hampir aja bikin aku lost interest ke kamu, tapi kerennya kamu adalah kamu gaa berhenti buat ngeyakinin aku buat ga ngelakuin kesalah itu lagi.." },
  { icon: "💬", text: "Aku tau kamu ga akan bisa kaya mantan aku yang bisa secepet itu ngetiin aku, kamu juga bukan mantan aku yang bisa nyanyiin aku sebuah lagu, dan kamu juga bukan temen aku yang selalu nyari aku ketika ilang, aku ga akan pernah ngebandingin kamu sama mereka, karna..." },
  { icon: "💖", text: "Kamu adalah kamu Sindi, aku suka kamu karena waktu sama kamu aku bisa ngerasa nyaman, dan aku dapet rasa tenang selagi sama kamu, bagi dunia kamu bukan seseorang yang paling cantik, bagi dunia kamu cuman sebuah butiran debu yang ga keliatan, begitu juga aku." },
  { icon: "💓", text: "Tapi kamu mau tau sesuatu ga? Bagi aku kamu adalah salah satu seseorang yang paling cantik selain mamah aku, bukan cuman cantik, tapi lucu, manis, gemes, pinterr, nurut ke aku, dan kalo di deskripsiin pake kata kata, aku selalu bingung buat ngejelasin kamu itu se indah apa." },
  { icon: "💐", text: "Mungkin bukan saatnya juga kamu ngerti aku sekarang, tapi suatu saat kamu bisa ngertiin aku, jadi izin in aku buat sama kamu terus yaa? kita belajar sama sama apa yang kita mau, apa yang lagi kita butuhin, dan apa yang kita rasain." },
];

const [proposalRef, proposalVisible] = [useRef(null), useState(false)];

export default function App() {
  const [success, setSuccess] = useState(false);
  const [propVisible, setPropVisible] = useState(false);

  const propQRef = useRef(null);
  const propSubRef = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setPropVisible(true); },
      { threshold: 0.2 }
    );
    if (propQRef.current) obs.observe(propQRef.current);
    return () => obs.disconnect();
  }, []);

  const handleYes = () => {
    setSuccess(true);
    launchConfetti();
  };

  return (
    <>
      <style>{css}</style>

      <FloatingCanvas />

      {/* ====== HERO ====== */}
      <section className="hero">
        <p className="hero-subtitle">a little something for you prettiest</p>
        <h1 className="hero-title">
          Hey, <span>Sindi</span> 🌸
        </h1>
        <div className="typing-container">
          <TypingText />
        </div>
      </section>

      {/* ====== REASONS ====== */}
      <section className="reasons">
        <div className="divider" />
        <h2 className="reasons-title">Kenapa Kamu? 💌</h2>
        <div className="reasons-grid">
          {reasons.map((r, i) => (
            <ReasonCard key={i} icon={r.icon} text={r.text} delay={i * 0.1} />
          ))}
        </div>
      </section>

      {/* ====== PROPOSAL ====== */}
      <section className="proposal" id="proposal-section">
        <h2
          ref={propQRef}
          className={`proposal-question${propVisible ? " visible" : ""}`}
        >
          Will you be my girlfriend? 💍
        </h2>
        <p className={`proposal-sub${propVisible ? " visible" : ""}`}>
          Tolong jangan kabur dulu yaa sayang, baca baik-baik ya 🙏
        </p>
        {!success && (
          <div className="buttons-wrapper">
            <button className="btn btn-yes" onClick={handleYes}>
              Yes! 🌹
            </button>
            <NoButton />
          </div>
        )}
      </section>

      {/* ====== SUCCESS ====== */}
      <SuccessOverlay show={success} />

      {/* ====== NOTES WIDGET (bottom left) ====== */}
      <NotesWidget />

      {/* ====== MUSIC (bottom right) ====== */}
      <MusicPlayer />
    </>
  );
}