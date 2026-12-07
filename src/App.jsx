import React, { useState, useEffect, useRef } from 'react';
import { Crown, Swords, Package, Shirt, User, Bot, Users, Globe, Play, RotateCcw, Volume2, VolumeX, X, Coins, Trophy } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCbOk-sIin7wZprc2dktMQthIRHWbqETh4',
  authDomain: 'royal-chess-83297.firebaseapp.com',
  projectId: 'royal-chess-83297',
  storageBucket: 'royal-chess-83297.firebasestorage.app',
  messagingSenderId: '538217859286',
  appId: '1:538217859286:web:d4dbb105e8a1cf793c2177',
  measurementId: 'G-N4BH2J396N',
};

let db = null;
try {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
} catch {
  db = null;
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <pre style={{ padding: 16, color: '#fca5a5', background: '#18090c', minHeight: '100vh', whiteSpace: 'pre-wrap' }}>
          {String(this.state.error)}
        </pre>
      );
    }
    return this.props.children;
  }
}

const START_BOARD = [
  'br', 'bn', 'bb', 'bq', 'bk', 'bb', 'bn', 'br',
  'bp', 'bp', 'bp', 'bp', 'bp', 'bp', 'bp', 'bp',
  null, null, null, null, null, null, null, null,
  null, null, null, null, null, null, null, null,
  null, null, null, null, null, null, null, null,
  null, null, null, null, null, null, null, null,
  'wp', 'wp', 'wp', 'wp', 'wp', 'wp', 'wp', 'wp',
  'wr', 'wn', 'wb', 'wq', 'wk', 'wb', 'wn', 'wr',
];

const GLYPHS = {
  wk: '♔', wq: '♕', wr: '♖', wb: '♗', wn: '♘', wp: '♙',
  bk: '♚', bq: '♛', br: '♜', bb: '♝', bn: '♞', bp: '♟',
};

function RoyalChess() {
  const [user, setUser] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [tab, setTab] = useState('play');
  const [mode, setMode] = useState('ai');
  const [roomCode, setRoomCode] = useState('1234');
  const [board, setBoard] = useState(START_BOARD);
  const [turn, setTurn] = useState('w');
  const [selected, setSelected] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const [sound, setSound] = useState(true);
  const [gold, setGold] = useState(150);
  const [elo, setElo] = useState(400);
  const boardRef = useRef(board);
  boardRef.current = board;

  useEffect(() => {
    if (!db || mode !== 'online' || !roomCode) return undefined;
    const ref = doc(db, 'rooms', roomCode);
    const unsub = onSnapshot(ref, (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      if (Array.isArray(d.board) && d.board.length === 64) setBoard(d.board);
      if (d.turn === 'w' || d.turn === 'b') setTurn(d.turn);
    }, () => {});
    return () => unsub();
  }, [mode, roomCode]);

  useEffect(() => {
    if (mode !== 'ai' || turn !== 'b') return undefined;
    const t = setTimeout(() => {
      const b = boardRef.current.slice();
      const blacks = [];
      const targets = [];
      for (let i = 0; i < 64; i++) {
        if (b[i] && b[i][0] === 'b') blacks.push(i);
        if (!b[i] || b[i][0] === 'w') targets.push(i);
      }
      if (!blacks.length || !targets.length) {
        setTurn('w');
        return;
      }
      const from = blacks[Math.floor(Math.random() * blacks.length)];
      const pool = targets.filter((x) => x !== from);
      const to = pool[Math.floor(Math.random() * pool.length)];
      b[to] = b[from];
      b[from] = null;
      setBoard(b);
      setTurn('w');
    }, 350);
    return () => clearTimeout(t);
  }, [mode, turn]);

  const syncRoom = (nextBoard, nextTurn) => {
    if (!db || mode !== 'online' || !roomCode) return;
    setDoc(doc(db, 'rooms', roomCode), { board: nextBoard, turn: nextTurn, updatedAt: Date.now() }, { merge: true }).catch(() => {});
  };

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', background: '#090b10', color: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, fontFamily: 'sans-serif' }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setUser((nameInput || 'Oyuncu').trim() || 'Oyuncu');
          }}
          style={{ width: '100%', maxWidth: 380, background: '#121622', border: '1px solid #262d40', borderRadius: 18, padding: 20 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 24, fontWeight: 900, color: '#f5c542' }}>
            <Crown size={26} /> ROYAL CHESS
          </div>
          <input
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Kullanıcı adın"
            style={{ width: '100%', marginTop: 16, padding: '12px 14px', borderRadius: 12, border: '1px solid #262d40', background: '#0d1018', color: '#f8fafc', fontSize: 15, boxSizing: 'border-box' }}
          />
          <button
            type="submit"
            style={{ width: '100%', marginTop: 14, padding: '13px 0', borderRadius: 12, border: 0, background: 'linear-gradient(180deg,#ffdf7e,#e0a526)', color: '#1a1205', fontWeight: 900, fontSize: 15, cursor: 'pointer' }}
          >
            GİRİŞ YAP
          </button>
        </form>
      </div>
    );
  }

  const onSquare = (sq) => {
    if (mode === 'ai' && turn !== 'w') return;
    const p = board[sq];
    if (selected !== null && selected !== sq) {
      if (!board[sq] || board[sq][0] !== turn) {
        const next = board.slice();
        next[sq] = next[selected];
        next[selected] = null;
        const nextTurn = turn === 'w' ? 'b' : 'w';
        setBoard(next);
        setSelected(null);
        setTurn(nextTurn);
        syncRoom(next, nextTurn);
        if (mode === 'ai') setGold((g) => g + 5);
        return;
      }
    }
    setSelected(p && p[0] === turn ? sq : null);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#090b10', color: '#f8fafc', paddingBottom: 80, fontFamily: 'sans-serif' }}>
      <header style={{ position: 'sticky', top: 0, zIndex: 20, background: '#0d1018', borderBottom: '1px solid #262d40', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 900, color: '#f5c542' }}>
          <Crown size={18} /> ROYAL CHESS
        </div>
        <div style={{ display: 'flex', gap: 10, fontSize: 13, fontWeight: 800 }}>
          <span style={{ color: '#f5c542', display: 'inline-flex', alignItems: 'center', gap: 4 }}><Coins size={14} />{gold}</span>
          <span style={{ color: '#4ade80', display: 'inline-flex', alignItems: 'center', gap: 4 }}><Trophy size={14} />{elo}</span>
        </div>
      </header>

      <div style={{ maxWidth: 480, margin: '0 auto', padding: '14px 12px' }}>
        {tab === 'play' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 10 }}>
              {[
                ['ai', 'Bot', Bot],
                ['pvp', '2 Kişi', Users],
                ['online', 'Online', Globe],
              ].map(([id, label, Ic]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  style={{ padding: '10px 6px', borderRadius: 12, border: mode === id ? '1.5px solid #f5c542' : '1px solid #262d40', background: mode === id ? '#1a2030' : '#121622', color: '#f8fafc', fontWeight: 800, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, cursor: 'pointer' }}
                >
                  <Ic size={18} color={mode === id ? '#f5c542' : '#94a3b8'} />
                  <span style={{ fontSize: 12 }}>{label}</span>
                </button>
              ))}
            </div>

            {mode === 'online' && (
              <div style={{ marginBottom: 10 }}>
                <input
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="4 haneli oda kodu"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1px solid #262d40', background: '#0d1018', color: '#f5c542', fontWeight: 900, fontSize: 15, boxSizing: 'border-box' }}
                />
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#94a3b8', marginBottom: 6, fontWeight: 700 }}>
              <span>{user}</span>
              <span>Sıra: {turn === 'w' ? 'Beyaz' : 'Siyah'}</span>
            </div>

            <div style={{ width: '100%', aspectRatio: '1 / 1', display: 'grid', gridTemplateColumns: 'repeat(8,1fr)', gridTemplateRows: 'repeat(8,1fr)', borderRadius: 8, overflow: 'hidden', border: '2px solid #262d40' }}>
              {Array.from({ length: 64 }).map((_, idx) => {
                const sq = flipped ? 63 - idx : idx;
                const r = sq >> 3;
                const c = sq & 7;
                const light = (r + c) % 2 === 0;
                const piece = board[sq];
                const isSel = selected === sq;
                return (
                  <button
                    key={sq}
                    type="button"
                    onClick={() => onSquare(sq)}
                    style={{
                      border: 0,
                      padding: 0,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 'clamp(22px, 6.5vw, 40px)',
                      background: isSel ? '#facc15' : light ? '#f0d9b5' : '#b58863',
                      color: piece && piece[0] === 'w' ? '#ffffff' : '#111827',
                      textShadow: piece && piece[0] === 'w' ? '0 1px 3px rgba(0,0,0,0.85)' : 'none',
                    }}
                  >
                    {piece ? GLYPHS[piece] : ''}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginTop: 12 }}>
              <button
                type="button"
                onClick={() => {
                  setBoard(START_BOARD);
                  setTurn('w');
                  setSelected(null);
                  setElo((e) => e + 10);
                  syncRoom(START_BOARD, 'w');
                }}
                style={{ padding: '11px 0', borderRadius: 12, border: 0, background: 'linear-gradient(180deg,#ffdf7e,#e0a526)', color: '#1a1205', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer' }}
              >
                <Play size={16} /> Yeni Maç
              </button>
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                style={{ padding: '11px 0', borderRadius: 12, border: '1px solid #2c3550', background: '#1a2030', color: '#f8fafc', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer' }}
              >
                <RotateCcw size={16} /> Çevir
              </button>
              <button
                type="button"
                onClick={() => setSound((s) => !s)}
                style={{ padding: '11px 0', borderRadius: 12, border: '1px solid #2c3550', background: '#1a2030', color: '#f8fafc', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer' }}
              >
                {sound ? <Volume2 size={16} /> : <VolumeX size={16} />} Ses
              </button>
            </div>
          </>
        )}

        {tab === 'crates' && (
          <div style={{ background: '#121622', border: '1px solid #262d40', borderRadius: 16, padding: 16 }}>
            <div style={{ fontWeight: 900, fontSize: 18 }}>Kasalar</div>
            <button
              type="button"
              disabled={gold < 150}
              onClick={() => setGold((g) => g - 150)}
              style={{ marginTop: 12, width: '100%', padding: '12px 0', borderRadius: 12, border: 0, background: gold >= 150 ? '#f5c542' : '#1e2436', color: gold >= 150 ? '#1a1205' : '#64748b', fontWeight: 900, cursor: gold >= 150 ? 'pointer' : 'not-allowed' }}
            >
              Çırak Sandığı Aç (150 Altın)
            </button>
          </div>
        )}

        {tab === 'inventory' && (
          <div style={{ background: '#121622', border: '1px solid #262d40', borderRadius: 16, padding: 16 }}>
            <div style={{ fontWeight: 900, fontSize: 18 }}>Dolap</div>
            <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 6 }}>Kuşanılan set: Turnuva Standart</div>
          </div>
        )}

        {tab === 'profile' && (
          <div style={{ background: '#121622', border: '1px solid #262d40', borderRadius: 16, padding: 16 }}>
            <div style={{ fontWeight: 900, fontSize: 18 }}>{user}</div>
            <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 6 }}>ELO: {elo} • Altın: {gold}</div>
            <button
              type="button"
              onClick={() => setUser('')}
              style={{ marginTop: 12, width: '100%', padding: '11px 0', borderRadius: 12, border: '1px solid rgba(248,113,113,0.45)', background: 'rgba(220,38,38,0.15)', color: '#fca5a5', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer' }}
            >
              <X size={16} /> Çıkış Yap
            </button>
          </div>
        )}
      </div>

      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#0d1018', borderTop: '1px solid #262d40', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', height: 64 }}>
        {[
          ['play', 'Oyna', Swords],
          ['crates', 'Kasalar', Package],
          ['inventory', 'Dolap', Shirt],
          ['profile', 'Profil', User],
        ].map(([id, label, Ic]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            style={{ border: 0, background: 'transparent', color: tab === id ? '#f5c542' : '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
          >
            <Ic size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RoyalChess />
    </ErrorBoundary>
  );
}
