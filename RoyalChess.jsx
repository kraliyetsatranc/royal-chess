import React, { useState, useEffect, useRef, useMemo, useCallback, memo } from 'react';
import {
  Crown, Coins, Trophy, Swords, Package, Shirt, User, Bot, Users, Timer, Zap, Flame, Sparkles,
  Cpu, Wind, Flag, RotateCcw, Volume2, VolumeX, Check, Lock, X, Shield, Gem, Gift, History,
  Star, RefreshCw, Play, Award, Shuffle, Eye, Trash2, Unlock, LayoutGrid, AlertTriangle,
  TrendingUp, TrendingDown, Minus, Infinity as InfinityIcon, ChevronLeft, Target, Search, Ban, Tv,
  Send, Clock, ShieldAlert, ShieldCheck, Activity, KeyRound, Gamepad2, LogOut, UserPlus, LogIn, EyeOff, Landmark, Orbit, Undo2,
  Plus, Globe, Cloud, CloudOff, Copy,
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getFirestore, doc, getDoc, setDoc, updateDoc, onSnapshot, collection, query, where, runTransaction, increment, deleteField,
} from 'firebase/firestore';

/* =====================================================================
   1) SATRANÇ MOTORU (Web Worker içinde de çalışır — kendi kendine yeterli)
   ===================================================================== */
// ENGINE-START
function createEngine() {
  const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  const PST = {
    p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
    ke: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50],
  };
  const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const KG = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const PROMOS = ['q', 'r', 'b', 'n'];
  const MATE = 100000;
  const FILES = 'abcdefgh';

  function initialState() {
    const b = new Array(64).fill(null);
    const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    for (let c = 0; c < 8; c++) {
      b[c] = 'b' + back[c];
      b[8 + c] = 'bp';
      b[48 + c] = 'wp';
      b[56 + c] = 'w' + back[c];
    }
    return { b, turn: 'w', cr: 'KQkq', ep: -1, half: 0, full: 1 };
  }

  function opp(c) { return c === 'w' ? 'b' : 'w'; }

  function kingSq(b, color) {
    const k = color + 'k';
    for (let i = 0; i < 64; i++) if (b[i] === k) return i;
    return -1;
  }

  function isAttacked(b, sq, by) {
    if (sq < 0) return false;
    const r = sq >> 3, c = sq & 7;
    const pr = by === 'w' ? r + 1 : r - 1;
    if (pr >= 0 && pr < 8) {
      if (c > 0 && b[pr * 8 + c - 1] === by + 'p') return true;
      if (c < 7 && b[pr * 8 + c + 1] === by + 'p') return true;
    }
    for (let i = 0; i < 8; i++) {
      const rr = r + KN[i][0], cc = c + KN[i][1];
      if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === by + 'n') return true;
    }
    for (let i = 0; i < 8; i++) {
      const rr = r + KG[i][0], cc = c + KG[i][1];
      if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === by + 'k') return true;
    }
    for (let i = 0; i < 4; i++) {
      const dr = ORTH[i][0], dc = ORTH[i][1];
      let rr = r + dr, cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const p = b[rr * 8 + cc];
        if (p) {
          if (p[0] === by && (p[1] === 'r' || p[1] === 'q')) return true;
          break;
        }
        rr += dr; cc += dc;
      }
    }
    for (let i = 0; i < 4; i++) {
      const dr = DIAG[i][0], dc = DIAG[i][1];
      let rr = r + dr, cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const p = b[rr * 8 + cc];
        if (p) {
          if (p[0] === by && (p[1] === 'b' || p[1] === 'q')) return true;
          break;
        }
        rr += dr; cc += dc;
      }
    }
    return false;
  }

  function pseudoMoves(s, capsOnly) {
    const b = s.b, us = s.turn, them = opp(us), out = [];
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p || p[0] !== us) continue;
      const t = p[1], r = i >> 3, c = i & 7;
      if (t === 'p') {
        const dir = us === 'w' ? -1 : 1, start = us === 'w' ? 6 : 1, last = us === 'w' ? 0 : 7;
        const r1 = r + dir;
        if (r1 < 0 || r1 > 7) continue;
        const f = r1 * 8 + c;
        if (!b[f]) {
          if (r1 === last) {
            for (let k = 0; k < 4; k++) out.push({ from: i, to: f, piece: p, captured: null, promo: PROMOS[k], flag: 'n' });
          } else if (!capsOnly) {
            out.push({ from: i, to: f, piece: p, captured: null, promo: null, flag: 'n' });
            const f2 = f + 8 * dir;
            if (r === start && !b[f2]) out.push({ from: i, to: f2, piece: p, captured: null, promo: null, flag: 'd' });
          }
        }
        for (let d = -1; d <= 1; d += 2) {
          const cc = c + d;
          if (cc < 0 || cc > 7) continue;
          const tsq = r1 * 8 + cc, tp = b[tsq];
          if (tp && tp[0] === them) {
            if (r1 === last) {
              for (let k = 0; k < 4; k++) out.push({ from: i, to: tsq, piece: p, captured: tp, promo: PROMOS[k], flag: 'c' });
            } else out.push({ from: i, to: tsq, piece: p, captured: tp, promo: null, flag: 'c' });
          } else if (tsq === s.ep && !tp) {
            out.push({ from: i, to: tsq, piece: p, captured: them + 'p', promo: null, flag: 'e' });
          }
        }
        continue;
      }
      if (t === 'n' || t === 'k') {
        const offs = t === 'n' ? KN : KG;
        for (let k = 0; k < 8; k++) {
          const rr = r + offs[k][0], cc = c + offs[k][1];
          if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
          const to = rr * 8 + cc, tp = b[to];
          if (!tp) { if (!capsOnly) out.push({ from: i, to, piece: p, captured: null, promo: null, flag: 'n' }); }
          else if (tp[0] === them) out.push({ from: i, to, piece: p, captured: tp, promo: null, flag: 'c' });
        }
        if (t === 'k' && !capsOnly) {
          if (us === 'w' && i === 60) {
            if (s.cr.indexOf('K') >= 0 && !b[61] && !b[62] && b[63] === 'wr' && !isAttacked(b, 60, them) && !isAttacked(b, 61, them) && !isAttacked(b, 62, them))
              out.push({ from: 60, to: 62, piece: p, captured: null, promo: null, flag: 'k' });
            if (s.cr.indexOf('Q') >= 0 && !b[59] && !b[58] && !b[57] && b[56] === 'wr' && !isAttacked(b, 60, them) && !isAttacked(b, 59, them) && !isAttacked(b, 58, them))
              out.push({ from: 60, to: 58, piece: p, captured: null, promo: null, flag: 'q' });
          } else if (us === 'b' && i === 4) {
            if (s.cr.indexOf('k') >= 0 && !b[5] && !b[6] && b[7] === 'br' && !isAttacked(b, 4, them) && !isAttacked(b, 5, them) && !isAttacked(b, 6, them))
              out.push({ from: 4, to: 6, piece: p, captured: null, promo: null, flag: 'k' });
            if (s.cr.indexOf('q') >= 0 && !b[3] && !b[2] && !b[1] && b[0] === 'br' && !isAttacked(b, 4, them) && !isAttacked(b, 3, them) && !isAttacked(b, 2, them))
              out.push({ from: 4, to: 2, piece: p, captured: null, promo: null, flag: 'q' });
          }
        }
        continue;
      }
      const dirs = t === 'b' ? DIAG : t === 'r' ? ORTH : DIAG.concat(ORTH);
      for (let k = 0; k < dirs.length; k++) {
        const dr = dirs[k][0], dc = dirs[k][1];
        let rr = r + dr, cc = c + dc;
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          const to = rr * 8 + cc, tp = b[to];
          if (!tp) {
            if (!capsOnly) out.push({ from: i, to, piece: p, captured: null, promo: null, flag: 'n' });
          } else {
            if (tp[0] === them) out.push({ from: i, to, piece: p, captured: tp, promo: null, flag: 'c' });
            break;
          }
          rr += dr; cc += dc;
        }
      }
    }
    return out;
  }

  function makeMove(s, m) {
    const b = s.b.slice();
    const us = s.turn, them = opp(us);
    let piece = b[m.from];
    b[m.from] = null;
    if (m.flag === 'e') b[(m.from >> 3) * 8 + (m.to & 7)] = null;
    if (m.promo) piece = us + m.promo;
    b[m.to] = piece;
    if (m.flag === 'k') {
      if (us === 'w') { b[61] = b[63]; b[63] = null; } else { b[5] = b[7]; b[7] = null; }
    } else if (m.flag === 'q') {
      if (us === 'w') { b[59] = b[56]; b[56] = null; } else { b[3] = b[0]; b[0] = null; }
    }
    let cr = s.cr;
    if (cr) {
      if (m.piece[1] === 'k') cr = us === 'w' ? cr.replace('K', '').replace('Q', '') : cr.replace('k', '').replace('q', '');
      if (m.from === 63 || m.to === 63) cr = cr.replace('K', '');
      if (m.from === 56 || m.to === 56) cr = cr.replace('Q', '');
      if (m.from === 7 || m.to === 7) cr = cr.replace('k', '');
      if (m.from === 0 || m.to === 0) cr = cr.replace('q', '');
    }
    return {
      b,
      turn: them,
      cr,
      ep: m.flag === 'd' ? (m.from + m.to) >> 1 : -1,
      half: m.piece[1] === 'p' || m.captured ? 0 : s.half + 1,
      full: us === 'b' ? s.full + 1 : s.full,
    };
  }

  function legalMoves(s) {
    const us = s.turn, them = opp(us);
    const ps = pseudoMoves(s, false), out = [];
    for (let i = 0; i < ps.length; i++) {
      const ns = makeMove(s, ps[i]);
      if (!isAttacked(ns.b, kingSq(ns.b, us), them)) out.push(ps[i]);
    }
    return out;
  }

  function inCheck(s) { return isAttacked(s.b, kingSq(s.b, s.turn), opp(s.turn)); }

  function insufficient(b) {
    const minors = [];
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p || p[1] === 'k') continue;
      if (p[1] === 'p' || p[1] === 'r' || p[1] === 'q') return false;
      minors.push({ t: p[1], c: p[0], sqc: ((i >> 3) + (i & 7)) % 2 });
    }
    if (minors.length <= 1) return true;
    if (minors.length === 2 && minors[0].t === 'b' && minors[1].t === 'b' && minors[0].c !== minors[1].c && minors[0].sqc === minors[1].sqc) return true;
    return false;
  }

  function gameStatus(s) {
    const legal = legalMoves(s);
    const chk = inCheck(s);
    if (!legal.length) {
      if (chk) return { over: true, winner: opp(s.turn), reason: 'Şah Mat', check: true };
      return { over: true, winner: null, reason: 'Pat', check: false };
    }
    if (s.half >= 100) return { over: true, winner: null, reason: '50 Hamle Kuralı', check: chk };
    if (insufficient(s.b)) return { over: true, winner: null, reason: 'Yetersiz Materyal', check: chk };
    return { over: false, winner: null, reason: '', check: chk };
  }

  function posKey(s) {
    let k = '';
    for (let i = 0; i < 64; i++) k += s.b[i] ? s.b[i] : '..';
    return k + s.turn + s.cr + s.ep;
  }

  function sqName(i) { return FILES[i & 7] + (8 - (i >> 3)); }

  function toSAN(s, m) {
    let san;
    if (m.flag === 'k') san = 'O-O';
    else if (m.flag === 'q') san = 'O-O-O';
    else {
      const t = m.piece[1];
      if (t === 'p') {
        san = (m.captured ? FILES[m.from & 7] + 'x' : '') + sqName(m.to) + (m.promo ? '=' + m.promo.toUpperCase() : '');
      } else {
        const others = legalMoves(s).filter((o) => o.to === m.to && o.piece === m.piece && o.from !== m.from);
        let dis = '';
        if (others.length) {
          const sameFile = others.some((o) => (o.from & 7) === (m.from & 7));
          const sameRank = others.some((o) => (o.from >> 3) === (m.from >> 3));
          if (!sameFile) dis = FILES[m.from & 7];
          else if (!sameRank) dis = String(8 - (m.from >> 3));
          else dis = sqName(m.from);
        }
        san = t.toUpperCase() + dis + (m.captured ? 'x' : '') + sqName(m.to);
      }
    }
    const ns = makeMove(s, m);
    if (inCheck(ns)) san += legalMoves(ns).length ? '+' : '#';
    return san;
  }

  function evaluate(s) {
    const b = s.b;
    let npm = 0, queens = 0, wb = 0, bb = 0;
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p) continue;
      const t = p[1];
      if (t !== 'p' && t !== 'k') npm += VAL[t];
      if (t === 'q') queens++;
      if (t === 'b') { if (p[0] === 'w') wb++; else bb++; }
    }
    const end = npm <= 2600 || (queens === 0 && npm <= 3400);
    let score = 0;
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p) continue;
      const t = p[1];
      const idx = p[0] === 'w' ? i : i ^ 56;
      const v = VAL[t] + (t === 'k' ? (end ? PST.ke[idx] : PST.k[idx]) : PST[t][idx]);
      score += p[0] === 'w' ? v : -v;
    }
    if (wb >= 2) score += 30;
    if (bb >= 2) score -= 30;
    return s.turn === 'w' ? score : -score;
  }

  function orderScore(m) {
    let sc = 0;
    if (m.captured) sc += 1000 + 10 * VAL[m.captured[1]] - VAL[m.piece[1]];
    if (m.promo) sc += 800 + VAL[m.promo];
    if (m.flag === 'k' || m.flag === 'q') sc += 50;
    return sc;
  }

  function sortMoves(ms) {
    for (let i = 0; i < ms.length; i++) ms[i]._o = orderScore(ms[i]);
    ms.sort((a, b) => b._o - a._o);
    return ms;
  }

  function timeUp(ctx) {
    ctx.nodes++;
    if (ctx.canStop && (ctx.nodes & 1023) === 0 && Date.now() > ctx.deadline) ctx.stop = true;
    return ctx.stop;
  }

  function quiesce(s, alpha, beta, ctx, qd) {
    if (timeUp(ctx)) return 0;
    const stand = evaluate(s);
    if (stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    if (qd >= 6) return stand;
    const us = s.turn, them = opp(us);
    const moves = sortMoves(pseudoMoves(s, true));
    for (let i = 0; i < moves.length; i++) {
      const ns = makeMove(s, moves[i]);
      if (isAttacked(ns.b, kingSq(ns.b, us), them)) continue;
      const sc = -quiesce(ns, -beta, -alpha, ctx, qd + 1);
      if (ctx.stop) return 0;
      if (sc >= beta) return sc;
      if (sc > alpha) alpha = sc;
    }
    return alpha;
  }

  function search(s, depth, alpha, beta, ply, ctx) {
    if (timeUp(ctx)) return 0;
    if (depth <= 0) return ctx.q ? quiesce(s, alpha, beta, ctx, 0) : evaluate(s);
    if (s.half >= 100) return 0;
    const us = s.turn, them = opp(us);
    const moves = sortMoves(pseudoMoves(s, false));
    let legal = 0, best = -Infinity;
    for (let i = 0; i < moves.length; i++) {
      const ns = makeMove(s, moves[i]);
      if (isAttacked(ns.b, kingSq(ns.b, us), them)) continue;
      legal++;
      const sc = -search(ns, depth - 1, -beta, -alpha, ply + 1, ctx);
      if (ctx.stop) return 0;
      if (sc > best) best = sc;
      if (sc > alpha) alpha = sc;
      if (alpha >= beta) break;
    }
    if (legal === 0) return inCheck(s) ? -MATE + ply : 0;
    return best;
  }

  const LEVELS = [
    { depth: 1, q: false, noise: 160, rand: 0.22 },
    { depth: 2, q: true, noise: 45, rand: 0.05 },
    { depth: 3, q: true, noise: 12, rand: 0 },
    { depth: 6, q: true, noise: 0, rand: 0 },
  ];

  function findBestMove(s, level, maxMs) {
    const cfg = LEVELS[Math.max(0, Math.min(3, level))];
    const legal = legalMoves(s);
    if (!legal.length) return null;
    if (legal.length === 1) return legal[0];
    if (cfg.rand && Math.random() < cfg.rand) return legal[Math.floor(Math.random() * legal.length)];
    const ctx = { nodes: 0, stop: false, canStop: false, deadline: Date.now() + Math.max(150, maxMs || 1000), q: cfg.q };
    let order = sortMoves(legal.slice());
    let scored = null;
    for (let d = 1; d <= cfg.depth; d++) {
      ctx.canStop = d > 1;
      const results = [];
      let alpha = -Infinity;
      let aborted = false;
      for (let i = 0; i < order.length; i++) {
        const m = order[i];
        const ns = makeMove(s, m);
        const sc = cfg.noise ? -search(ns, d - 1, -Infinity, Infinity, 1, ctx) : -search(ns, d - 1, -Infinity, -alpha, 1, ctx);
        if (ctx.stop) { aborted = true; break; }
        results.push({ m, sc });
        if (sc > alpha) alpha = sc;
      }
      if (aborted) break;
      results.sort((a, b) => b.sc - a.sc);
      scored = results;
      order = results.map((r) => r.m);
      if (results[0].sc > MATE - 200) break;
      if (Date.now() > ctx.deadline) break;
    }
    if (!scored) return order[0];
    let pick = scored[0];
    if (cfg.noise) {
      let bestV = -Infinity;
      for (let i = 0; i < scored.length; i++) {
        const v = scored[i].sc + (Math.random() * 2 - 1) * cfg.noise;
        if (v > bestV) { bestV = v; pick = scored[i]; }
      }
    }
    const mv = pick.m;
    return { from: mv.from, to: mv.to, piece: mv.piece, captured: mv.captured, promo: mv.promo, flag: mv.flag };
  }

  return { initialState, legalMoves, makeMove, inCheck, isAttacked, kingSq, gameStatus, posKey, toSAN, findBestMove, sqName, VAL };
}
// ENGINE-END

const ENGINE = createEngine();

/* =====================================================================
   2) SES MOTORU (Web Audio API — dosyasız sentez)
   ===================================================================== */
const Sound = (() => {
  let ctx = null;
  let enabled = true;
  let noiseBuf = null;
  const get = () => {
    if (!enabled || typeof window === 'undefined') return null;
    try {
      if (!ctx) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        ctx = new C();
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (e) {
      return null;
    }
  };
  const noise = (c) => {
    if (noiseBuf) return noiseBuf;
    const len = Math.floor(c.sampleRate * 1.2);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    noiseBuf = buf;
    return buf;
  };
  const knock = (c, t, o) => {
    const { freq = 900, q = 5, gain = 0.6, dur = 0.08, thump = 150 } = o || {};
    const src = c.createBufferSource();
    src.buffer = noise(c);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.03);
    if (thump) {
      const os = c.createOscillator();
      os.type = 'sine';
      os.frequency.setValueAtTime(thump, t);
      os.frequency.exponentialRampToValueAtTime(thump * 0.5, t + 0.09);
      const og = c.createGain();
      og.gain.setValueAtTime(0.0001, t);
      og.gain.exponentialRampToValueAtTime(gain * 0.7, t + 0.005);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      os.connect(og);
      og.connect(c.destination);
      os.start(t);
      os.stop(t + 0.16);
    }
  };
  const tone = (c, t, freq, dur, type, gain, slideTo) => {
    const os = c.createOscillator();
    os.type = type || 'sine';
    os.frequency.setValueAtTime(freq, t);
    if (slideTo) os.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.15, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    os.connect(g);
    g.connect(c.destination);
    os.start(t);
    os.stop(t + dur + 0.05);
  };
  const whoosh = (c, t, dur, from, to, gain) => {
    const src = c.createBufferSource();
    src.buffer = noise(c);
    const lp = c.createBiquadFilter();
    lp.type = 'bandpass';
    lp.Q.value = 1.2;
    lp.frequency.setValueAtTime(from, t);
    lp.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(lp);
    lp.connect(g);
    g.connect(c.destination);
    src.start(t);
    src.stop(t + dur + 0.05);
  };
  return {
    setEnabled(v) { enabled = !!v; },
    unlock() { get(); },
    move() { const c = get(); if (!c) return; knock(c, c.currentTime, { freq: 1150, q: 4, gain: 0.55, dur: 0.07, thump: 190 }); },
    capture() {
      const c = get(); if (!c) return;
      const t = c.currentTime;
      knock(c, t, { freq: 780, q: 3, gain: 0.85, dur: 0.09, thump: 140 });
      knock(c, t + 0.06, { freq: 1600, q: 6, gain: 0.5, dur: 0.06, thump: 0 });
    },
    castle() {
      const c = get(); if (!c) return;
      const t = c.currentTime;
      knock(c, t, { freq: 1100, q: 4, gain: 0.5, dur: 0.07, thump: 180 });
      knock(c, t + 0.11, { freq: 1000, q: 4, gain: 0.5, dur: 0.07, thump: 170 });
    },
    check() {
      const c = get(); if (!c) return;
      const t = c.currentTime;
      knock(c, t, { freq: 1000, q: 4, gain: 0.6, dur: 0.07, thump: 170 });
      tone(c, t + 0.03, 880, 0.12, 'square', 0.06);
      tone(c, t + 0.15, 1175, 0.18, 'square', 0.06);
    },
    select() { const c = get(); if (!c) return; knock(c, c.currentTime, { freq: 2600, q: 8, gain: 0.15, dur: 0.03, thump: 0 }); },
    illegal() { const c = get(); if (!c) return; tone(c, c.currentTime, 180, 0.15, 'triangle', 0.12, 120); },
    start() {
      const c = get(); if (!c) return;
      const t = c.currentTime;
      tone(c, t, 523, 0.15, 'triangle', 0.12);
      tone(c, t + 0.1, 784, 0.25, 'triangle', 0.12);
    },
    win() {
      const c = get(); if (!c) return;
      const t = c.currentTime;
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(c, t + i * 0.11, f, 0.45, 'triangle', 0.14));
      [1568, 2093, 2637].forEach((f, i) => tone(c, t + 0.6 + i * 0.07, f, 0.3, 'sine', 0.07));
    },
    lose() {
      const c = get(); if (!c) return;
      const t = c.currentTime;
      [392, 349, 311, 262].forEach((f, i) => tone(c, t + i * 0.18, f, 0.4, 'triangle', 0.13));
    },
    draw() {
      const c = get(); if (!c) return;
      const t = c.currentTime;
      tone(c, t, 440, 0.3, 'triangle', 0.12);
      tone(c, t + 0.2, 440, 0.4, 'triangle', 0.1);
    },
    tick() { const c = get(); if (!c) return; knock(c, c.currentTime, { freq: 3400, q: 9, gain: 0.22, dur: 0.025, thump: 0 }); },
    open() { const c = get(); if (!c) return; whoosh(c, c.currentTime, 0.7, 300, 3000, 0.25); },
    reveal(rarity) {
      const c = get(); if (!c) return;
      const t = c.currentTime;
      const base = { common: 392, rare: 440, veryrare: 523, legendary: 587, mythic: 659 }[rarity] || 392;
      tone(c, t, base, 0.35, 'triangle', 0.13);
      tone(c, t + 0.08, base * 1.25, 0.35, 'triangle', 0.11);
      tone(c, t + 0.16, base * 1.5, 0.5, 'triangle', 0.11);
    },
    legendary(mythic) {
      const c = get(); if (!c) return;
      const t = c.currentTime;
      knock(c, t, { freq: 120, q: 0.7, gain: 1, dur: 0.6, thump: 60 });
      whoosh(c, t, 1.4, 4000, 200, 0.3);
      const chord = mythic ? [262, 330, 392, 523, 659, 784, 1047] : [294, 370, 440, 587, 740];
      chord.forEach((f, i) => tone(c, t + 0.15 + i * 0.06, f, 1.6, i % 2 ? 'sawtooth' : 'triangle', mythic ? 0.06 : 0.07));
      for (let i = 0; i < (mythic ? 14 : 8); i++) tone(c, t + 0.5 + i * 0.07, 1800 + Math.random() * 2200, 0.2, 'sine', 0.04);
    },
    victoryEpic() {
      const c = get(); if (!c) return;
      const t = c.currentTime;
      whoosh(c, t, 0.9, 200, 5200, 0.28);
      knock(c, t + 0.05, { freq: 140, q: 0.8, gain: 1, dur: 0.5, thump: 70 });
      [196, 247, 294, 392, 494, 587, 784].forEach((f, i) => {
        tone(c, t + 0.25 + i * 0.09, f, 2.1 - i * 0.12, 'sawtooth', 0.04);
        tone(c, t + 0.25 + i * 0.09, f * 2, 1.6, 'triangle', 0.035);
      });
      [1175, 1568, 1976, 2349, 3136].forEach((f, i) => tone(c, t + 1.1 + i * 0.08, f, 0.5, 'sine', 0.05));
    },
    darkDrone() {
      const c = get(); if (!c) return;
      const t = c.currentTime;
      const os = c.createOscillator();
      os.type = 'sawtooth';
      os.frequency.setValueAtTime(82, t);
      os.frequency.exponentialRampToValueAtTime(27, t + 2.4);
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(600, t);
      lp.frequency.exponentialRampToValueAtTime(90, t + 2.4);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35, t + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
      os.connect(lp);
      lp.connect(g);
      g.connect(c.destination);
      os.start(t);
      os.stop(t + 2.7);
      tone(c, t, 55, 2.5, 'sine', 0.3, 30);
      tone(c, t + 0.1, 58.3, 2.3, 'sine', 0.12, 31);
      whoosh(c, t, 2.2, 1800, 80, 0.18);
      knock(c, t, { freq: 90, q: 0.6, gain: 0.9, dur: 0.8, thump: 45 });
      [311, 294].forEach((f, i) => tone(c, t + 0.6 + i * 0.5, f, 1.2, 'triangle', 0.03, f * 0.94));
    },
    coin() {
      const c = get(); if (!c) return;
      const t = c.currentTime;
      tone(c, t, 1320, 0.12, 'sine', 0.1);
      tone(c, t + 0.07, 1760, 0.2, 'sine', 0.1);
    },
  };
})();

/* =====================================================================
   3) OYUN VERİSİ: NADİRLİK, EŞYALAR, KASALAR, BOTLAR, SÜRELER
   ===================================================================== */
const RARITY = {
  default: { name: 'Başlangıç', color: '#8b949e', refund: 0 },
  common: { name: 'Sıradan', color: '#4b69ff', refund: 30 },
  rare: { name: 'Nadir', color: '#8847ff', refund: 80 },
  veryrare: { name: 'Çok Nadir', color: '#d32ce6', refund: 200 },
  legendary: { name: 'Efsanevi', color: '#eb4b4b', refund: 600 },
  mythic: { name: 'MİTİK 3D', color: '#ffb800', refund: 1500 },
};
const RARITY_ORDER = ['common', 'rare', 'veryrare', 'legendary', 'mythic'];
const RARITY_COLOR_NAME = { common: 'Mavi', rare: 'Mor', veryrare: 'Pembe', legendary: 'Kırmızı', mythic: 'Altın' };

const ITEMS = [
  { id: 'p_standard', cat: 'pieces', key: 'standard', name: 'Turnuva Standart', rarity: 'default', desc: 'Klasik turnuva taşları.' },
  { id: 'p_wood', cat: 'pieces', key: 'wood', name: 'Klasik Ahşap', rarity: 'common', desc: '3D cilalı akçaağaç & ceviz.' },
  { id: 'p_ice', cat: 'pieces', key: 'ice', name: 'Kutup Buzu', rarity: 'rare', desc: 'Kristal parlama ve buz mavisi hale.' },
  { id: 'p_plasma', cat: 'pieces', key: 'plasma', theme: 'neon', name: 'Siber Plazma', rarity: 'veryrare', desc: 'Neon kenarlık, nabız gibi atan elektrik.' },
  { id: 'p_imperial', cat: 'pieces', key: 'imperial', theme: 'historic', name: 'İmparatorluk Altını & Obsidyen', rarity: 'legendary', desc: 'Obsidyen üstüne kayan altın yansıma.' },
  { id: 'p_medieval', cat: 'pieces', key: 'medieval', theme: 'historic', name: 'Orta Çağ Çelik & Zırh', rarity: 'rare', desc: 'Dövme demir gövde, gümüş kılıç & kalkan amblemli karanlık şövalye taşları.' },
  { id: 'p_egypt', cat: 'pieces', key: 'egypt', theme: 'historic', name: 'Antik Mısır Firavun', rarity: 'veryrare', desc: 'Lapis lazuli mavisi ve saf altın, nemes çizgili firavun taşları.' },
  { id: 'p_tokyo', cat: 'pieces', key: 'tokyo', theme: 'neon', name: 'Siber Tokyo Neon', rarity: 'veryrare', desc: 'Çift katmanlı pembe/cyan lazer kontur, nabız gibi atan neon.' },
  { id: 'p_ottoman', cat: 'pieces', key: 'ottoman', theme: 'historic', name: 'Osmanlı Saray Mermeri', rarity: 'legendary', desc: 'Altın varaklı kabartmalı fildişi ve koyu zümrüt mermer, lale amblemli.' },
  { id: 'p_void', cat: 'pieces', key: 'void', theme: 'neon', name: 'Karanlık Galaksi (Void)', rarity: 'legendary', desc: 'Kara delik aurası yayan, etrafında yıldız tozu dönen taşlar.' },
  { id: 'p_hellfire', cat: 'pieces', key: 'hellfire', theme: 'neon', name: 'CEHENNEM ALEVİ (HELLFIRE 3D)', rarity: 'mythic', desc: 'Titreşen alevler, kor parçacıkları, derin ateş parıltısı.' },
  { id: 'b_classic', cat: 'boards', key: 'classic', name: 'Turnuva Kahvesi', rarity: 'default', desc: 'Standart turnuva tahtası.' },
  { id: 'b_emerald', cat: 'boards', key: 'emerald', name: 'Klasik Zümrüt', rarity: 'common', desc: 'Göz yormayan klasik yeşil.' },
  { id: 'b_marble', cat: 'boards', key: 'marble', theme: 'historic', name: 'Siyah Mermer & Altın', rarity: 'rare', desc: 'Damarlı siyah mermer, altın çerçeve.' },
  { id: 'b_neon', cat: 'boards', key: 'neon', theme: 'neon', name: 'Neon Siber Izgara', rarity: 'veryrare', desc: 'Parlayan siber ızgara ve tarama ışığı.' },
  { id: 'b_castle', cat: 'boards', key: 'castle', theme: 'historic', name: 'Kale Taşı Tahtası', rarity: 'rare', desc: 'Yontulmuş kale taşları, derzli surlar.' },
  { id: 'b_sandstone', cat: 'boards', key: 'sandstone', theme: 'historic', name: 'Kumtaşı & Altın Tahta', rarity: 'rare', desc: 'Firavun kumtaşı, lapis ve altın çerçeve.' },
  { id: 'b_palace', cat: 'boards', key: 'palace', theme: 'historic', name: 'Saray Mermeri Tahtası', rarity: 'veryrare', desc: 'Fildişi ve zümrüt mermer, altın derzler.' },
  { id: 'b_synthwave', cat: 'boards', key: 'synthwave', theme: 'neon', name: 'Synthwave Neon Grid', rarity: 'veryrare', desc: 'Akan pembe ızgara, gün batımı parıltısı.' },
  { id: 'b_space', cat: 'boards', key: 'space', theme: 'neon', name: 'Uzay Boşluğu Tahtası', rarity: 'legendary', desc: 'Dönen bulutsu ve göz kırpan yıldızlar.' },
  { id: 'b_lava', cat: 'boards', key: 'lava', theme: 'neon', name: 'Lav Çatlağı Tahtası', rarity: 'legendary', desc: 'Bazalt üstünde nefes alan lav çatlakları.' },
  { id: 'e_none', cat: 'effects', key: 'none', name: 'Efekt Yok', rarity: 'default', desc: 'Sade ve temiz.' },
  { id: 'e_dust', cat: 'effects', key: 'dust', name: 'Toz Bulutu', rarity: 'common', desc: 'Yenen taş toz olup dağılır.' },
  { id: 'e_confetti', cat: 'effects', key: 'confetti', name: 'Altın Konfeti', rarity: 'rare', desc: 'Altın kağıtlar havaya saçılır.' },
  { id: 'e_digital', cat: 'effects', key: 'digital', theme: 'neon', name: 'Dijital Parçalanma', rarity: 'veryrare', desc: 'Taş piksellere bölünüp glitch olur.' },
  { id: 'e_lightning', cat: 'effects', key: 'lightning', theme: 'neon', name: 'Yıldırım Çakması', rarity: 'veryrare', desc: 'Gökten kareye yıldırım iner.' },
  { id: 'e_fire', cat: 'effects', key: 'fire', name: 'Alev Patlaması', rarity: 'legendary', desc: 'Karede ateş topu infilak eder.' },
];
const ITEM_BY_ID = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
const CRATE_POOL = RARITY_ORDER.reduce((acc, r) => {
  acc[r] = ITEMS.filter((i) => i.rarity === r);
  return acc;
}, {});

const CRATES = [
  { id: 'apprentice', name: 'Çırak Sandığı', price: 150, color: '#60a5fa', color2: '#1e3a8a', icon: Package, tag: 'Standart Başlangıç', odds: { common: 78, rare: 16, veryrare: 4.9, legendary: 1, mythic: 0.1 } },
  { id: 'silver', name: 'Gümüş Sandık', price: 400, color: '#e2e8f0', color2: '#475569', icon: Shield, tag: 'Dengeli Nadirlik', odds: { common: 55, rare: 28, veryrare: 12.5, legendary: 4, mythic: 0.5 } },
  { id: 'historic', name: 'Tarihi Hazine Sandığı', price: 750, color: '#e8c171', color2: '#5b3a12', icon: Landmark, tag: 'Tarihi Setler', focus: 'historic', odds: { common: 40, rare: 33, veryrare: 18, legendary: 8, mythic: 1 } },
  { id: 'royal', name: 'Kraliyet Kasası', price: 1000, color: '#c4b5fd', color2: '#5b21b6', icon: Crown, tag: 'Yüksek Efsanevi/Mitik', odds: { common: 25, rare: 35, veryrare: 25, legendary: 12.5, mythic: 2.5 } },
  { id: 'neon', name: 'Siber Neon Kasası', price: 1800, color: '#ff2bd6', color2: '#1e0b4a', icon: Zap, tag: 'Neon • Lazer • Uzay', focus: 'neon', odds: { common: 15, rare: 30, veryrare: 32, legendary: 18, mythic: 5 } },
  { id: 'mythic', name: 'Mitik Evren Kasası', price: 3000, color: '#ffb800', color2: '#3b0764', icon: Orbit, tag: 'Mavi Çıkmaz • En Yüksek Mitik', odds: { common: 0, rare: 15, veryrare: 32, legendary: 38, mythic: 15 } },
];
const FOCUS_WEIGHT = 5;
const FOCUS_NAME = { historic: 'Tarihi / gerçekçi setler', neon: 'Neon, lazer & uzay setleri' };
function pickItem(crate, rarity) {
  const pool = CRATE_POOL[rarity];
  if (!crate || !crate.focus) return pickFrom(pool);
  const weights = pool.map((it) => (it.theme === crate.focus ? FOCUS_WEIGHT : 1));
  let x = Math.random() * weights.reduce((s, w) => s + w, 0);
  for (let i = 0; i < pool.length; i++) {
    if (x < weights[i]) return pool[i];
    x -= weights[i];
  }
  return pool[pool.length - 1];
}
function crateContents(crate) {
  const list = RARITY_ORDER.filter((r) => crate.odds[r] > 0).flatMap((r) => CRATE_POOL[r]);
  if (!crate.focus) return list;
  return [...list.filter((i) => i.theme === crate.focus), ...list.filter((i) => i.theme !== crate.focus)];
}

const CRATE_BY_ID = Object.fromEntries(CRATES.map((c) => [c.id, c]));

const BOT_LEVELS = [
  { name: 'Acemi', elo: 800, reward: 25, ms: 450, color: '#4ade80' },
  { name: 'Orta', elo: 1200, reward: 60, ms: 1000, color: '#60a5fa' },
  { name: 'Zor', elo: 1500, reward: 120, ms: 2200, color: '#fb923c' },
  { name: 'Usta', elo: 1750, reward: 250, ms: 3500, color: '#f87171' },
];
const DRAW_REWARD = 10;
const LOSS_REWARD = 5;
const AD_REWARD = 75;
const TAKEBACK_LIMIT = 2;
const BOT_TAKEBACK_ACCEPT = [0.8, 0.5, 0.2, 0.05];
const PENALTY_MS = 60000;
const ABANDON_REASON = 'Terk (Hükmen Mağlubiyet)';
const CINEMA_MS = 2600;
const AD_SECONDS = 5;
const ADMIN_PASSWORD = 'chess1337';

const TIME_CONTROLS = [
  { id: 'bullet', name: 'Bullet', sub: '1 dk', ms: 60000, icon: Zap },
  { id: 'blitz', name: 'Blitz', sub: '3 dk', ms: 180000, icon: Flame },
  { id: 'rapid', name: 'Rapid', sub: '10 dk', ms: 600000, icon: Timer },
  { id: 'none', name: 'Süresiz', sub: '∞', ms: 0, icon: InfinityIcon },
];

const PIECE_VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const ACCOUNTS_KEY = 'royal_chess_accounts_v1';
const USER_KEY_PREFIX = 'royal_chess_user_v1_';
const LAST_USER_KEY = 'royal_chess_last_user_v1';
const USER_MIN = 3;
const USER_MAX = 16;
const PASS_MIN = 4;

/* ---- Gerçek ELO sistemi (Chess.com tarzı, K=32) ---- */
const START_ELO = 400;
const MIN_ELO = 100;
const ELO_K = 32;
function eloExpected(player, opp) {
  return 1 / (1 + Math.pow(10, (opp - player) / 400));
}
function calcEloDelta(player, opp, score) {
  return Math.round(ELO_K * (score - eloExpected(player, opp)));
}

/* ---- Güvenli depolama (localStorage kapalıysa oturum belleğine düşer) ---- */
const lc = (s) => String(s || '').trim().toLowerCase();
const MEM = {};
function lsGet(k) {
  if (Object.prototype.hasOwnProperty.call(MEM, k)) return MEM[k];
  try { return window.localStorage.getItem(k); } catch (e) { return null; }
}
function lsSet(k, v) {
  try { window.localStorage.setItem(k, v); delete MEM[k]; } catch (e) { MEM[k] = v; }
}
function storageWorks() {
  try {
    const t = '__rc_test__';
    window.localStorage.setItem(t, '1');
    window.localStorage.removeItem(t);
    return true;
  } catch (e) {
    return false;
  }
}
/* Şifre düz metin saklanmaz; tarayıcı içi basit karma (cyrb53). Sunucu güvenliği DEĞİLDİR. */
function hashPw(name, pw) {
  const s = `rc|${lc(name)}|${pw}`;
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

const SIM_PLAYERS = [
  { id: 'sim1', nick: 'KaraVezir34', elo: 1684, gold: 12450, winRate: 58, games: 412, crates: 0, status: 'active' },
  { id: 'sim2', nick: 'xX_Magnus_Xx', elo: 2390, gold: 98200, winRate: 97, games: 61, crates: 0, status: 'suspicious' },
  { id: 'sim3', nick: 'AtınYolu', elo: 1122, gold: 860, winRate: 47, games: 233, crates: 0, status: 'active' },
  { id: 'sim4', nick: 'ŞahMatBey', elo: 1455, gold: 5300, winRate: 54, games: 780, crates: 0, status: 'active' },
  { id: 'sim5', nick: 'EngineAbuser99', elo: 2710, gold: 250000, winRate: 99, games: 38, crates: 0, status: 'banned' },
  { id: 'sim6', nick: 'PiyonPrensesi', elo: 932, gold: 420, winRate: 41, games: 96, crates: 0, status: 'active' },
];

const DEFAULT_PROFILE = {
  nick: 'Sen',
  status: 'active',
  gold: 150,
  elo: START_ELO,
  inv: ['p_standard', 'b_classic', 'e_none'],
  equipped: { pieces: 'p_standard', boards: 'b_classic', effects: 'e_none' },
  giftCrates: [],
  history: [],
  stats: { wins: 0, losses: 0, draws: 0, pvp: 0, goldEarned: 0, crates: 0, bestElo: START_ELO, ads: 0 },
  sound: true,
  happyHour: false,
  penaltyUntil: 0,
  players: SIM_PLAYERS,
  adminLogs: [],
  onlineSettled: [],
};

function freshProfile(name) {
  const p = JSON.parse(JSON.stringify(DEFAULT_PROFILE));
  if (name) p.nick = name;
  return p;
}

function normalizeProfile(d, name) {
  const base = freshProfile(name);
  if (!d || typeof d !== 'object') return base;
  const p = {
    ...base,
    ...d,
    stats: { ...base.stats, ...(d.stats || {}) },
    equipped: { ...base.equipped, ...(d.equipped || {}) },
    history: Array.isArray(d.history) ? d.history : [],
    giftCrates: Array.isArray(d.giftCrates) ? d.giftCrates.filter((id) => CRATE_BY_ID[id]) : [],
    players: Array.isArray(d.players) && d.players.length ? d.players : base.players,
    adminLogs: Array.isArray(d.adminLogs) ? d.adminLogs : [],
  };
  const inv = Array.isArray(d.inv) ? d.inv.filter((id) => ITEM_BY_ID[id]) : [];
  base.inv.forEach((id) => { if (!inv.includes(id)) inv.push(id); });
  p.inv = inv;
  ['pieces', 'boards', 'effects'].forEach((cat) => {
    const id = p.equipped[cat];
    if (!ITEM_BY_ID[id] || !inv.includes(id) || ITEM_BY_ID[id].cat !== cat) p.equipped[cat] = base.equipped[cat];
  });
  if (typeof p.gold !== 'number' || isNaN(p.gold)) p.gold = base.gold;
  if (typeof p.elo !== 'number' || isNaN(p.elo)) p.elo = base.elo;
  p.elo = Math.max(MIN_ELO, p.elo);
  p.nick = name || p.nick;
  p.status = ['active', 'suspicious', 'banned'].includes(d.status) ? d.status : 'active';
  p.happyHour = !!p.happyHour;
  p.onlineSettled = Array.isArray(d.onlineSettled) ? d.onlineSettled.slice(0, 40) : [];
  p.penaltyUntil = typeof p.penaltyUntil === 'number' && p.penaltyUntil > Date.now() ? p.penaltyUntil : 0;
  return p;
}

/* Her kullanıcının verisi kendi anahtarında saklanır: royal_chess_user_v1_<kullanıcıadı> */
function loadProfile(name) {
  try {
    const raw = lsGet(USER_KEY_PREFIX + lc(name));
    return normalizeProfile(raw ? JSON.parse(raw) : null, name);
  } catch (e) {
    return freshProfile(name);
  }
}

function saveProfile(name, p) {
  try {
    lsSet(USER_KEY_PREFIX + lc(name), JSON.stringify(p));
  } catch (e) {
    /* depolama dolu veya kapalı */
  }
}

function updateStoredProfile(name, fn) {
  const next = fn(loadProfile(name));
  saveProfile(name, next);
  return next;
}

/* ---------- Hesaplar (kullanıcı adı + şifre) ---------- */
function loadAccounts() {
  try {
    const raw = lsGet(ACCOUNTS_KEY);
    const o = raw ? JSON.parse(raw) : {};
    return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  } catch (e) {
    return {};
  }
}

function saveAccounts(acc) {
  lsSet(ACCOUNTS_KEY, JSON.stringify(acc));
}

function isNameTaken(name) {
  const k = lc(name);
  if (!k) return false;
  if (SIM_PLAYERS.some((p) => lc(p.nick) === k)) return true;
  return Object.prototype.hasOwnProperty.call(loadAccounts(), k);
}

function registerAccount(rawName, pw) {
  const name = String(rawName || '').trim();
  const pass = String(pw || '');
  if (name.length < USER_MIN) return { ok: false, error: `Kullanıcı adı en az ${USER_MIN} karakter olmalı.` };
  if (name.length > USER_MAX) return { ok: false, error: `Kullanıcı adı en fazla ${USER_MAX} karakter olabilir.` };
  if (pass.length < PASS_MIN) return { ok: false, error: `Şifre en az ${PASS_MIN} karakter olmalı.` };
  if (isNameTaken(name)) return { ok: false, error: 'Bu kullanıcı adı zaten alınmış, başka bir isim seçin' };
  const acc = loadAccounts();
  acc[lc(name)] = { name, hash: hashPw(name, pass), createdAt: Date.now() };
  saveAccounts(acc);
  saveProfile(name, freshProfile(name));
  lsSet(LAST_USER_KEY, name);
  return { ok: true, name };
}

function loginAccount(rawName, pw) {
  const name = String(rawName || '').trim();
  const pass = String(pw || '');
  if (!name) return { ok: false, error: 'Kullanıcı adını gir.' };
  if (!pass) return { ok: false, error: 'Şifreni gir.' };
  const a = loadAccounts()[lc(name)];
  if (!a) return { ok: false, error: 'Bu kullanıcı adıyla kayıtlı hesap bulunamadı. Kayıt Ol sekmesini dene.' };
  if (a.hash !== hashPw(a.name, pass)) return { ok: false, error: 'Şifre hatalı. Lütfen tekrar dene.' };
  if (loadProfile(a.name).status === 'banned') return { ok: false, error: 'Bu hesap yönetici tarafından banlandı.' };
  lsSet(LAST_USER_KEY, a.name);
  return { ok: true, name: a.name };
}

/* Admin paneli için: kayıtlı tüm hesaplar (giriş yapmış olan hariç) */
function listRegisteredUsers(exceptKey) {
  const acc = loadAccounts();
  return Object.keys(acc)
    .filter((k) => k !== exceptKey)
    .map((k) => {
      const p = loadProfile(acc[k].name);
      const st = p.stats;
      const total = st.wins + st.losses + st.draws;
      return {
        id: `u:${k}`, user: true, name: acc[k].name, nick: acc[k].name, elo: p.elo, gold: p.gold,
        winRate: total ? Math.round((st.wins / total) * 100) : 0, games: total, crates: p.giftCrates.length, status: p.status, penaltyUntil: p.penaltyUntil,
      };
    });
}

function rollRarity(odds) {
  const total = RARITY_ORDER.reduce((s, r) => s + (odds[r] || 0), 0);
  let x = Math.random() * total;
  for (const r of RARITY_ORDER) {
    const w = odds[r] || 0;
    if (w <= 0) continue;
    if (x < w) return r;
    x -= w;
  }
  return RARITY_ORDER.find((r) => (odds[r] || 0) > 0) || 'common';
}

function pickFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function rankTitle(elo) {
  if (elo < 900) return 'Çaylak';
  if (elo < 1200) return 'Kalfa';
  if (elo < 1500) return 'Turnuva Oyuncusu';
  if (elo < 1800) return 'Usta';
  if (elo < 2100) return 'Uluslararası Usta';
  return 'Büyükusta';
}

function fmtClock(ms) {
  const v = Math.max(0, ms);
  const totalSec = Math.floor(v / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  if (v < 10000) return `${m}:${String(s).padStart(2, '0')}.${Math.floor((v % 1000) / 100)}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function fmtNum(n) {
  return Math.round(n).toLocaleString('tr-TR');
}

/* =====================================================================
   4) TAŞ SETLERİ, TAHTALAR, 3D SVG ÇİZİMLERİ
   ===================================================================== */
const SETS = {
  standard: {
    cls: '',
    w: { stops: ['#ffffff', '#eeeeee', '#bdbdbd'], stroke: '#2a2a2a' },
    b: { stops: ['#6e6e6e', '#3a3a3a', '#111111'], stroke: '#000000', detail: '#9a9a9a' },
  },
  wood: {
    cls: 'set-wood',
    w: { stops: ['#f9e6bd', '#e0b778', '#a8743a'], stroke: '#5b3818', grain: true },
    b: { stops: ['#94603a', '#5e3419', '#2a1408'], stroke: '#140802', grain: true, detail: '#c08a5a' },
  },
  ice: {
    cls: 'set-ice',
    w: { stops: ['#ffffff', '#dcf7ff', '#8fdcf8'], stroke: '#e9fcff', sw: 2.6, detail: '#5bbfe6' },
    b: { stops: ['#4a93c4', '#1c4c76', '#0a1f3c'], stroke: '#aef0ff', sw: 2.6, detail: '#aef0ff' },
  },
  plasma: {
    cls: 'set-plasma',
    electric: true,
    w: { stops: ['#f2feff', '#93f7ff', '#1fb3d4'], stroke: '#00f0ff', sw: 2.6, detail: '#ff2bd6' },
    b: { stops: ['#43106a', '#1d0536', '#0a0016'], stroke: '#ff2bd6', sw: 2.6, detail: '#00f0ff' },
  },
  imperial: {
    cls: 'set-imperial',
    shine: true,
    w: { stops: ['#fff7cc', '#f4cd55', '#b5810f', '#6a4400'], stroke: '#4a2e00', detail: '#7a5200' },
    b: { stops: ['#4c4c58', '#1b1b22', '#050507'], stroke: '#e7b52c', sw: 2.6, detail: '#f4cd55' },
  },
  ottoman: {
    cls: 'set-ottoman',
    pattern: 'pc-marble',
    emblem: 'tulip',
    goldBand: true,
    w: { stops: ['#fffdf6', '#f3ead3', '#d9c8a2'], stroke: '#9a7212', sw: 2.4, detail: '#c9a227', emblem: '#c9a227' },
    b: { stops: ['#237a5d', '#0e3b2d', '#03140e'], stroke: '#e7b52c', sw: 2.4, detail: '#f4cd55', emblem: '#f4cd55' },
  },
  medieval: {
    cls: 'set-medieval',
    pattern: 'pc-hammer',
    emblem: 'shield',
    w: { stops: ['#f5f7fa', '#bcc4cf', '#707b89', '#353d48'], stroke: '#1c2128', sw: 2.4, detail: '#3f4753', emblem: '#e5e9ef' },
    b: { stops: ['#4d525b', '#25282e', '#0a0b0e'], stroke: '#a3adba', sw: 2.4, detail: '#cfd6df', emblem: '#cfd6df' },
  },
  egypt: {
    cls: 'set-egypt',
    pattern: { w: 'pc-nemes-w', b: 'pc-nemes-b' },
    emblem: 'ankh',
    shine: true,
    w: { stops: ['#fff3c4', '#f2c94c', '#c8901a', '#7a5100'], stroke: '#5a3b00', sw: 2.4, detail: '#1d3f8f', emblem: '#1d3f8f' },
    b: { stops: ['#3d68dc', '#1d3f8f', '#0a1a46'], stroke: '#ffd75e', sw: 2.5, detail: '#ffd75e', emblem: '#ffd75e' },
  },
  tokyo: {
    cls: 'set-tokyo',
    neonDouble: true,
    w: { stops: ['#fff0fb', '#ff9fe5', '#ff2bd6'], stroke: '#ff2bd6', sw: 3.4, detail: '#00f0ff', inner: '#00f0ff' },
    b: { stops: ['#0d2142', '#071026', '#020611'], stroke: '#00f0ff', sw: 3.4, detail: '#ff2bd6', inner: '#ff2bd6' },
  },
  void: {
    cls: 'set-void',
    aura: true,
    pattern: 'pc-stars',
    w: { stops: ['#f5edff', '#bb96ff', '#6b3fd1', '#26104f'], stroke: '#ede0ff', sw: 2.4, detail: '#26104f' },
    b: { stops: [{ c: '#3b1670', a: '#3b1670;#5b21b6;#3b1670' }, '#14062b', '#020005'], stroke: '#a78bfa', sw: 2.5, detail: '#c4b5fd', dur: '2.4s' },
  },
  hellfire: {
    cls: 'set-hellfire',
    fire: true,
    w: {
      stops: ['#fff6cf', { c: '#ffb22e', a: '#ffb22e;#ffd257;#ff9a1a;#ffb22e' }, { c: '#ff5a00', a: '#ff5a00;#ff3300;#ff7a00;#ff5a00' }, '#7a1400'],
      stroke: '#ffe08a', sw: 2.4, detail: '#7a1400', dur: '1.1s',
    },
    b: {
      stops: [{ c: '#6a1200', a: '#6a1200;#a32300;#6a1200' }, '#2a0500', '#0a0000'],
      stroke: '#ff5a1f', sw: 2.6, detail: '#ff8a3d', dur: '0.9s',
    },
  },
};

const BOARDS = {
  classic: {
    light: '#f0d9b5', dark: '#b58863', lt: '#b58863', dt: '#f0d9b5',
    last: 'rgba(255, 221, 0, 0.38)', sel: 'rgba(255, 221, 0, 0.5)', frame: '0 10px 30px rgba(0,0,0,.5)',
    dot: 'rgba(0,0,0,.22)', ring: 'rgba(0,0,0,.22)',
  },
  emerald: {
    light: '#eeeed2', dark: '#769656', lt: '#769656', dt: '#eeeed2',
    last: 'rgba(255, 255, 51, 0.42)', sel: 'rgba(255, 255, 51, 0.55)', frame: '0 10px 30px rgba(0,0,0,.5)',
    dot: 'rgba(0,0,0,.2)', ring: 'rgba(0,0,0,.2)',
  },
  marble: {
    light: 'radial-gradient(circle at 25% 20%, rgba(255,255,255,.16), transparent 45%), linear-gradient(135deg,#6b6b72 0%,#45454c 40%,#7c7c84 47%,#45454c 54%,#55555c 100%)',
    dark: 'radial-gradient(circle at 70% 70%, rgba(231,181,44,.08), transparent 50%), linear-gradient(135deg,#18181b 0%,#0b0b0c 46%,#26262a 49%,#0c0c0d 53%,#141416 100%)',
    lt: '#e7b52c', dt: '#e7b52c', sq: 'inset 0 0 0 0.5px rgba(231,181,44,.35)',
    last: 'rgba(231, 181, 44, 0.32)', sel: 'rgba(231, 181, 44, 0.5)',
    frame: '0 0 0 3px #b8860b, 0 0 0 5px #3a2a05, 0 0 0 6px #f4cd55, 0 12px 34px rgba(0,0,0,.7)',
    dot: 'rgba(244,205,85,.55)', ring: 'rgba(244,205,85,.6)',
  },
  neon: {
    light: 'linear-gradient(135deg,#121a3a,#0d1430)', dark: 'linear-gradient(135deg,#060a1a,#03050f)',
    lt: '#00f0ff', dt: '#ff2bd6', sq: 'inset 0 0 0 1px rgba(0,240,255,.16)',
    last: 'rgba(0, 240, 255, 0.22)', sel: 'rgba(255, 43, 214, 0.35)', frameCls: 'neon-frame', overlay: 'neon',
    dot: 'rgba(0,240,255,.7)', ring: 'rgba(0,240,255,.75)',
  },
  palace: {
    light: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,.55), transparent 45%), linear-gradient(135deg,#f8f2e4 0%,#eadfc6 44%,#f6eedb 50%,#e2d4b4 100%)',
    dark: 'radial-gradient(circle at 70% 70%, rgba(244,205,85,.14), transparent 50%), linear-gradient(135deg,#21725a 0%,#0f4535 44%,#2c7d61 50%,#0c382a 100%)',
    lt: '#0f4535', dt: '#f4cd55', sq: 'inset 0 0 0 0.7px rgba(201,162,39,.6)',
    last: 'rgba(244,205,85,.4)', sel: 'rgba(244,205,85,.58)',
    frame: '0 0 0 3px #c9a227, 0 0 0 6px #0b2a20, 0 0 0 7px #f4cd55, 0 12px 34px rgba(0,0,0,.7)',
    dot: 'rgba(11,42,32,.45)', ring: 'rgba(11,42,32,.5)',
  },
  castle: {
    light: 'repeating-linear-gradient(0deg, rgba(0,0,0,.2) 0 1px, transparent 1px 25%), radial-gradient(circle at 30% 30%, rgba(255,255,255,.12), transparent 50%), linear-gradient(135deg,#aaa69c,#8b867b)',
    dark: 'repeating-linear-gradient(0deg, rgba(0,0,0,.35) 0 1px, transparent 1px 25%), radial-gradient(circle at 70% 70%, rgba(255,255,255,.06), transparent 50%), linear-gradient(135deg,#56534d,#383631)',
    lt: '#383631', dt: '#d4cfc5', sq: 'inset 0 0 0 1px rgba(0,0,0,.35), inset 2px 2px 0 rgba(255,255,255,.07)',
    last: 'rgba(214,170,80,.4)', sel: 'rgba(214,170,80,.58)',
    frame: '0 0 0 4px #2b2926, 0 0 0 6px #6b675f, 0 12px 30px rgba(0,0,0,.7)', dot: 'rgba(0,0,0,.32)', ring: 'rgba(0,0,0,.38)',
  },
  sandstone: {
    light: 'radial-gradient(circle at 20% 30%, rgba(255,255,255,.2), transparent 40%), linear-gradient(135deg,#efd7a6,#d8b673)',
    dark: 'radial-gradient(circle at 60% 60%, rgba(255,215,94,.28), transparent 55%), linear-gradient(135deg,#b27c2c,#875816)',
    lt: '#875816', dt: '#ffe9a8', sq: 'inset 0 0 0 0.7px rgba(122,81,0,.45)',
    last: 'rgba(58,99,214,.34)', sel: 'rgba(58,99,214,.48)',
    frame: '0 0 0 3px #ffd75e, 0 0 0 6px #1d3f8f, 0 0 0 7px #ffd75e, 0 12px 30px rgba(0,0,0,.6)',
    dot: 'rgba(29,63,143,.5)', ring: 'rgba(29,63,143,.55)',
  },
  synthwave: {
    light: 'linear-gradient(180deg,#2c0c4e,#1a0633)', dark: 'linear-gradient(180deg,#14052a,#08021a)',
    lt: '#ff6be6', dt: '#00f0ff', sq: 'inset 0 0 0 1px rgba(255,43,214,.38)',
    last: 'rgba(255,43,214,.3)', sel: 'rgba(0,240,255,.34)', frameCls: 'synth-frame', overlay: 'synth',
    dot: 'rgba(0,240,255,.85)', ring: 'rgba(255,43,214,.9)',
  },
  space: {
    light: 'radial-gradient(1px 1px at 30% 40%, #fff, transparent), radial-gradient(1px 1px at 70% 75%, rgba(255,255,255,.7), transparent), linear-gradient(135deg,#1c1339,#0f0a24)',
    dark: 'radial-gradient(1px 1px at 60% 20%, rgba(255,255,255,.85), transparent), radial-gradient(1px 1px at 20% 80%, rgba(200,180,255,.7), transparent), linear-gradient(135deg,#07051a,#020108)',
    lt: '#c4b5fd', dt: '#a78bfa', sq: 'inset 0 0 0 0.5px rgba(139,92,246,.28)',
    last: 'rgba(139,92,246,.38)', sel: 'rgba(196,181,253,.42)', frameCls: 'space-frame', overlay: 'space',
    dot: 'rgba(196,181,253,.8)', ring: 'rgba(167,139,250,.9)',
  },
  lava: {
    light: 'radial-gradient(circle at 30% 30%, rgba(255,120,40,.10), transparent 55%), linear-gradient(135deg,#43302a,#2c1e19)',
    dark: 'radial-gradient(circle at 60% 60%, rgba(255,80,0,.12), transparent 60%), linear-gradient(135deg,#1b100c,#0e0806)',
    lt: '#ff8a3d', dt: '#ff8a3d', sq: 'inset 0 0 0 0.5px rgba(0,0,0,.5)',
    last: 'rgba(255, 110, 0, 0.32)', sel: 'rgba(255, 140, 0, 0.45)', frameCls: 'lava-frame', overlay: 'lava',
    dot: 'rgba(255,140,40,.7)', ring: 'rgba(255,120,30,.75)',
  },
};

const BASE_SHAPES = [
  ['path', 'M21 92 Q21 84 30 83 L70 83 Q79 84 79 92 Z'],
  ['path', 'M29 83 L33 75 L67 75 L71 83 Z'],
];
const SHAPES = {
  p: {
    body: [...BASE_SHAPES, ['path', 'M41 52 Q38 66 33 75 L67 75 Q62 66 59 52 Z'], ['path', 'M38 52 L62 52 L59 46 L41 46 Z'], ['circle', 50, 33, 13.5]],
    detail: [],
  },
  r: {
    body: [...BASE_SHAPES, ['path', 'M34 75 L37 45 L63 45 L66 75 Z'], ['path', 'M30 45 L70 45 L67 38 L33 38 Z'], ['path', 'M30 38 L30 19 L39.5 19 L39.5 26 L45.5 26 L45.5 19 L54.5 19 L54.5 26 L60.5 26 L60.5 19 L70 19 L70 38 Z']],
    detail: [['path', 'M37 58 L63 58']],
  },
  n: {
    body: [...BASE_SHAPES, ['path', 'M33 75 C32 63 39 56 45 50 C39 50 33 54 28 52 C21 49 21 42 26 38 L41 25 L40 13 L49 21 C65 20 76 35 73 56 L71 75 Z']],
    detail: [['circle', 40, 33, 2.4], ['path', 'M59 25 C68 34 70 51 65 72'], ['path', 'M26 46 L30 45']],
  },
  b: {
    body: [...BASE_SHAPES, ['path', 'M40 75 Q41 62 44 55 L56 55 Q59 62 60 75 Z'], ['path', 'M37 55 L63 55 L60 48 L40 48 Z'], ['path', 'M50 15 C63 25 66 38 58 48 L42 48 C34 38 37 25 50 15 Z'], ['circle', 50, 12, 4.5]],
    detail: [['path', 'M55 24 L47 37']],
  },
  q: {
    body: [...BASE_SHAPES, ['path', 'M31 75 L33 67 L67 67 L69 75 Z'], ['path', 'M33 67 L22 31 L37 50 L39 23 L47 48 L50 18 L53 48 L61 23 L63 50 L78 31 L67 67 Z'], ['circle', 22, 28, 4.5], ['circle', 39, 20, 4.5], ['circle', 50, 14, 5], ['circle', 61, 20, 4.5], ['circle', 78, 28, 4.5]],
    detail: [['path', 'M34 61 L66 61']],
  },
  k: {
    body: [...BASE_SHAPES, ['path', 'M32 75 C27 61 29 49 38 45 L62 45 C71 49 73 61 68 75 Z'], ['path', 'M36 45 L64 45 L60 37 L40 37 Z'], ['rect', 46, 7, 8, 31, 2], ['rect', 38.5, 13, 23, 7.5, 2]],
    detail: [['path', 'M35 62 L65 62']],
  },
};

function renderShape(sh, key, props) {
  if (sh[0] === 'path') return <path key={key} d={sh[1]} {...props} />;
  if (sh[0] === 'circle') return <circle key={key} cx={sh[1]} cy={sh[2]} r={sh[3]} {...props} />;
  return <rect key={key} x={sh[1]} y={sh[2]} width={sh[3]} height={sh[4]} rx={sh[5] || 0} {...props} />;
}

function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute', width: 0, height: 0 }} aria-hidden="true">
      <defs>
        {Object.entries(SETS).map(([key, set]) =>
          ['w', 'b'].map((col) => {
            const st = set[col];
            const n = st.stops.length;
            return (
              <linearGradient key={`${key}-${col}`} id={`grad-${key}-${col}`} x1="0.1" y1="0" x2="0.85" y2="1">
                {st.stops.map((s, i) => {
                  const off = n === 1 ? 0 : i / (n - 1);
                  if (typeof s === 'string') return <stop key={i} offset={off} stopColor={s} />;
                  return (
                    <stop key={i} offset={off} stopColor={s.c}>
                      <animate attributeName="stop-color" values={s.a} dur={st.dur || '1.2s'} repeatCount="indefinite" />
                    </stop>
                  );
                })}
              </linearGradient>
            );
          })
        )}
        <radialGradient id="pc-hl" cx="0.32" cy="0.22" r="0.75">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.62" />
          <stop offset="0.35" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pc-shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="0.65" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id="pc-shine" x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.42" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fffbe6" stopOpacity="0.85" />
          <stop offset="0.58" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
          <animateTransform attributeName="gradientTransform" type="translate" values="-1.2 0; 1.2 0; 1.2 0" keyTimes="0; 0.55; 1" dur="3.2s" repeatCount="indefinite" />
        </linearGradient>
        <pattern id="pc-grain" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(78)">
          <path d="M0 3.5 Q1.75 2.2 3.5 3.5 T7 3.5" stroke="rgba(70,35,10,.38)" strokeWidth="1.1" fill="none" />
        </pattern>
        <pattern id="pc-marble" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <path d="M0 8 C6 5 9 12 14 9 S22 4 26 7" stroke="rgba(201,162,39,.45)" strokeWidth="0.9" fill="none" />
          <path d="M0 19 C5 21 10 16 16 19 S23 22 26 20" stroke="rgba(255,255,255,.28)" strokeWidth="0.7" fill="none" />
        </pattern>
        <pattern id="pc-hammer" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1.3" fill="rgba(0,0,0,.22)" />
          <circle cx="7" cy="6.5" r="1" fill="rgba(255,255,255,.18)" />
        </pattern>
        <pattern id="pc-nemes-w" width="100" height="7" patternUnits="userSpaceOnUse">
          <rect y="0" width="100" height="3" fill="rgba(29,63,143,.42)" />
        </pattern>
        <pattern id="pc-nemes-b" width="100" height="7" patternUnits="userSpaceOnUse">
          <rect y="0" width="100" height="3" fill="rgba(255,215,94,.4)" />
        </pattern>
        <pattern id="pc-stars" width="17" height="17" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="4" r="0.7" fill="rgba(255,255,255,.85)" />
          <circle cx="12" cy="11" r="0.5" fill="rgba(221,214,254,.8)" />
          <circle cx="8" cy="15" r="0.35" fill="rgba(255,255,255,.7)" />
        </pattern>
        <linearGradient id="pc-goldleaf" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a5a00" />
          <stop offset="0.35" stopColor="#ffe08a" />
          <stop offset="0.55" stopColor="#c58a12" />
          <stop offset="0.8" stopColor="#fff1b8" />
          <stop offset="1" stopColor="#8a5a00" />
        </linearGradient>
        <filter id="lava-blur" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
    </svg>
  );
}

const FireFX = memo(function FireFX() {
  return (
    <div className="fire-fx" aria-hidden="true">
      <span className="flame f1" />
      <span className="flame f2" />
      <span className="flame f3" />
      <span className="ember e1" />
      <span className="ember e2" />
      <span className="ember e3" />
      <span className="ember e4" />
    </div>
  );
});

const EMBLEMS = {
  tulip: (c) => [
    <path key="t1" d="M50 74.6 C47.2 76.6 47.4 79.6 50 82 C52.6 79.6 52.8 76.6 50 74.6 Z" fill={c} stroke="rgba(0,0,0,.35)" strokeWidth="0.5" />,
    <path key="t2" d="M46.2 77 C46.6 80.2 48.6 81.6 50 82 C51.4 81.6 53.4 80.2 53.8 77" fill="none" stroke={c} strokeWidth="0.9" />,
  ],
  shield: (c) => [
    <path key="s1" d="M46 75.6 L54 75.6 L54 79 C54 81.4 52.1 82.4 50 83 C47.9 82.4 46 81.4 46 79 Z" fill={c} stroke="rgba(0,0,0,.55)" strokeWidth="0.6" />,
    <path key="s2" d="M50 76.4 L50 82 M47.6 78.4 L52.4 78.4" stroke="rgba(0,0,0,.6)" strokeWidth="0.9" />,
  ],
  ankh: (c) => [
    <circle key="a1" cx="50" cy="76.7" r="1.7" fill="none" stroke={c} strokeWidth="1.1" />,
    <path key="a2" d="M50 78.4 L50 82.6 M47.4 79.4 L52.6 79.4" stroke={c} strokeWidth="1.2" strokeLinecap="round" />,
  ],
};

const PieceSVG = memo(function PieceSVG({ piece, setKey }) {
  const set = SETS[setKey] || SETS.standard;
  const col = piece[0];
  const shp = SHAPES[piece[1]];
  const st = set[col];
  const fill = `url(#grad-${SETS[setKey] ? setKey : 'standard'}-${col})`;
  const sw = st.sw || 2.2;
  return (
    <div className={`piece-wrap ${set.cls}`}>
      {set.fire && <FireFX />}
      {setKey === 'ice' && <span className="ice-spark" />}
      {set.aura && <span className="void-aura" />}
      {set.aura && <span className="void-orbit"><i /><i /><i /></span>}
      <svg viewBox="0 0 100 100" className="piece-svg">
        {shp.body.map((s, i) => renderShape(s, 'b' + i, { fill, stroke: st.stroke, strokeWidth: sw, strokeLinejoin: 'round' }))}
        {st.grain && shp.body.map((s, i) => renderShape(s, 'g' + i, { fill: 'url(#pc-grain)', stroke: 'none' }))}
        {set.pattern && shp.body.map((s, i) => renderShape(s, 'p' + i, { fill: `url(#${typeof set.pattern === 'string' ? set.pattern : set.pattern[col]})`, stroke: 'none' }))}
        {set.goldBand && renderShape(BASE_SHAPES[1], 'gb', { fill: 'url(#pc-goldleaf)', stroke: '#6b4500', strokeWidth: 0.8 })}
        {shp.body.map((s, i) => renderShape(s, 's' + i, { fill: 'url(#pc-shade)', stroke: 'none' }))}
        {shp.body.map((s, i) => renderShape(s, 'h' + i, { fill: 'url(#pc-hl)', stroke: 'none' }))}
        {set.shine && shp.body.map((s, i) => renderShape(s, 'x' + i, { fill: 'url(#pc-shine)', stroke: 'none' }))}
        {set.electric && shp.body.map((s, i) => renderShape(s, 'e' + i, { fill: 'none', stroke: col === 'w' ? '#ff2bd6' : '#00f0ff', strokeWidth: 2.2, className: 'electric-stroke' }))}
        {set.neonDouble && shp.body.map((s, i) => renderShape(s, 'n' + i, { fill: 'none', stroke: st.inner, strokeWidth: 1.1, className: 'neon-inner' }))}
        {shp.detail.map((s, i) => renderShape(s, 'd' + i, { fill: 'none', stroke: st.detail || st.stroke, strokeWidth: 2.4, strokeLinecap: 'round' }))}
        {set.emblem && EMBLEMS[set.emblem](st.emblem || st.detail)}
      </svg>
    </div>
  );
});

/* =====================================================================
   5) YEME / MAT EFEKTLERİ (Finisher)
   ===================================================================== */
const FX_COLORS = {
  shards: '#ffe58a', ash: '#52525b',
  dust: '#c9c2b4', confetti: '#ffd54a', digital: '#00f0ff', lightning: '#9fe8ff', fire: '#ff6a00', hit: '#ff4d4d', mate: '#ffd54a', none: '#ffd54a',
};

function rnd(a, b) { return a + Math.random() * (b - a); }

function makeParts(type, big) {
  const k = big ? 2.2 : 1;
  const parts = [];
  if (type === 'dust') {
    for (let i = 0; i < 12; i++) {
      const a = rnd(0, Math.PI * 2), d = rnd(0.35, 0.8) * k;
      parts.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d - 0.15, rot: 0, w: rnd(0.18, 0.34), h: 0, color: pickFrom(['#d9d2c3', '#b8ad98', '#ece6da']), dur: rnd(650, 950) * (big ? 1.4 : 1), delay: rnd(0, 80), s2: rnd(1.6, 2.6), round: true, blur: true });
    }
  } else if (type === 'confetti') {
    for (let i = 0; i < (big ? 46 : 26); i++) {
      const a = rnd(-Math.PI, 0), d = rnd(0.6, 1.4) * k;
      parts.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d - 0.3, fall: rnd(0.4, 1.0) * k, rot: rnd(-540, 540), w: rnd(0.06, 0.1), h: rnd(0.12, 0.2), color: pickFrom(['#ffd54a', '#ffb300', '#fff3b0', '#e7b52c', '#ffffff']), dur: rnd(900, 1300) * (big ? 1.3 : 1), delay: rnd(0, 120), s2: 0.9, cls: 'confetti' });
    }
  } else if (type === 'digital') {
    for (let i = 0; i < (big ? 40 : 24); i++) {
      const dx = rnd(-0.9, 0.9) * k, dy = rnd(-0.9, 0.9) * k;
      const s = rnd(0.07, 0.16);
      parts.push({ dx, dy, rot: 0, w: s, h: s, color: pickFrom(['#00f0ff', '#ff2bd6', '#ffffff', '#7c4dff', '#39ff14']), dur: rnd(500, 900) * (big ? 1.4 : 1), delay: rnd(0, 150), s2: rnd(0.2, 0.8), cls: 'digital', glow: true });
    }
  } else if (type === 'lightning') {
    for (let i = 0; i < (big ? 24 : 14); i++) {
      const a = rnd(0, Math.PI * 2), d = rnd(0.4, 1.0) * k;
      parts.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d, rot: rnd(0, 360), w: rnd(0.04, 0.07), h: rnd(0.15, 0.3), color: pickFrom(['#ffffff', '#9fe8ff', '#5ad1ff']), dur: rnd(350, 600), delay: rnd(120, 220), s2: 0.3, glow: true });
    }
  } else if (type === 'fire') {
    for (let i = 0; i < (big ? 40 : 22); i++) {
      const a = rnd(-Math.PI * 0.95, -Math.PI * 0.05), d = rnd(0.4, 1.1) * k;
      parts.push({ dx: Math.cos(a) * d * 0.8, dy: Math.sin(a) * d - 0.2 * k, rot: 0, w: rnd(0.1, 0.22), h: 0, color: pickFrom(['#ffd36b', '#ff9a1f', '#ff5a00', '#ff2a00']), dur: rnd(600, 1000) * (big ? 1.3 : 1), delay: rnd(0, 120), s2: rnd(0.1, 0.4), round: true, glow: true });
    }
  } else if (type === 'shards') {
    for (let i = 0; i < 34; i++) {
      const a = rnd(0, Math.PI * 2), d = rnd(0.8, 2.6);
      parts.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d - 0.4, rot: rnd(-720, 720), w: rnd(0.07, 0.15), h: rnd(0.16, 0.34), color: pickFrom(['#fff7d6', '#ffd54a', '#7df9ff', '#ffffff']), dur: rnd(900, 1600), delay: rnd(260, 420), s2: 0.2, glow: true, clip: true });
    }
  } else if (type === 'ash') {
    for (let i = 0; i < 30; i++) {
      parts.push({ dx: rnd(-0.6, 0.9), dy: rnd(-2.4, -0.9), rot: rnd(-90, 90), w: rnd(0.08, 0.26), h: 0, color: pickFrom(['#0b0b0d', '#1c1c21', '#33333a', '#52525b']), dur: rnd(1500, 2300), delay: rnd(300, 900), s2: rnd(2, 3.5), round: true, blur: true });
    }
  } else if (type === 'hit') {
    for (let i = 0; i < 8; i++) {
      const a = rnd(0, Math.PI * 2), d = rnd(0.3, 0.55);
      parts.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d, rot: 0, w: 0.07, h: 0, color: '#ff6b6b', dur: 450, delay: 0, s2: 0.2, round: true, glow: true });
    }
  } else {
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2, d = 0.9 * k;
      parts.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d, rot: 0, w: 0.09, h: 0, color: '#ffd54a', dur: 900, delay: 0, s2: 0.3, round: true, glow: true });
    }
  }
  return parts;
}

const FxBurst = memo(function FxBurst({ fx, size }) {
  const color = FX_COLORS[fx.type] || '#fff';
  const k = fx.big ? 2.2 : 1;
  return (
    <div className="fx-box" style={{ width: size, height: size }}>
      {fx.type === 'fire' && <span className="fx-burst" style={{ '--k': k, background: 'radial-gradient(circle, #fff6c8 0%, #ffb22e 28%, #ff4a00 55%, rgba(255,40,0,0) 72%)' }} />}
      {fx.type === 'dust' && <span className="fx-burst" style={{ '--k': k * 0.9, background: 'radial-gradient(circle, rgba(230,222,205,.9) 0%, rgba(190,180,160,.5) 45%, rgba(150,140,120,0) 72%)' }} />}
      {fx.type === 'digital' && <span className="fx-glitch" style={{ '--k': k }} />}
      {fx.type === 'lightning' && (
        <>
          <svg className="fx-bolt" viewBox="0 0 40 200" preserveAspectRatio="none" style={{ width: size * 0.7 * k, height: size * 4 * k }}>
            <polyline points="22,0 12,60 26,70 8,130 24,138 18,200" fill="none" stroke="#e6fbff" strokeWidth="4" strokeLinejoin="round" />
            <polyline points="22,0 12,60 26,70 8,130 24,138 18,200" fill="none" stroke="#5ad1ff" strokeWidth="9" strokeOpacity="0.45" strokeLinejoin="round" />
          </svg>
          <span className="fx-burst" style={{ '--k': k, background: 'radial-gradient(circle, #ffffff 0%, #9fe8ff 30%, rgba(90,209,255,0) 70%)', animationDuration: '450ms' }} />
        </>
      )}
      {fx.type === 'shards' && (
        <>
          <span className="fx-burst" style={{ '--k': k, background: 'radial-gradient(circle, #ffffff 0%, #ffe58a 30%, rgba(125,249,255,.5) 50%, rgba(255,213,74,0) 72%)' }} />
          <span className="fx-slash" style={{ '--a': '-45deg' }} />
          <span className="fx-slash" style={{ '--a': '45deg', animationDelay: '.28s' }} />
        </>
      )}
      {fx.type === 'ash' && <span className="fx-burst" style={{ '--k': k * 0.8, mixBlendMode: 'normal', animationDuration: '1.6s', background: 'radial-gradient(circle, rgba(0,0,0,.92) 0%, rgba(24,24,28,.6) 45%, rgba(0,0,0,0) 72%)' }} />}
      {fx.type === 'confetti' && <span className="fx-burst" style={{ '--k': k * 0.8, background: 'radial-gradient(circle, rgba(255,240,180,.95) 0%, rgba(255,200,40,.5) 40%, rgba(255,200,40,0) 70%)' }} />}
      <span className="fx-ring" style={{ '--k': k, borderColor: color, boxShadow: `0 0 ${size * 0.2}px ${color}` }} />
      {fx.parts.map((p, i) => (
        <span
          key={i}
          className={`fx-p ${p.cls === 'confetti' ? 'fx-confetti' : p.cls === 'digital' ? 'fx-digital' : ''}`}
          style={{
            '--dx': `${p.dx * size}px`,
            '--dy': `${p.dy * size}px`,
            '--fall': `${(p.fall || 0) * size}px`,
            '--rot': `${p.rot}deg`,
            '--s2': p.s2,
            width: p.w * size,
            height: (p.h || p.w) * size,
            background: p.color,
            borderRadius: p.round ? '50%' : '2px',
            boxShadow: p.glow ? `0 0 ${Math.max(4, size * 0.12)}px ${p.color}` : 'none',
            filter: p.blur ? 'blur(2px)' : 'none',
            clipPath: p.clip ? 'polygon(50% 0, 100% 100%, 0 72%)' : undefined,
            animationDuration: `${p.dur}ms`,
            animationDelay: `${p.delay}ms`,
          }}
        />
      ))}
    </div>
  );
});

/* =====================================================================
   6) TEMA & ORTAK UI PARÇALARI
   ===================================================================== */
const C = {
  bg: '#090b10',
  card: '#121622',
  card2: '#171c2b',
  input: '#0d1018',
  border: '#262d40',
  text: '#f8fafc',
  muted: '#94a3b8',
  dim: '#64748b',
  gold: '#f5c542',
  gold2: '#e0a526',
  green: '#4ade80',
  red: '#f87171',
  nav: '#0d1018',
};

function RarityBadge({ rarity, small }) {
  const r = RARITY[rarity];
  return (
    <span className="rc-badge" style={{ background: `${r.color}22`, color: r.color, border: `1px solid ${r.color}66`, fontSize: small ? 9 : 10 }}>
      {rarity === 'mythic' && <Star size={small ? 9 : 10} fill="currentColor" />}
      {r.name}
    </span>
  );
}

function Label({ children, style }) {
  return <div className="rc-label" style={style}>{children}</div>;
}

function Toggle({ on, onClick }) {
  return (
    <button type="button" onClick={onClick} className="rc-toggle" style={{ background: on ? C.gold : '#2a3146' }} aria-pressed={on}>
      <span className="rc-toggle-knob" style={{ left: on ? 22 : 3 }} />
    </button>
  );
}

/* =====================================================================
   7) TAHTA BİLEŞENİ
   ===================================================================== */
const LavaCracks = () => (
  <svg className="lava-cracks" viewBox="0 0 800 800" preserveAspectRatio="none" aria-hidden="true">
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g stroke="#ff4500" strokeWidth="9" filter="url(#lava-blur)" opacity="0.9">
        <path d="M0 140 L90 170 L150 150 L230 210 L300 190 L360 260 L420 250" />
        <path d="M800 520 L720 500 L660 540 L590 520 L520 580 L470 560 L400 620" />
        <path d="M260 800 L280 720 L250 650 L300 580 L280 520" />
        <path d="M560 0 L540 80 L590 150 L560 230 L610 300" />
        <path d="M0 610 L70 590 L120 640 L190 620" />
      </g>
      <g stroke="#ffb347" strokeWidth="2.2">
        <path d="M0 140 L90 170 L150 150 L230 210 L300 190 L360 260 L420 250" />
        <path d="M800 520 L720 500 L660 540 L590 520 L520 580 L470 560 L400 620" />
        <path d="M260 800 L280 720 L250 650 L300 580 L280 520" />
        <path d="M560 0 L540 80 L590 150 L560 230 L610 300" />
        <path d="M0 610 L70 590 L120 640 L190 620" />
      </g>
    </g>
  </svg>
);

function BoardOverlay({ kind }) {
  if (kind === 'lava') return <LavaCracks />;
  if (kind === 'neon') return <div className="neon-scan" />;
  if (kind === 'synth') return <><div className="synth-glow" /><div className="synth-grid" /></>;
  if (kind === 'space') return <><div className="space-nebula" /><div className="space-stars" /></>;
  return null;
}

const Board = memo(function Board({ board, flipped, selected, targets, lastMove, animMove, checkSq, setKey, boardKey, onSquare, moveNo, fxList, mateAnim }) {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const upd = () => setW(el.offsetWidth);
    upd();
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(upd);
      ro.observe(el);
    } else window.addEventListener('resize', upd);
    return () => {
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', upd);
    };
  }, []);
  const theme = BOARDS[boardKey] || BOARDS.classic;
  const sq = w / 8;
  const disp = (s) => (flipped ? [7 - (s >> 3), 7 - (s & 7)] : [s >> 3, s & 7]);
  const bigFx = fxList.find((f) => f.big);

  const cells = [];
  for (let dr = 0; dr < 8; dr++) {
    for (let dc = 0; dc < 8; dc++) {
      const s = flipped ? (7 - dr) * 8 + (7 - dc) : dr * 8 + dc;
      const r = s >> 3, c = s & 7;
      const light = (r + c) % 2 === 0;
      const p = board[s];
      const isTarget = targets.has(s);
      const isLast = lastMove && (lastMove.from === s || lastMove.to === s);
      let anim = null;
      const am = animMove || lastMove;
      if (p && am && am.to === s) {
        const [fr, fc] = disp(am.from);
        anim = { '--fx': `${(fc - dc) * 100}%`, '--fy': `${(fr - dr) * 100}%` };
      }
      cells.push(
        <div key={s} onClick={() => onSquare(s)} className="rc-sq" style={{ background: light ? theme.light : theme.dark, boxShadow: theme.sq || 'none' }}>
          {isLast && <div className="rc-fill" style={{ background: theme.last }} />}
          {selected === s && <div className="rc-fill" style={{ background: theme.sel }} />}
          {checkSq === s && <div className="rc-fill check-glow" />}
          {dc === 0 && <span className="coord coord-r" style={{ color: light ? theme.lt : theme.dt }}>{8 - r}</span>}
          {dr === 7 && <span className="coord coord-f" style={{ color: light ? theme.lt : theme.dt }}>{'abcdefgh'[c]}</span>}
          {p && (
            <div key={anim ? `a${moveNo}` : 'st'} className={`piece-holder ${anim ? 'piece-anim' : ''} ${mateAnim && mateAnim.sq === s ? `king-${mateAnim.type}` : ''}`} style={anim || undefined}>
              <PieceSVG piece={p} setKey={setKey} />
            </div>
          )}
          {isTarget && (p ? <div className="target-ring" style={{ '--ring': theme.ring }} /> : <div className="target-dot" style={{ background: theme.dot }} />)}
        </div>
      );
    }
  }

  return (
    <div className={bigFx ? 'board-shake' : ''} style={{ position: 'relative', width: '100%' }}>
      <div ref={ref} className={`rc-board ${theme.frameCls || ''}`} style={{ boxShadow: theme.frame || 'none' }}>
        {cells}
        <BoardOverlay kind={theme.overlay} />
      </div>
      <div className="rc-fill" style={{ pointerEvents: 'none', zIndex: 40 }}>
        {sq > 0 &&
          fxList.map((fx) => {
            const [dr, dc] = disp(fx.sq);
            return (
              <div key={fx.id} style={{ position: 'absolute', left: dc * sq, top: dr * sq, width: sq, height: sq }}>
                <FxBurst fx={fx} size={sq} />
              </div>
            );
          })}
        {bigFx && <div className="board-flash" style={{ background: `radial-gradient(circle, ${FX_COLORS[bigFx.type] || '#ffd54a'}88, transparent 70%)` }} />}
      </div>
    </div>
  );
});

/* =====================================================================
   8) EŞYA ÖNİZLEMESİ
   ===================================================================== */
const EFFECT_ICONS = { none: X, dust: Wind, confetti: Sparkles, digital: Cpu, lightning: Zap, fire: Flame };

const ItemPreview = memo(function ItemPreview({ item, compact }) {
  if (item.cat === 'pieces') {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 2, padding: 4 }}>
        <div style={{ width: '46%', aspectRatio: '1 / 1' }}><PieceSVG piece="wk" setKey={item.key} /></div>
        <div style={{ width: '46%', aspectRatio: '1 / 1' }}><PieceSVG piece="bq" setKey={item.key} /></div>
      </div>
    );
  }
  if (item.cat === 'boards') {
    const th = BOARDS[item.key];
    const cells = [];
    for (let i = 0; i < 16; i++) {
      const light = ((i >> 2) + (i & 3)) % 2 === 0;
      cells.push(<div key={i} style={{ background: light ? th.light : th.dark, boxShadow: th.sq || 'none' }} />);
    }
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 8 }}>
        <div className={th.frameCls || ''} style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gridTemplateRows: 'repeat(4,1fr)', width: compact ? '74%' : '70%', aspectRatio: '1 / 1', borderRadius: 6, overflow: 'hidden', boxShadow: th.frame || 'none' }}>
          {cells}
          <BoardOverlay kind={th.overlay} />
        </div>
      </div>
    );
  }
  const Icon = EFFECT_ICONS[item.key] || Sparkles;
  const color = FX_COLORS[item.key] || '#fff';
  const s = compact ? 46 : 60;
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="fx-icon-pulse" style={{ width: s, height: s, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `radial-gradient(circle, ${color}55, transparent 70%)`, color }}>
        <Icon size={compact ? 26 : 32} strokeWidth={2.2} />
      </div>
    </div>
  );
});

/* =====================================================================
   9) OYNA SEKMESİ
   ===================================================================== */
function PlayerBar({ name, sub, icon: Icon, active, clockMs, showClock, captured, advantage, setKey, thinking, color }) {
  const low = showClock && clockMs < 20000;
  return (
    <div className="rc-row" style={{ gap: 10, padding: '8px 2px' }}>
      <div
        style={{
          width: 38, height: 38, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          background: color === 'w' ? 'linear-gradient(160deg,#f8f5ee,#cfc8b8)' : 'linear-gradient(160deg,#3a3f52,#151925)',
          color: color === 'w' ? '#1b1b1b' : '#f8fafc', border: `1px solid ${C.border}`,
        }}
      >
        <Icon size={20} />
      </div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="rc-row" style={{ gap: 6, fontSize: 14, fontWeight: 800 }}>
          <span className="rc-trunc">{name}</span>
          {sub && <span style={{ fontSize: 12, color: C.muted, fontWeight: 600, flexShrink: 0 }}>{sub}</span>}
          {thinking && <span className="thinking-dots" style={{ fontSize: 11, color: C.gold, flexShrink: 0 }}>düşünüyor</span>}
        </div>
        <div className="rc-row" style={{ height: 16, marginTop: 2 }}>
          {captured.map((p, i) => (
            <div key={i} style={{ width: 15, height: 15, marginRight: -4 }}>
              <PieceSVG piece={p} setKey={setKey} />
            </div>
          ))}
          {advantage > 0 && <span style={{ fontSize: 11, color: C.muted, marginLeft: 8, fontWeight: 700 }}>+{advantage}</span>}
        </div>
      </div>
      {showClock && (
        <div
          className={active && low ? 'clock-low' : ''}
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontVariantNumeric: 'tabular-nums', fontSize: 18, fontWeight: 900,
            padding: '6px 10px', borderRadius: 10, minWidth: 84, textAlign: 'right',
            background: active ? (low ? '#dc2626' : '#f8fafc') : '#1a2030',
            color: active ? (low ? '#fff' : '#0b0d12') : C.muted,
            border: `1px solid ${active ? 'transparent' : C.border}`,
          }}
        >
          {fmtClock(clockMs)}
        </div>
      )}
    </div>
  );
}

const CINE_SPARKS = Array.from({ length: 34 }, () => ({ x: Math.random() * 100, d: Math.random() * 900, t: 1300 + Math.random() * 1100, w: 3 + Math.random() * 5 }));

function MateCinematic({ type }) {
  if (type === 'victory') {
    return (
      <div className="cine" aria-hidden="true">
        <div className="cine-rays" />
        <div className="cine-flash" />
        <div className="cine-sparks">
          {CINE_SPARKS.map((s, i) => <span key={i} style={{ left: `${s.x}%`, width: s.w, height: s.w, animationDelay: `${s.d}ms`, animationDuration: `${s.t}ms` }} />)}
        </div>
        <div className="cine-title-wrap">
          <div className="cine-title cine-gold">ZAFER</div>
          <div className="cine-sub cine-gold">•&nbsp;ŞAH MAT&nbsp;•</div>
        </div>
      </div>
    );
  }
  return (
    <div className="cine" aria-hidden="true">
      <div className="cine-desat" />
      <div className="cine-dark" />
      <svg className="cine-cracks" viewBox="0 0 400 800" preserveAspectRatio="none">
        <path d="M200 400 L150 330 L160 250 L90 170 L70 60 L40 0" />
        <path d="M200 400 L270 350 L300 280 L380 230 L400 200" />
        <path d="M200 400 L250 470 L240 560 L310 640 L330 760 L350 800" />
        <path d="M200 400 L130 450 L90 520 L20 560 L0 600" />
        <path d="M200 400 L210 300 L250 220 L240 120 L270 0" />
        <path d="M200 400 L120 400 L60 380 L0 395" />
        <path d="M200 400 L290 420 L360 470 L400 465" />
        <path d="M200 400 L180 500 L120 600 L110 720 L80 800" />
        <path d="M150 330 L110 320 M270 350 L280 400 M250 470 L300 480 M130 450 L140 500" />
      </svg>
      <div className="cine-title-wrap">
        <div className="cine-title cine-dark-title">KARANLIĞA</div>
        <div className="cine-title cine-dark-title" style={{ animationDelay: '.75s' }}>GÖMÜLDÜN</div>
      </div>
    </div>
  );
}

function fmtSec(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function PlayTab({ profile, visible, onMatchEnd, adminRef, happyHour, onToggleSound, penaltyUntil, onAbandon, username }) {
  const [online, setOnline] = useState(null);
  const [setup, setSetup] = useState({ mode: 'ai', level: 1, tc: 'blitz', color: 'w' });
  const [game, setGame] = useState(null);
  const gameRef = useRef(null);
  const commit = (g) => { gameRef.current = g; setGame(g); };
  const [clock, setClock] = useState({ w: 0, b: 0 });
  const clockRef = useRef({ w: 0, b: 0, last: 0 });
  const [selected, setSelectedState] = useState(null);
  const selectedRef = useRef(null);
  const setSelected = (v) => { selectedRef.current = v; setSelectedState(v); };
  const [promo, setPromo] = useState(null);
  const [fxList, setFxList] = useState([]);
  const [thinking, setThinking] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [resultModal, setResultModal] = useState(null);
  const [confirmResign, setConfirmResign] = useState(false);
  const [cinema, setCinema] = useState(null);
  const [mateAnim, setMateAnim] = useState(null);
  const [takeback, setTakebackState] = useState(null);
  const takebackRef = useRef(null);
  const setTakeback = (v) => { takebackRef.current = v; setTakebackState(v); };
  const [abandonAsk, setAbandonAsk] = useState(null);
  const [notice, setNotice] = useState(null);
  const noticeTimer = useRef(0);
  const showNotice = (text, tone, ms) => {
    clearTimeout(noticeTimer.current);
    setNotice({ text, tone: tone || 'info', id: Date.now() });
    noticeTimer.current = setTimeout(() => setNotice(null), ms || 2300);
  };
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!(penaltyUntil > Date.now())) return undefined;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [penaltyUntil]);
  const penaltyLeft = Math.max(0, (penaltyUntil || 0) - now);
  const workerRef = useRef(null);
  const workerUrlRef = useRef(null);
  const searchIdRef = useRef(0);
  const deliverRef = useRef({});
  const aiKeyRef = useRef('');
  const api = useRef({});
  const moveListRef = useRef(null);

  const equippedPieces = ITEM_BY_ID[profile.equipped.pieces].key;
  const equippedBoard = ITEM_BY_ID[profile.equipped.boards].key;
  const equippedFx = ITEM_BY_ID[profile.equipped.effects].key;
  const fxRef = useRef(equippedFx);
  fxRef.current = equippedFx;
  const mult = happyHour ? 2 : 1;

  // --- Web Worker (arayüzü dondurmayan bot) ---
  useEffect(() => {
    try {
      const src = `var E=(${createEngine.toString()})();self.onmessage=function(e){var d=e.data;var m=null;try{m=E.findBestMove(d.state,d.level,d.ms);}catch(err){m=null;}self.postMessage({id:d.id,move:m});};`;
      const blob = new Blob([src], { type: 'application/javascript' });
      const url = URL.createObjectURL(blob);
      const wk = new Worker(url);
      workerUrlRef.current = url;
      wk.onmessage = (e) => {
        const d = e.data;
        const fn = deliverRef.current[d.id];
        if (fn) { delete deliverRef.current[d.id]; fn(d.move); }
      };
      wk.onerror = () => {
        workerRef.current = null;
        Object.keys(deliverRef.current).forEach((id) => {
          const fn = deliverRef.current[id];
          delete deliverRef.current[id];
          const g = gameRef.current;
          if (g && fn) setTimeout(() => fn(ENGINE.findBestMove(g.state, g.level, 800)), 20);
        });
      };
      workerRef.current = wk;
    } catch (e) {
      workerRef.current = null;
    }
    return () => {
      if (workerRef.current) workerRef.current.terminate();
      if (workerUrlRef.current) URL.revokeObjectURL(workerUrlRef.current);
      workerRef.current = null;
    };
  }, []);

  const spawnFx = (type, sq, big) => {
    if (!type || type === 'none') return;
    const id = Math.random().toString(36).slice(2);
    const fx = { id, type, sq, big, parts: makeParts(type, big) };
    setFxList((l) => [...l, fx]);
    setTimeout(() => setFxList((l) => l.filter((f) => f.id !== id)), big ? 3300 : 1150);
  };

  const finish = (g, result) => {
    if (!g || g.result) return null;
    const final = { ...g, result };
    commit(final);
    searchIdRef.current++;
    setThinking(false);
    setSelected(null);
    setPromo(null);
    setConfirmResign(false);
    setTakeback(null);
    setAbandonAsk(null);
    const playerWon = g.mode === 'ai' ? result.winner === g.playerColor : result.winner !== null;
    let cinemaType = null;
    if (result.reason === 'Şah Mat') {
      const loserKing = ENGINE.kingSq(g.state.b, g.state.turn);
      const winnerIsPlayer = g.mode === 'pvp' || result.winner === g.playerColor;
      cinemaType = winnerIsPlayer ? 'victory' : 'defeat';
      setMateAnim({ sq: loserKing, type: winnerIsPlayer ? 'shatter' : 'ash' });
      spawnFx(winnerIsPlayer ? 'shards' : 'ash', loserKing, true);
      if (winnerIsPlayer && fxRef.current !== 'none') spawnFx(fxRef.current, loserKing, true);
      const cid = Date.now();
      setCinema({ type: cinemaType, id: cid });
      setTimeout(() => setCinema((c) => (c && c.id === cid ? null : c)), CINEMA_MS);
      if (winnerIsPlayer) Sound.victoryEpic();
      else Sound.darkDrone();
      if (navigator.vibrate) navigator.vibrate(winnerIsPlayer ? [40, 60, 120] : [300]);
    }
    let outcome;
    if (g.mode === 'ai') outcome = result.winner === null ? 'draw' : result.winner === g.playerColor ? 'win' : 'loss';
    else outcome = result.winner === null ? 'draw' : result.winner === 'w' ? 'white' : 'black';
    if (!cinemaType) {
      if (outcome === 'draw') Sound.draw();
      else if (playerWon) Sound.win();
      else Sound.lose();
    }
    const rewards = onMatchEnd({ mode: g.mode, level: g.level, tc: g.tc, outcome, reason: result.reason, moves: g.history.length, color: g.playerColor, abandon: !!result.abandon });
    setTimeout(() => {
      const cur = gameRef.current;
      if (cur && cur.id === g.id) setResultModal({ outcome, reason: result.reason, mode: g.mode, level: g.level, ...rewards });
    }, cinemaType ? CINEMA_MS + 150 : 400);
    return rewards;
  };

  const doMove = (m) => {
    const g = gameRef.current;
    if (!g || g.result) return;
    const s = g.state;
    const san = ENGINE.toSAN(s, m);
    const ns = ENGINE.makeMove(s, m);
    const key = ENGINE.posKey(ns);
    const positions = { ...g.positions, [key]: (g.positions[key] || 0) + 1 };
    const captured = { w: g.captured.w, b: g.captured.b };
    if (m.captured) captured[s.turn] = [...captured[s.turn], m.captured];
    const st = ENGINE.gameStatus(ns);
    let result = null;
    if (st.over) result = { winner: st.winner, reason: st.reason };
    else if (positions[key] >= 3) result = { winner: null, reason: 'Üçlü Tekrar' };
    const isPlayerMove = g.mode === 'pvp' || s.turn === g.playerColor;
    const ng = {
      ...g,
      state: ns,
      history: [...g.history, { san, from: m.from, to: m.to, color: s.turn }],
      positions,
      captured,
      lastMove: { from: m.from, to: m.to },
      check: st.check,
      moveNo: g.moveNo + 1,
      animMove: null,
      past: [...(g.past || []), { state: g.state, positions: g.positions, captured: g.captured, lastMove: g.lastMove, check: g.check, history: g.history }],
    };
    commit(ng);
    setSelected(null);
    clockRef.current.last = Date.now();
    if (!(result && result.reason === 'Şah Mat')) {
      if (st.check) { Sound.check(); if (navigator.vibrate) navigator.vibrate(30); }
      else if (m.captured) Sound.capture();
      else if (m.flag === 'k' || m.flag === 'q') Sound.castle();
      else Sound.move();
    } else Sound.capture();
    if (m.captured) {
      if (isPlayerMove && fxRef.current !== 'none') spawnFx(fxRef.current, m.to, false);
      else spawnFx('hit', m.to, false);
    }
    if (result) finish(ng, result);
  };

  api.current.finish = finish;
  api.current.doMove = doMove;

  const requestAIMove = (g) => {
    const id = ++searchIdRef.current;
    setThinking(true);
    const lv = BOT_LEVELS[g.level];
    let ms = lv.ms;
    if (g.tc !== 'none') {
      const remaining = clockRef.current[g.state.turn];
      ms = Math.min(ms, Math.max(150, remaining / 28));
    }
    const started = Date.now();
    const deliver = (move) => {
      if (id !== searchIdRef.current) return;
      const wait = Math.max(0, 380 - (Date.now() - started));
      setTimeout(() => {
        if (id !== searchIdRef.current) return;
        setThinking(false);
        const cur = gameRef.current;
        if (!cur || cur.result) return;
        const legal = ENGINE.legalMoves(cur.state);
        if (!legal.length) return;
        let mv = null;
        if (move) mv = legal.find((x) => x.from === move.from && x.to === move.to && (x.promo || null) === (move.promo || null));
        api.current.doMove(mv || legal[Math.floor(Math.random() * legal.length)]);
      }, wait);
    };
    if (workerRef.current) {
      deliverRef.current[id] = deliver;
      workerRef.current.postMessage({ id, state: g.state, level: g.level, ms });
    } else {
      setTimeout(() => deliver(ENGINE.findBestMove(g.state, g.level, Math.min(ms, 1500))), 40);
    }
  };

  useEffect(() => {
    if (!game || game.result || game.mode !== 'ai') return;
    if (game.state.turn === game.playerColor) return;
    const key = `${game.id}-${game.moveNo}`;
    if (aiKeyRef.current === key) return;
    aiKeyRef.current = key;
    requestAIMove(game);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game]);

  useEffect(() => {
    const id = setInterval(() => {
      const g = gameRef.current;
      if (!g || g.result || g.tc === 'none') return;
      const now = Date.now();
      const c = clockRef.current;
      const side = g.state.turn;
      c[side] -= now - c.last;
      c.last = now;
      if (c[side] <= 0) {
        c[side] = 0;
        setClock({ w: c.w, b: c.b });
        api.current.finish(g, { winner: side === 'w' ? 'b' : 'w', reason: 'Süre Bitti' });
        return;
      }
      setClock({ w: c.w, b: c.b });
    }, 100);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (moveListRef.current) moveListRef.current.scrollLeft = moveListRef.current.scrollWidth;
  }, [game && game.history.length]);

  useEffect(() => {
    adminRef.current = {
      winNow: () => {
        const g = gameRef.current;
        if (!g || g.result) return false;
        const winner = g.mode === 'ai' ? g.playerColor : g.state.turn;
        finish(g, { winner, reason: 'Admin Zaferi' });
        return true;
      },
    };
  });

  const startGame = (cfg) => {
    if (penaltyUntil > Date.now()) {
      showNotice(`Maç Terk Cezası: ${fmtSec(penaltyUntil - Date.now())} sonra yeni maça girebilirsin`, 'bad', 2600);
      Sound.illegal();
      return;
    }
    searchIdRef.current++;
    deliverRef.current = {};
    setThinking(false);
    const color = cfg.mode === 'ai' ? (cfg.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : cfg.color) : 'w';
    const state = ENGINE.initialState();
    const tc = TIME_CONTROLS.find((t) => t.id === cfg.tc) || TIME_CONTROLS[1];
    const g = {
      id: Date.now(), mode: cfg.mode, level: cfg.level, tc: tc.id, playerColor: color, state, history: [],
      positions: { [ENGINE.posKey(state)]: 1 }, captured: { w: [], b: [] }, lastMove: null, check: false,
      result: null, moveNo: 0, past: [], takebacks: { w: 0, b: 0 }, animMove: null,
    };
    clockRef.current = { w: tc.ms, b: tc.ms, last: Date.now() };
    setClock({ w: tc.ms, b: tc.ms });
    setSelected(null);
    setPromo(null);
    setFxList([]);
    setResultModal(null);
    setConfirmResign(false);
    setCinema(null);
    setMateAnim(null);
    setTakeback(null);
    setAbandonAsk(null);
    setFlipped(color === 'b');
    aiKeyRef.current = '';
    commit(g);
    Sound.unlock();
    Sound.start();
  };

  const exitGame = () => {
    searchIdRef.current++;
    setThinking(false);
    setCinema(null);
    setMateAnim(null);
    setTakeback(null);
    setAbandonAsk(null);
    setFxList([]);
    setResultModal(null);
    commit(null);
  };

  const onSquare = useCallback((sq) => {
    const g = gameRef.current;
    if (!g || g.result) return;
    if (takebackRef.current) return;
    if (g.mode === 'ai' && g.state.turn !== g.playerColor) return;
    const s = g.state;
    const p = s.b[sq];
    const sel = selectedRef.current;
    if (sel !== null && sel !== sq) {
      const moves = ENGINE.legalMoves(s).filter((m) => m.from === sel && m.to === sq);
      if (moves.length) {
        if (moves[0].promo) {
          setPromo({ from: sel, to: sq, color: s.turn });
          return;
        }
        api.current.doMove(moves[0]);
        return;
      }
    }
    if (p && p[0] === s.turn) {
      if (sel === sq) setSelected(null);
      else { setSelected(sq); Sound.select(); }
    } else {
      if (sel !== null) Sound.illegal();
      setSelected(null);
    }
  }, []);

  const choosePromo = (t) => {
    const g = gameRef.current;
    if (!g || !promo) return;
    const mv = ENGINE.legalMoves(g.state).find((m) => m.from === promo.from && m.to === promo.to && m.promo === t);
    setPromo(null);
    if (mv) doMove(mv);
  };

  const targets = useMemo(() => {
    if (!game || selected === null || game.result) return new Set();
    return new Set(ENGINE.legalMoves(game.state).filter((m) => m.from === selected).map((m) => m.to));
  }, [game, selected]);

  const checkSq = useMemo(() => {
    if (!game) return -1;
    if (game.check || (game.result && game.result.reason === 'Şah Mat')) return ENGINE.kingSq(game.state.b, game.state.turn);
    return -1;
  }, [game]);

  const resign = () => {
    const g = gameRef.current;
    if (!g || g.result) return;
    if (g.mode === 'ai') {
      if (g.history.length === 0) { exitGame(); return; }
      setAbandonAsk('resign');
      return;
    }
    if (!confirmResign) {
      setConfirmResign(true);
      setTimeout(() => setConfirmResign(false), 3000);
      return;
    }
    finish(g, { winner: g.state.turn === 'w' ? 'b' : 'w', reason: 'Teslim' });
  };

  const leaveGame = () => {
    const g = gameRef.current;
    if (!g || g.result || g.mode !== 'ai' || g.history.length === 0) { exitGame(); return; }
    setAbandonAsk('exit');
  };

  const confirmAbandon = () => {
    const kind = abandonAsk;
    setAbandonAsk(null);
    const g = gameRef.current;
    if (!g || g.result) return;
    const r = finish(g, { winner: g.playerColor === 'w' ? 'b' : 'w', reason: ABANDON_REASON, abandon: true });
    onAbandon();
    if (kind === 'exit') {
      exitGame();
      if (r) showNotice(`Maçı terk ettin: ELO ${r.oldElo} → ${r.newElo} (${r.eloDelta} ELO) • 60 sn ceza`, 'bad', 4200);
    }
  };

  const applyUndo = (n) => {
    const g = gameRef.current;
    if (!g || g.result) return false;
    const past = g.past || [];
    if (past.length < n) return false;
    const snap = past[past.length - n];
    const undone = g.history[g.history.length - n];
    commit({ ...g, ...snap, past: past.slice(0, past.length - n), moveNo: g.moveNo + 1, animMove: undone ? { from: undone.to, to: undone.from } : null });
    setSelected(null);
    setPromo(null);
    clockRef.current.last = Date.now();
    Sound.castle();
    return true;
  };

  const requestTakeback = () => {
    const g = gameRef.current;
    if (!g || g.result || takebackRef.current) return;
    if (g.mode === 'ai') {
      const used = g.takebacks[g.playerColor] || 0;
      if (used >= TAKEBACK_LIMIT) { showNotice(`Bu maçtaki geri alma hakların bitti (${TAKEBACK_LIMIT}/${TAKEBACK_LIMIT})`, 'bad'); return; }
      if (g.state.turn !== g.playerColor) { showNotice('Önce botun hamlesini bekle', 'info'); return; }
      if ((g.past || []).length < 2) { showNotice('Geri alınacak hamlen yok', 'info'); return; }
      commit({ ...g, takebacks: { ...g.takebacks, [g.playerColor]: used + 1 } });
      setTakeback({ phase: 'pending' });
      const gid = g.id;
      setTimeout(() => {
        const cur = gameRef.current;
        if (!cur || cur.id !== gid || cur.result) { setTakeback(null); return; }
        if (Math.random() < BOT_TAKEBACK_ACCEPT[cur.level]) {
          applyUndo(2);
          setTakeback(null);
          showNotice('Rakip kabul etti — hamleler geri alındı', 'good');
        } else {
          setTakeback(null);
          showNotice('Rakip geri alma isteğini reddetti', 'bad', 2600);
          Sound.illegal();
        }
      }, 1000);
      return;
    }
    if (!(g.past || []).length) { showNotice('Geri alınacak hamle yok', 'info'); return; }
    const requester = g.state.turn === 'w' ? 'b' : 'w';
    const used = g.takebacks[requester] || 0;
    if (used >= TAKEBACK_LIMIT) { showNotice(`${requester === 'w' ? 'Beyaz' : 'Siyah'} oyuncunun geri alma hakkı bitti`, 'bad'); return; }
    commit({ ...g, takebacks: { ...g.takebacks, [requester]: used + 1 } });
    setTakeback({ phase: 'ask', requester });
  };

  const answerTakeback = (accept) => {
    setTakeback(null);
    if (accept) { applyUndo(1); showNotice('Hamle geri alındı', 'good'); }
    else { showNotice('Rakip geri alma isteğini reddetti', 'bad', 2600); Sound.illegal(); }
  };

  const offerDraw = () => {
    const g = gameRef.current;
    if (!g || g.result || g.mode !== 'pvp') return;
    finish(g, { winner: null, reason: 'Anlaşmalı Beraberlik' });
  };

  const abandonLv = game ? BOT_LEVELS[game.level] : null;
  const abandonNewElo = abandonLv ? Math.max(MIN_ELO, profile.elo + calcEloDelta(profile.elo, abandonLv.elo, 0)) : profile.elo;
  const overlays = (
    <>
      {cinema && <MateCinematic key={cinema.id} type={cinema.type} />}
      {notice && (
        <div key={notice.id} className={`rc-notice pop-in tone-${notice.tone}`}>
          {notice.tone === 'good' ? <Check size={15} /> : notice.tone === 'bad' ? <AlertTriangle size={15} /> : <Clock size={15} />}
          <span>{notice.text}</span>
        </div>
      )}
      {takeback && takeback.phase === 'pending' && (
        <div className="rc-notice pop-in tone-info">
          <Bot size={15} /> <span className="thinking-dots">Rakip değerlendiriyor</span>
        </div>
      )}
      {takeback && takeback.phase === 'ask' && (
        <div className="rc-overlay pop-in" style={{ zIndex: 86 }}>
          <div className="rc-modal" style={{ maxWidth: 350, textAlign: 'center', borderColor: 'rgba(245,197,66,.5)' }}>
            <div style={{ width: 56, height: 56, margin: '0 auto 10px', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(245,197,66,.14)', border: '1px solid rgba(245,197,66,.4)', color: C.gold }}>
              <Undo2 size={28} />
            </div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>Geri Alma İsteği</div>
            <div style={{ fontSize: 14, color: C.text, marginTop: 8, lineHeight: 1.45 }}>Rakip son hamleyi geri almak istiyor.</div>
            <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>
              {takeback.requester === 'w' ? 'Beyaz' : 'Siyah'} istiyor — cevabı <b style={{ color: C.text }}>{takeback.requester === 'w' ? 'Siyah' : 'Beyaz'}</b> versin.
            </div>
            <div className="rc-grid g2" style={{ marginTop: 16 }}>
              <button type="button" onClick={() => answerTakeback(false)} className="rc-btn rc-btn-danger" style={{ padding: '12px 0' }}><X size={16} /> Reddet</button>
              <button type="button" onClick={() => answerTakeback(true)} className="rc-btn rc-btn-gold" style={{ padding: '12px 0' }}><Check size={16} /> Kabul Et</button>
            </div>
          </div>
        </div>
      )}
      {abandonAsk && game && (
        <div className="rc-overlay pop-in" style={{ zIndex: 86 }} onClick={() => setAbandonAsk(null)}>
          <div className="rc-modal" style={{ maxWidth: 360, textAlign: 'center', borderColor: 'rgba(248,113,113,.55)' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ width: 56, height: 56, margin: '0 auto 10px', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(220,38,38,.16)', border: '1px solid rgba(248,113,113,.45)', color: '#fca5a5' }}>
              <AlertTriangle size={28} />
            </div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>{abandonAsk === 'exit' ? 'Maçtan Çık' : 'Pes Et'}</div>
            <div style={{ fontSize: 14, color: C.text, marginTop: 8, lineHeight: 1.5 }}>
              Maçı terk edersen hükmen mağlup sayılırsın, ELO puanın düşer ve 60 saniye maç cezası alırsın. Emin misin?
            </div>
            <div className="rc-stat" style={{ marginTop: 12 }}>
              <div className="rc-stat-label">ELO</div>
              <div className="rc-row rc-center" style={{ gap: 6, fontSize: 18, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>
                <span style={{ color: C.muted }}>{profile.elo}</span><span style={{ color: C.dim }}>→</span><span style={{ color: C.red }}>{abandonNewElo}</span>
                <span style={{ fontSize: 13, color: C.red }}>({abandonNewElo - profile.elo} ELO)</span>
              </div>
            </div>
            <div className="rc-grid g2" style={{ marginTop: 16 }}>
              <button type="button" onClick={() => setAbandonAsk(null)} className="rc-btn rc-btn-dark" style={{ padding: '12px 0' }}><ChevronLeft size={16} /> Maça Dön</button>
              <button type="button" onClick={confirmAbandon} className="rc-btn rc-btn-danger-solid" style={{ padding: '12px 0' }}><Flag size={16} /> Terk Et</button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  // ---------------- ONLINE ODA ----------------
  if (online) {
    return (
      <div style={{ display: visible ? 'block' : 'none' }}>
        <OnlineMatch
          key={online.code}
          code={online.code}
          username={username}
          profile={profile}
          onLeave={(msg) => { setOnline(null); if (msg) showNotice(msg, 'bad', 4200); }}
          onMatchEnd={onMatchEnd}
          onAbandon={onAbandon}
          onToggleSound={onToggleSound}
        />
        {overlays}
      </div>
    );
  }

  // ---------------- KURULUM EKRANI ----------------
  if (!game) {
    return (
      <div style={{ display: visible ? 'block' : 'none' }}>
        <div className="rc-container">
          <div className="rc-card rc-hero">
            <div className="rc-hero-piece"><PieceSVG piece="wk" setKey={equippedPieces} /></div>
            <div style={{ position: 'relative', maxWidth: '64%' }}>
              <div style={{ fontSize: 11, letterSpacing: '0.22em', fontWeight: 900, color: C.gold, textTransform: 'uppercase' }}>Arena</div>
              <div style={{ fontSize: 24, fontWeight: 900, marginTop: 4, color: C.text }}>Maç Kur</div>
              <div style={{ fontSize: 13, color: C.muted, marginTop: 4, lineHeight: 1.35 }}>
                Kuşanılan set: <b style={{ color: C.text }}>{ITEM_BY_ID[profile.equipped.pieces].name}</b>
              </div>
              {happyHour && <div className="rc-2x" style={{ marginTop: 8 }}><Zap size={12} fill="currentColor" /> 2X ALTIN ETKİNLİĞİ AKTİF</div>}
            </div>
          </div>

          <Label>Mod</Label>
          <div className="rc-grid g3">
            {[
              { id: 'ai', name: 'Yapay Zeka', sub: 'Altın & ELO kazan', icon: Bot },
              { id: 'pvp', name: 'Arkadaşınla', sub: 'Aynı ekranda 2 kişi', icon: Users },
              { id: 'online', name: 'Online Oda', sub: 'Kodla bağlan + izle', icon: Globe },
            ].map((m) => (
              <button key={m.id} type="button" onClick={() => setSetup((s) => ({ ...s, mode: m.id }))} className={`rc-chip ${setup.mode === m.id ? 'on' : ''}`}>
                <m.icon size={22} color={setup.mode === m.id ? C.gold : C.muted} />
                <div style={{ fontWeight: 900, marginTop: 6, fontSize: 15 }}>{m.name}</div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{m.sub}</div>
              </button>
            ))}
          </div>

          {setup.mode === 'ai' && (
            <>
              <Label>Zorluk</Label>
              <div className="rc-grid g2">
                {BOT_LEVELS.map((lv, i) => (
                  <button
                    key={lv.name}
                    type="button"
                    onClick={() => setSetup((s) => ({ ...s, level: i }))}
                    className={`rc-chip ${setup.level === i ? 'on' : ''}`}
                    style={setup.level === i ? { borderColor: lv.color, boxShadow: `0 0 18px ${lv.color}33, inset 0 0 0 1px ${lv.color}55` } : undefined}
                  >
                    <div className="rc-row rc-between">
                      <span style={{ fontWeight: 900, fontSize: 15, color: lv.color }}>{lv.name}</span>
                      <span style={{ fontSize: 11, color: C.muted, fontWeight: 700 }}>~{lv.elo}</span>
                    </div>
                    <div className="rc-row" style={{ gap: 4, fontSize: 12, color: C.gold, marginTop: 6, fontWeight: 800 }}>
                      <Coins size={13} /> +{lv.reward * mult} Altın
                      {happyHour && <span className="rc-2x" style={{ padding: '1px 5px', fontSize: 9 }}>2X</span>}
                    </div>
                    <div style={{ fontSize: 11, color: C.green, marginTop: 4, fontWeight: 800 }}>Galibiyet: +{calcEloDelta(profile.elo, lv.elo, 1)} ELO</div>
                  </button>
                ))}
              </div>

              <Label>Rengin</Label>
              <div className="rc-grid g3">
                {[
                  { id: 'w', name: 'Beyaz' },
                  { id: 'r', name: 'Rastgele' },
                  { id: 'b', name: 'Siyah' },
                ].map((c) => (
                  <button key={c.id} type="button" onClick={() => setSetup((s) => ({ ...s, color: c.id }))} className={`rc-chip rc-chip-c ${setup.color === c.id ? 'on' : ''}`}>
                    {c.id === 'r' ? <Shuffle size={18} color={C.muted} /> : <Crown size={18} color={c.id === 'w' ? '#f8fafc' : '#9ca3af'} fill={c.id === 'w' ? '#f8fafc' : '#1f2433'} />}
                    <span style={{ fontSize: 12, fontWeight: 800, marginTop: 4 }}>{c.name}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          <Label>Süre</Label>
          <div className="rc-grid g4">
            {TIME_CONTROLS.map((t) => (
              <button key={t.id} type="button" onClick={() => setSetup((s) => ({ ...s, tc: t.id }))} className={`rc-chip rc-chip-c ${setup.tc === t.id ? 'on' : ''}`}>
                <t.icon size={18} color={setup.tc === t.id ? C.gold : C.muted} />
                <span style={{ fontSize: 12, fontWeight: 900, marginTop: 4 }}>{t.name}</span>
                <span style={{ fontSize: 10, color: C.muted }}>{t.sub}</span>
              </button>
            ))}
          </div>

          <div className="rc-card" style={{ padding: 12, marginTop: 16, fontSize: 12, color: C.muted, lineHeight: 1.5 }}>
            <div className="rc-row" style={{ gap: 6, color: C.text, fontWeight: 800, marginBottom: 4 }}><Coins size={14} color={C.gold} /> Maç Ödülleri</div>
            Galibiyet: zorluğa göre <b style={{ color: C.gold }}>+25 / +60 / +120 / +250</b> • Beraberlik <b style={{ color: C.gold }}>+{DRAW_REWARD}</b> • Yenilgi <b style={{ color: C.gold }}>+{LOSS_REWARD}</b>
            {happyHour && <span style={{ color: C.gold }}> • Happy Hour: tüm ödüller ×2</span>}
            <div style={{ marginTop: 4 }}>Online: Galibiyet <b style={{ color: C.gold }}>+{ONLINE_REWARD.win}</b> • Beraberlik <b style={{ color: C.gold }}>+{ONLINE_REWARD.draw}</b> • Yenilgi <b style={{ color: C.gold }}>+{ONLINE_REWARD.loss}</b>, ELO rakibinin ELO'suna göre.</div>
          </div>

          {penaltyLeft > 0 && (
            <div className="rc-card" style={{ marginTop: 16, padding: 12, borderColor: 'rgba(248,113,113,.55)', background: 'linear-gradient(135deg, rgba(220,38,38,.16), #121622 70%)' }}>
              <div className="rc-row rc-between" style={{ gap: 10 }}>
                <div>
                  <div className="rc-row" style={{ gap: 6, fontWeight: 900, color: '#fca5a5' }}><Timer size={16} /> Maç Terk Cezası</div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Son maçı terk ettin. Süre bitince yeni maça girebilirsin.</div>
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#fca5a5', fontVariantNumeric: 'tabular-nums' }}>{fmtSec(penaltyLeft)}</div>
              </div>
              <div style={{ height: 5, borderRadius: 99, background: '#0d1018', marginTop: 10, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${(penaltyLeft / PENALTY_MS) * 100}%`, background: 'linear-gradient(90deg,#ef4444,#f87171)', transition: 'width .5s linear' }} />
              </div>
            </div>
          )}

          {setup.mode === 'online' ? (
            <OnlineLobby username={username} profile={profile} tcId={setup.tc} penaltyLeft={penaltyLeft} onEnter={(code) => setOnline({ code })} />
          ) : (
            <button type="button" onClick={() => startGame(setup)} disabled={penaltyLeft > 0} className="rc-btn rc-btn-gold" style={{ width: '100%', padding: '16px 0', fontSize: 18, marginTop: 16, letterSpacing: '0.06em' }}>
              {penaltyLeft > 0 ? <><Timer size={20} /> CEZA • {fmtSec(penaltyLeft)}</> : <><Play size={22} fill="currentColor" /> OYNA</>}
            </button>
          )}
        </div>
        {overlays}
      </div>
    );
  }

  // ---------------- MAÇ EKRANI ----------------
  const bottomColor = flipped ? 'b' : 'w';
  const topColor = bottomColor === 'w' ? 'b' : 'w';
  const tcObj = TIME_CONTROLS.find((t) => t.id === game.tc);
  const showClock = game.tc !== 'none';
  const lv = BOT_LEVELS[game.level];
  const matOf = (arr) => arr.reduce((s, p) => s + PIECE_VAL[p[1]], 0);
  const matW = matOf(game.captured.w), matB = matOf(game.captured.b);
  const sortCaps = (arr) => [...arr].sort((a, b) => PIECE_VAL[a[1]] - PIECE_VAL[b[1]]);
  const barInfo = (color) => {
    if (game.mode === 'ai') {
      if (color === game.playerColor) return { name: profile.nick || 'Sen', sub: `(${profile.elo})`, icon: User };
      return { name: `Bot • ${lv.name}`, sub: `(${lv.elo})`, icon: Bot };
    }
    return { name: color === 'w' ? 'Beyaz Oyuncu' : 'Siyah Oyuncu', sub: '', icon: User };
  };
  const topInfo = barInfo(topColor), botInfo = barInfo(bottomColor);
  const isActive = (c) => !game.result && game.state.turn === c;
  const pairs = [];
  for (let i = 0; i < game.history.length; i += 2) pairs.push([game.history[i], game.history[i + 1]]);
  const TcIcon = tcObj.icon;

  return (
    <div style={{ display: visible ? 'block' : 'none' }}>
      <div className="rc-container" style={{ paddingTop: 8 }}>
        <div className="rc-row rc-between" style={{ fontSize: 11, color: C.muted, padding: '0 2px', fontWeight: 700 }}>
          <span className="rc-row" style={{ gap: 5 }}>
            {game.mode === 'ai' ? <Bot size={13} /> : <Users size={13} />}
            {game.mode === 'ai' ? 'Yapay Zekaya Karşı' : 'Aynı Ekranda'}
            <span style={{ opacity: 0.5 }}>•</span>
            <TcIcon size={13} /> {tcObj.name}
          </span>
          {!game.result && (
            <span style={{ color: game.check ? C.red : C.muted, fontWeight: 900 }}>
              {game.check ? 'ŞAH! ' : ''}Sıra: {game.state.turn === 'w' ? 'Beyaz' : 'Siyah'}
            </span>
          )}
        </div>

        <PlayerBar
          {...topInfo}
          color={topColor}
          active={isActive(topColor)}
          clockMs={clock[topColor]}
          showClock={showClock}
          captured={sortCaps(game.captured[topColor])}
          advantage={topColor === 'w' ? matW - matB : matB - matW}
          setKey={equippedPieces}
          thinking={thinking && game.mode === 'ai' && topColor !== game.playerColor}
        />

        <Board
          board={game.state.b}
          flipped={flipped}
          selected={selected}
          targets={targets}
          lastMove={game.lastMove}
          animMove={game.animMove}
          mateAnim={mateAnim}
          checkSq={checkSq}
          setKey={equippedPieces}
          boardKey={equippedBoard}
          onSquare={onSquare}
          moveNo={game.moveNo}
          fxList={fxList}
        />

        <PlayerBar
          {...botInfo}
          color={bottomColor}
          active={isActive(bottomColor)}
          clockMs={clock[bottomColor]}
          showClock={showClock}
          captured={sortCaps(game.captured[bottomColor])}
          advantage={bottomColor === 'w' ? matW - matB : matB - matW}
          setKey={equippedPieces}
          thinking={thinking && game.mode === 'ai' && bottomColor !== game.playerColor}
        />

        <div ref={moveListRef} className="rc-card rc-scroll-x" style={{ padding: '8px 10px', minHeight: 36, alignItems: 'center', fontSize: 12 }}>
          {pairs.length === 0 && <span style={{ color: C.dim }}>Hamleler burada görünecek…</span>}
          {pairs.map((pr, i) => {
            const lastPair = i === pairs.length - 1;
            return (
              <span key={i} className="rc-row" style={{ gap: 4, flexShrink: 0, padding: '0 3px' }}>
                <span style={{ color: C.dim }}>{i + 1}.</span>
                <span className={lastPair && !pr[1] ? 'rc-move-last' : ''} style={{ fontWeight: 800 }}>{pr[0].san}</span>
                {pr[1] && <span className={lastPair ? 'rc-move-last' : ''} style={{ fontWeight: 800 }}>{pr[1].san}</span>}
              </span>
            );
          })}
        </div>

        {game.result ? (
          <div className="rc-grid g2" style={{ marginTop: 10 }}>
            <button type="button" onClick={() => startGame({ ...setup, mode: game.mode, level: game.level, tc: game.tc })} className="rc-btn rc-btn-gold" style={{ padding: '13px 0' }}>
              {penaltyLeft > 0 ? <><Timer size={16} /> Ceza {fmtSec(penaltyLeft)}</> : <><RefreshCw size={16} /> Rövanş</>}
            </button>
            <button type="button" onClick={exitGame} className="rc-btn rc-btn-dark" style={{ padding: '13px 0' }}>
              <ChevronLeft size={16} /> Yeni Maç
            </button>
          </div>
        ) : (
          <div className="rc-grid g5" style={{ marginTop: 10, gap: 6 }}>
            <button type="button" onClick={resign} className={`rc-btn rc-ctrl ${confirmResign ? 'rc-btn-danger-solid' : 'rc-btn-dark'}`}>
              <Flag size={17} /> <span>{confirmResign ? 'Emin misin?' : 'Pes Et'}</span>
            </button>
            <button type="button" onClick={requestTakeback} disabled={!!takeback || TAKEBACK_LIMIT - ((game.mode === 'ai' ? game.takebacks[game.playerColor] : game.takebacks[game.state.turn === 'w' ? 'b' : 'w']) || 0) <= 0} className="rc-btn rc-btn-dark rc-ctrl" style={{ position: 'relative' }}>
              <Undo2 size={17} /> <span>Geri Al</span>
              <span className="rc-ctrl-badge">{TAKEBACK_LIMIT - ((game.mode === 'ai' ? game.takebacks[game.playerColor] : game.takebacks[game.state.turn === 'w' ? 'b' : 'w']) || 0)}</span>
            </button>
            <button type="button" onClick={() => setFlipped((f) => !f)} className="rc-btn rc-btn-dark rc-ctrl">
              <RotateCcw size={17} /> <span>Çevir</span>
            </button>
            {game.mode === 'pvp' ? (
              <button type="button" onClick={offerDraw} className="rc-btn rc-btn-dark rc-ctrl">
                <Minus size={17} /> <span>Berabere</span>
              </button>
            ) : (
              <button type="button" onClick={onToggleSound} className="rc-btn rc-btn-dark rc-ctrl">
                {profile.sound ? <Volume2 size={17} /> : <VolumeX size={17} />} <span>Ses</span>
              </button>
            )}
            <button type="button" onClick={leaveGame} className="rc-btn rc-btn-dark rc-ctrl">
              <X size={17} /> <span>Çık</span>
            </button>
          </div>
        )}
        {game.mode === 'ai' && !game.result && (
          <div className="rc-row rc-center" style={{ gap: 6, marginTop: 10, fontSize: 12, color: C.muted, fontWeight: 700 }}>
            <Trophy size={13} color={C.gold} /> Zafer ödülü: <span style={{ color: C.gold }}>+{lv.reward * mult} Altın</span>
            {happyHour && <span className="rc-2x" style={{ padding: '1px 6px', fontSize: 9 }}>2X</span>}
          </div>
        )}
      </div>

      {overlays}

      {promo && (
        <div className="rc-overlay pop-in" style={{ zIndex: 80 }} onClick={() => setPromo(null)}>
          <div className="rc-modal" style={{ maxWidth: 340 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ textAlign: 'center', fontWeight: 900, fontSize: 17, marginBottom: 12 }}>Piyon Terfisi</div>
            <div className="rc-grid g4">
              {[['q', 'Vezir'], ['r', 'Kale'], ['b', 'Fil'], ['n', 'At']].map(([t, n]) => (
                <button key={t} type="button" onClick={() => choosePromo(t)} className="rc-chip rc-chip-c" style={{ padding: 6 }}>
                  <div style={{ width: 48, height: 48 }}><PieceSVG piece={promo.color + t} setKey={equippedPieces} /></div>
                  <span style={{ fontSize: 11, fontWeight: 800, marginTop: 2 }}>{n}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {resultModal && visible && (
        <div className="rc-overlay pop-in" style={{ zIndex: 85 }}>
          <div className="rc-modal" style={{ position: 'relative', overflow: 'hidden', textAlign: 'center' }}>
            {resultModal.outcome !== 'loss' && resultModal.outcome !== 'draw' && <div className="result-rays" />}
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  margin: '0 auto 10px', width: 66, height: 66, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: resultModal.outcome === 'loss' ? 'linear-gradient(160deg,#991b1b,#450a0a)' : resultModal.outcome === 'draw' ? 'linear-gradient(160deg,#52525b,#27272a)' : 'linear-gradient(160deg,#fcd34d,#b45309)',
                  color: resultModal.outcome === 'win' || resultModal.outcome === 'white' || resultModal.outcome === 'black' ? '#1a1205' : '#fff',
                  boxShadow: '0 8px 24px rgba(0,0,0,.4)',
                }}
              >
                {resultModal.outcome === 'loss' ? <X size={34} /> : resultModal.outcome === 'draw' ? <Minus size={34} /> : <Trophy size={34} />}
              </div>
              <div style={{ fontSize: 26, fontWeight: 900, letterSpacing: '0.04em', color: resultModal.outcome === 'loss' ? C.red : resultModal.outcome === 'draw' ? C.text : C.gold }}>
                {resultModal.outcome === 'win' && 'ZAFER!'}
                {resultModal.outcome === 'loss' && 'MAĞLUBİYET'}
                {resultModal.outcome === 'draw' && 'BERABERE'}
                {resultModal.outcome === 'white' && 'BEYAZ KAZANDI'}
                {resultModal.outcome === 'black' && 'SİYAH KAZANDI'}
              </div>
              <div style={{ fontSize: 13, color: C.muted, marginBottom: 14 }}>{resultModal.reason}</div>
              {resultModal.mode === 'ai' && (
                <div className="rc-grid g2" style={{ marginBottom: 14 }}>
                  <div className="rc-stat">
                    <div className="rc-stat-label">Altın</div>
                    <div className="rc-row rc-center" style={{ gap: 4, fontSize: 22, fontWeight: 900, color: C.gold }}><Coins size={18} />+{resultModal.gold}</div>
                    {resultModal.doubled && <div className="rc-2x" style={{ margin: '4px auto 0', fontSize: 9, padding: '1px 6px', width: 'fit-content' }}>2X UYGULANDI</div>}
                  </div>
                  <div className="rc-stat">
                    <div className="rc-stat-label">ELO</div>
                    <div className="rc-row rc-center" style={{ gap: 6, fontSize: 20, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>
                      <span style={{ color: C.muted }}>{resultModal.oldElo}</span>
                      <span style={{ color: C.dim }}>→</span>
                      <span style={{ color: resultModal.eloDelta > 0 ? C.green : resultModal.eloDelta < 0 ? C.red : C.text }}>{resultModal.newElo}</span>
                    </div>
                    <div className="rc-row rc-center" style={{ gap: 4, fontSize: 13, fontWeight: 900, marginTop: 3, color: resultModal.eloDelta > 0 ? C.green : resultModal.eloDelta < 0 ? C.red : C.muted }}>
                      {resultModal.eloDelta > 0 ? <TrendingUp size={14} /> : resultModal.eloDelta < 0 ? <TrendingDown size={14} /> : <Minus size={14} />}
                      ({resultModal.eloDelta > 0 ? '+' : ''}{resultModal.eloDelta} ELO)
                    </div>
                  </div>
                </div>
              )}
              <div className="rc-grid g2">
                <button type="button" onClick={() => setResultModal(null)} className="rc-btn rc-btn-dark" style={{ padding: '12px 0' }}><Eye size={16} /> Tahtayı Gör</button>
                <button type="button" onClick={() => startGame({ ...setup, mode: game.mode, level: game.level, tc: game.tc })} className="rc-btn rc-btn-gold" style={{ padding: '12px 0' }}>{penaltyLeft > 0 ? <><Timer size={16} /> Ceza {fmtSec(penaltyLeft)}</> : <><RefreshCw size={16} /> Rövanş</>}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =====================================================================
   10) KASALAR + REKLAM + CS2 TARZI RULET
   ===================================================================== */
const ROULETTE_ITEM_W = 112;
const ROULETTE_GAP = 8;
const ROULETTE_LEN = 64;
const ROULETTE_WIN = 54;

function CrateArt({ crate, size = 1 }) {
  const Icon = crate.icon;
  return (
    <div
      style={{
        width: 92 * size, height: 76 * size, borderRadius: 14 * size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: `linear-gradient(160deg, ${crate.color}, ${crate.color2})`,
        boxShadow: `0 0 28px ${crate.color}66, inset 0 2px 0 rgba(255,255,255,.45), inset 0 -6px 0 rgba(0,0,0,.35)`,
      }}
    >
      <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 7 * size, transform: 'translateY(-50%)', background: 'rgba(0,0,0,.25)' }} />
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: 11 * size, transform: 'translateX(-50%)', background: 'rgba(0,0,0,.18)' }} />
      <Icon size={32 * size} color="#fff" style={{ position: 'relative', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,.6))' }} />
    </div>
  );
}

function OddsChips({ odds }) {
  return (
    <div className="rc-grid g5" style={{ gap: 4, marginTop: 10 }}>
      {RARITY_ORDER.map((r) => {
        const v = odds[r] || 0;
        const col = RARITY[r].color;
        return (
          <div key={r} style={{ borderRadius: 8, padding: '5px 2px', textAlign: 'center', background: v > 0 ? `${col}1f` : '#0d1018', border: `1px solid ${v > 0 ? `${col}66` : C.border}`, opacity: v > 0 ? 1 : 0.45 }}>
            <div style={{ fontSize: 9, fontWeight: 900, color: col, textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{RARITY_COLOR_NAME[r]}</div>
            <div style={{ fontSize: 12, fontWeight: 900, color: C.text }}>%{v}</div>
          </div>
        );
      })}
    </div>
  );
}

function AdModal({ onClose, onReward }) {
  const [left, setLeft] = useState(AD_SECONDS);
  const doneRef = useRef(false);
  const rewardRef = useRef(onReward);
  rewardRef.current = onReward;
  useEffect(() => {
    const t0 = Date.now();
    const id = setInterval(() => {
      const l = Math.max(0, AD_SECONDS - Math.floor((Date.now() - t0) / 1000));
      setLeft(l);
      if (l === 0) {
        clearInterval(id);
        if (!doneRef.current) {
          doneRef.current = true;
          rewardRef.current();
        }
      }
    }, 200);
    return () => clearInterval(id);
  }, []);
  const done = left === 0;
  return (
    <div className="rc-overlay pop-in" style={{ zIndex: 92 }}>
      <div className="rc-modal" style={{ padding: 0, overflow: 'hidden', maxWidth: 360 }}>
        <div className="rc-row rc-between" style={{ padding: '10px 14px', borderBottom: `1px solid ${C.border}` }}>
          <span className="rc-row" style={{ gap: 6, fontSize: 11, fontWeight: 900, letterSpacing: '0.16em', color: C.muted }}><Tv size={14} /> TEST REKLAMI</span>
          <button type="button" onClick={onClose} disabled={!done} className="rc-btn rc-btn-dark" style={{ width: 32, height: 32, borderRadius: 999, fontSize: 13 }}>
            {done ? <X size={15} /> : left}
          </button>
        </div>
        <div className="rc-ad-body">
          <div className="rc-ad-glow" />
          <div style={{ position: 'relative', textAlign: 'center' }}>
            <div style={{ width: 70, height: 70, margin: '0 auto' }}><PieceSVG piece="wn" setKey="imperial" /></div>
            <div style={{ fontSize: 22, fontWeight: 900, marginTop: 8, color: '#fff' }}>KALE KAHVESİ</div>
            <div style={{ fontSize: 13, color: '#e2e8f0', marginTop: 4 }}>Her hamlede taze. Uzun oyunlar için.</div>
            <div style={{ fontSize: 10, color: '#cbd5e1', marginTop: 10, opacity: 0.7 }}>Bu bir test reklamıdır — gerçek bir ürün değildir.</div>
          </div>
        </div>
        <div style={{ height: 5, background: '#0d1018' }}>
          <div className="rc-ad-progress" style={{ animationDuration: `${AD_SECONDS}s` }} />
        </div>
        <div style={{ padding: 14 }}>
          {done ? (
            <button type="button" onClick={onClose} className="rc-btn rc-btn-gold pop-in" style={{ width: '100%', padding: '13px 0', fontSize: 15 }}>
              <Check size={17} /> +{AD_REWARD} Altın hesabına eklendi
            </button>
          ) : (
            <div style={{ textAlign: 'center', fontSize: 13, color: C.muted, fontWeight: 700 }}>
              Ödül için <b style={{ color: C.gold }}>{left} sn</b> bekle…
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CratesTab({ profile, onOpen, onWatchAd }) {
  const gold = profile.gold;
  const gifts = profile.giftCrates;
  return (
    <div className="rc-container">
      <div className="rc-row rc-between" style={{ alignItems: 'flex-end', marginBottom: 12 }}>
        <div>
          <div className="rc-h1">Kasalar</div>
          <div style={{ fontSize: 13, color: C.muted }}>Efsanevi kozmetiklerini çıkar.</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 10, fontWeight: 900, color: C.dim, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Koleksiyon</div>
          <div style={{ fontSize: 15, fontWeight: 900 }}>{profile.inv.length}/{ITEMS.length}</div>
        </div>
      </div>

      <button type="button" onClick={onWatchAd} className="rc-ad-btn">
        <div className="rc-ad-btn-icon"><Tv size={22} /></div>
        <div style={{ flex: 1, textAlign: 'left', minWidth: 0 }}>
          <div style={{ fontWeight: 900, fontSize: 15, color: '#fff' }}>Reklam İzle</div>
          <div style={{ fontSize: 12, color: '#d1fae5' }}>{AD_SECONDS} saniye izle, ödülü kap</div>
        </div>
        <div className="rc-pill" style={{ background: 'rgba(0,0,0,.35)', color: C.gold, fontSize: 14 }}><Coins size={14} /> +{AD_REWARD}</div>
      </button>

      {gifts.length > 0 && (
        <div className="rc-card" style={{ padding: 12, marginTop: 12, borderColor: `${C.gold}66`, background: 'linear-gradient(180deg, rgba(245,197,66,.10), #121622 60%)' }}>
          <div className="rc-row" style={{ gap: 6, fontWeight: 900, color: C.gold, marginBottom: 8 }}><Gift size={16} /> Hediye Kasaların ({gifts.length})</div>
          <div className="rc-scroll-x" style={{ gap: 8, paddingBottom: 2 }}>
            {gifts.map((cid, idx) => {
              const cr = CRATE_BY_ID[cid];
              return (
                <button key={`${cid}-${idx}`} type="button" onClick={() => onOpen(cr, idx)} className="rc-gift">
                  <CrateArt crate={cr} size={0.62} />
                  <div style={{ fontSize: 11, fontWeight: 900, marginTop: 6, color: C.text, whiteSpace: 'nowrap' }}>{cr.name}</div>
                  <div className="rc-pill" style={{ marginTop: 6, background: C.gold, color: '#1a1205', fontSize: 11, padding: '3px 10px' }}>ÜCRETSİZ AÇ</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 14 }}>
        {CRATES.map((cr) => {
          const can = gold >= cr.price;
          return (
            <div key={cr.id} className="rc-card" style={{ overflow: 'hidden' }}>
              <div style={{ position: 'relative', height: 124, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: `radial-gradient(circle at 50% 62%, ${cr.color}40, transparent 64%), linear-gradient(160deg, ${cr.color2}, #0b0d14)` }}>
                {cr.id === 'mythic' && <div className="crate-embers" />}
                {(cr.id === 'mythic' || cr.id === 'neon') && <div className="space-stars" />}
                <div className="crate-float"><CrateArt crate={cr} /></div>
                <div className="rc-pill" style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(0,0,0,.45)', color: cr.color, fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{cr.tag}</div>
              </div>
              <div style={{ padding: 12 }}>
                <div className="rc-row rc-between">
                  <div style={{ fontWeight: 900, fontSize: 17 }}>{cr.name}</div>
                  <div className="rc-row" style={{ gap: 4, fontWeight: 900, color: C.gold, fontSize: 16 }}><Coins size={16} />{fmtNum(cr.price)}</div>
                </div>
                <div style={{ display: 'flex', height: 6, borderRadius: 99, overflow: 'hidden', marginTop: 10, background: '#0d1018' }}>
                  {RARITY_ORDER.map((r) => (cr.odds[r] > 0 ? <div key={r} style={{ width: `${cr.odds[r]}%`, background: RARITY[r].color }} /> : null))}
                </div>
                <OddsChips odds={cr.odds} />
                {cr.focus && (
                  <div className="rc-row" style={{ gap: 6, marginTop: 8, padding: '7px 10px', borderRadius: 10, background: `${cr.color}14`, border: `1px solid ${cr.color}44`, fontSize: 11, fontWeight: 800, color: cr.color }}>
                    <Target size={13} /> Odak: {FOCUS_NAME[cr.focus]} — her nadirlikte ×{FOCUS_WEIGHT} çıkma şansı
                  </div>
                )}
                <div className="rc-scroll-x" style={{ marginTop: 10, gap: 6, paddingBottom: 2 }}>
                  {crateContents(cr).map((it) => (
                    <div key={it.id} style={{ flexShrink: 0, width: 62, borderRadius: 10, background: '#0d1018', position: 'relative', borderBottom: `3px solid ${RARITY[it.rarity].color}` }}>
                      <div style={{ height: 54 }}><ItemPreview item={it} compact /></div>
                      {profile.inv.includes(it.id) && <Check size={11} color={C.green} style={{ position: 'absolute', top: 3, right: 3 }} />}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={!can}
                  onClick={() => onOpen(cr, null)}
                  className="rc-btn"
                  style={{
                    width: '100%', marginTop: 12, padding: '13px 0', fontSize: 15, letterSpacing: '0.05em',
                    background: can ? `linear-gradient(180deg, ${cr.color}, ${cr.color2})` : '#1a2030',
                    color: can ? '#fff' : C.dim, border: can ? 'none' : `1px solid ${C.border}`,
                    boxShadow: can ? `0 4px 18px ${cr.color}44` : 'none', textShadow: can ? '0 1px 2px rgba(0,0,0,.5)' : 'none',
                  }}
                >
                  {can ? <><Gift size={18} /> KASAYI AÇ</> : <><Lock size={16} /> {fmtNum(cr.price - gold)} Altın eksik</>}
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 11, color: C.dim, marginTop: 14, textAlign: 'center', lineHeight: 1.6 }}>
        Kopya eşyalar otomatik Altına çevrilir:<br />
        {RARITY_ORDER.map((r) => `${RARITY_COLOR_NAME[r]} ${RARITY[r].refund}`).join(' • ')}
      </div>
    </div>
  );
}

function RouletteCard({ item }) {
  const r = RARITY[item.rarity];
  return (
    <div style={{ flexShrink: 0, width: ROULETTE_ITEM_W, height: 128, marginRight: ROULETTE_GAP, borderRadius: 10, position: 'relative', overflow: 'hidden', background: `linear-gradient(180deg, #1b2030 0%, ${r.color}33 100%)`, borderBottom: `4px solid ${r.color}` }}>
      <div style={{ height: 90 }}><ItemPreview item={item} compact /></div>
      <div style={{ padding: '0 6px', fontSize: 10, fontWeight: 900, color: r.color, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</div>
      <div style={{ padding: '0 6px', fontSize: 9, color: C.muted }}>{item.cat === 'pieces' ? 'Taş Seti' : item.cat === 'boards' ? 'Tahta' : 'Efekt'}</div>
    </div>
  );
}

function Roulette({ strip, onFinish }) {
  const wrapRef = useRef(null);
  const stripRef = useRef(null);
  const doneRef = useRef(onFinish);
  doneRef.current = onFinish;
  useEffect(() => {
    const wrap = wrapRef.current;
    const el = stripRef.current;
    if (!wrap || !el) return undefined;
    const W = wrap.offsetWidth;
    const STEP = ROULETTE_ITEM_W + ROULETTE_GAP;
    const jitter = (Math.random() * 0.76 - 0.38) * ROULETTE_ITEM_W;
    const target = ROULETTE_WIN * STEP + ROULETTE_ITEM_W / 2 + jitter - W / 2;
    const dur = 6400;
    const t0 = performance.now();
    let lastIdx = -1;
    let raf = 0;
    let timer = 0;
    const ease = (t) => 1 - Math.pow(1 - t, 4.2);
    const frame = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const x = target * ease(t);
      el.style.transform = `translate3d(${-x}px,0,0)`;
      const idx = Math.floor((x + W / 2) / STEP);
      if (idx !== lastIdx) {
        lastIdx = idx;
        Sound.tick();
      }
      if (t < 1) raf = requestAnimationFrame(frame);
      else timer = setTimeout(() => doneRef.current(), 500);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [strip]);
  return (
    <div ref={wrapRef} className="rc-roulette">
      <div ref={stripRef} style={{ display: 'flex', willChange: 'transform' }}>
        {strip.map((it, i) => <RouletteCard key={i} item={it} />)}
      </div>
      <div className="rc-roulette-line" />
      <div className="rc-roulette-tri top" />
      <div className="rc-roulette-tri bottom" />
      <div className="rc-roulette-fade left" />
      <div className="rc-roulette-fade right" />
    </div>
  );
}

function CrateOverlay({ opening, onSpinEnd, onClose, onEquip, equippedIds }) {
  if (!opening) return null;
  const { crate, strip, item, phase, dup, refund, gift } = opening;
  const r = RARITY[item.rarity];
  const epic = item.rarity === 'legendary' || item.rarity === 'mythic';
  const rays = [];
  for (let a = 0; a < 360; a += 40) rays.push(`transparent ${a}deg, ${r.color}55 ${a + 10}deg, transparent ${a + 20}deg`);
  return (
    <div className="rc-overlay" style={{ zIndex: 90, background: 'rgba(5,7,12,.96)', flexDirection: 'column' }}>
      {phase === 'spin' && (
        <div className="pop-in" style={{ width: '100%', maxWidth: 680 }}>
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <div style={{ fontSize: 11, letterSpacing: '0.3em', color: C.dim, fontWeight: 900 }}>{gift ? 'HEDİYE KASA AÇILIYOR' : 'AÇILIYOR'}</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: crate.color }}>{crate.name}</div>
          </div>
          <Roulette strip={strip} onFinish={onSpinEnd} />
          <div style={{ textAlign: 'center', fontSize: 12, color: C.dim, marginTop: 16 }}>İyi şanslar…</div>
        </div>
      )}
      {phase === 'reveal' && (
        <>
          {epic && <div className="screen-flash" style={{ background: `radial-gradient(circle, #ffffff 0%, ${r.color} 45%, transparent 80%)` }} />}
          <div className="pop-in-big" style={{ position: 'relative', width: '100%', maxWidth: 380, textAlign: 'center' }}>
            <div className="reveal-rays" style={{ background: `conic-gradient(from 0deg, ${rays.join(', ')})` }} />
            <div style={{ position: 'relative' }}>
              <div style={{ fontSize: 12, letterSpacing: '0.28em', fontWeight: 900, color: r.color, marginBottom: 10 }}>
                {item.rarity === 'mythic' ? '★ MİTİK DÜŞÜŞ ★' : item.rarity === 'legendary' ? 'EFSANEVİ DÜŞÜŞ!' : 'EŞYA KAZANDIN'}
              </div>
              <div
                className={item.rarity === 'mythic' ? 'mythic-card' : ''}
                style={{ margin: '0 auto', width: 220, height: 220, borderRadius: 20, position: 'relative', background: `radial-gradient(circle at 50% 40%, ${r.color}55, #12151d 70%)`, border: `2px solid ${r.color}`, boxShadow: `0 0 40px ${r.color}80` }}
              >
                <ItemPreview item={item} />
              </div>
              <div style={{ marginTop: 16, fontSize: 20, fontWeight: 900, color: r.color, textShadow: `0 0 14px ${r.color}80`, padding: '0 8px' }}>{item.name}</div>
              <div style={{ marginTop: 6 }}><RarityBadge rarity={item.rarity} /></div>
              <div style={{ fontSize: 13, color: C.muted, marginTop: 8, padding: '0 16px' }}>{item.desc}</div>
              {dup ? (
                <div className="rc-pill" style={{ marginTop: 12, background: 'rgba(245,197,66,.14)', color: C.gold, border: '1px solid rgba(245,197,66,.35)' }}>
                  <RefreshCw size={14} /> Kopya → <Coins size={14} /> +{fmtNum(refund)} Altın
                </div>
              ) : (
                <div className="rc-pill" style={{ marginTop: 12, background: 'rgba(74,222,128,.14)', color: C.green, border: '1px solid rgba(74,222,128,.35)' }}>
                  <Sparkles size={14} /> YENİ! Dolabına eklendi
                </div>
              )}
              <div className="rc-grid g2" style={{ marginTop: 18 }}>
                <button
                  type="button"
                  onClick={() => onEquip(item.id)}
                  disabled={equippedIds.includes(item.id)}
                  className="rc-btn"
                  style={{ padding: '13px 0', background: r.color, color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,.5)' }}
                >
                  {equippedIds.includes(item.id) ? <><Check size={16} /> KUŞANILDI</> : <><Shirt size={16} /> KUŞAN</>}
                </button>
                <button type="button" onClick={onClose} className="rc-btn rc-btn-dark" style={{ padding: '13px 0' }}>DEVAM</button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* =====================================================================
   11) DOLAP (ENVANTER)
   ===================================================================== */
function EffectPreviewCard({ item }) {
  const [fx, setFx] = useState(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const play = (e) => {
    e.stopPropagation();
    if (item.key === 'none') return;
    clearTimeout(timer.current);
    setFx({ id: Math.random().toString(36).slice(2), type: item.key, sq: 0, big: false, parts: makeParts(item.key, false) });
    if (item.key === 'lightning' || item.key === 'fire') Sound.capture();
    else Sound.move();
    timer.current = setTimeout(() => setFx(null), 1200);
  };
  return (
    <div style={{ position: 'relative', height: '100%', cursor: 'pointer' }} onClick={play}>
      <ItemPreview item={item} />
      {fx && (
        <div style={{ position: 'absolute', left: '50%', top: '50%', width: 46, height: 46, transform: 'translate(-50%,-50%)', pointerEvents: 'none' }}>
          <FxBurst key={fx.id} fx={fx} size={46} />
        </div>
      )}
      {item.key !== 'none' && (
        <span className="rc-pill" style={{ position: 'absolute', bottom: 5, right: 5, background: 'rgba(0,0,0,.6)', color: C.text, fontSize: 9, padding: '2px 7px' }}>
          <Play size={8} fill="currentColor" /> Önizle
        </span>
      )}
    </div>
  );
}

function InventoryTab({ profile, onEquip }) {
  const [cat, setCat] = useState('pieces');
  const order = ['default', ...RARITY_ORDER];
  const list = ITEMS.filter((i) => i.cat === cat).sort((a, b) => order.indexOf(b.rarity) - order.indexOf(a.rarity));
  const owned = ITEMS.filter((i) => profile.inv.includes(i.id)).length;
  const pct = Math.round((owned / ITEMS.length) * 100);
  return (
    <div className="rc-container">
      <div className="rc-h1">Dolap</div>
      <div className="rc-row" style={{ gap: 8, marginTop: 6, marginBottom: 14 }}>
        <div style={{ flex: 1, height: 8, borderRadius: 99, background: '#0d1018', border: `1px solid ${C.border}`, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg,#4b69ff,#d32ce6,#ffb800)' }} />
        </div>
        <span style={{ fontSize: 12, color: C.muted, fontWeight: 800 }}>{owned}/{ITEMS.length}</span>
      </div>
      <div className="rc-seg">
        {[
          { id: 'pieces', name: 'Taş Setleri', icon: Crown },
          { id: 'boards', name: 'Tahtalar', icon: LayoutGrid },
          { id: 'effects', name: 'Efektler', icon: Sparkles },
        ].map((c) => (
          <button key={c.id} type="button" onClick={() => setCat(c.id)} className={`rc-seg-btn ${cat === c.id ? 'on' : ''}`}>
            <c.icon size={14} /> {c.name}
          </button>
        ))}
      </div>
      <div className="rc-grid g2" style={{ gap: 10, marginTop: 14 }}>
        {list.map((it) => {
          const own = profile.inv.includes(it.id);
          const eq = profile.equipped[it.cat] === it.id;
          const r = RARITY[it.rarity];
          return (
            <div
              key={it.id}
              className={`rc-card ${it.rarity === 'mythic' && own ? 'mythic-card' : ''}`}
              style={{ overflow: 'hidden', borderColor: eq ? r.color : C.border, boxShadow: eq ? `0 0 18px ${r.color}44` : 'none' }}
            >
              <div style={{ height: 120, position: 'relative', background: `radial-gradient(circle at 50% 45%, ${r.color}2e, transparent 70%)`, borderBottom: `3px solid ${r.color}` }}>
                {it.cat === 'effects' && own ? <EffectPreviewCard item={it} /> : <ItemPreview item={it} />}
                {!own && (
                  <div className="rc-fill" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(9,11,16,.6)' }}>
                    <Lock size={24} color="#cbd5e1" />
                  </div>
                )}
                {eq && <div style={{ position: 'absolute', top: 6, left: 6, background: C.green, color: '#052e16', borderRadius: 99, padding: 2, display: 'flex' }}><Check size={12} strokeWidth={3} /></div>}
              </div>
              <div style={{ padding: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 900, lineHeight: 1.25, minHeight: 30, color: own ? r.color : C.muted }}>{it.name}</div>
                <div style={{ marginTop: 4 }}><RarityBadge rarity={it.rarity} small /></div>
                {own ? (
                  <button
                    type="button"
                    onClick={() => onEquip(it.id)}
                    disabled={eq}
                    className={`rc-btn ${eq ? '' : 'rc-btn-gold'}`}
                    style={{ width: '100%', marginTop: 8, padding: '8px 0', fontSize: 12, ...(eq ? { background: 'rgba(74,222,128,.14)', color: C.green, border: '1px solid rgba(74,222,128,.35)', opacity: 1 } : {}) }}
                  >
                    {eq ? <><Check size={13} /> KUŞANILDI</> : 'KUŞAN'}
                  </button>
                ) : (
                  <div className="rc-row rc-center" style={{ gap: 4, marginTop: 8, padding: '8px 0', borderRadius: 10, fontSize: 10, fontWeight: 800, background: '#0d1018', color: C.dim, border: `1px solid ${C.border}` }}>
                    <Package size={11} /> Kasalardan çıkar
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* =====================================================================
   12) PROFİL
   ===================================================================== */
function ProfileTab({ profile, onToggleSound, onReset, onLogout }) {
  const [confirm, setConfirm] = useState(false);
  const [confirmOut, setConfirmOut] = useState(false);
  const s = profile.stats;
  const total = s.wins + s.losses + s.draws;
  const wr = total ? Math.round((s.wins / total) * 100) : 0;
  const tiles = [
    { label: 'Maç (Bot+Online)', value: total, icon: Swords },
    { label: 'Galibiyet', value: s.wins, icon: Trophy, color: C.green },
    { label: 'Mağlubiyet', value: s.losses, icon: X, color: C.red },
    { label: 'Berabere', value: s.draws, icon: Minus, color: '#a1a1aa' },
    { label: 'Kazanma %', value: `%${wr}`, icon: Target },
    { label: 'En Yüksek ELO', value: s.bestElo, icon: Award, color: C.gold },
    { label: 'Kazanılan Altın', value: fmtNum(s.goldEarned), icon: Coins, color: C.gold },
    { label: 'Açılan Kasa', value: s.crates, icon: Package },
    { label: 'İzlenen Reklam', value: s.ads, icon: Tv },
  ];
  return (
    <div className="rc-container">
      <div className="rc-card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 14, background: 'linear-gradient(135deg,#1c2235,#121622)' }}>
        <div style={{ width: 62, height: 62, borderRadius: 16, background: 'linear-gradient(160deg,#ffd76a,#b7791f)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(245,197,66,.3)', flexShrink: 0 }}>
          <Crown size={32} color="#1a1205" />
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 18, fontWeight: 900 }}>{profile.nick || 'Oyuncu'}</div>
          <div style={{ fontSize: 12, color: C.muted }}>{rankTitle(profile.elo)}</div>
          <div className="rc-row" style={{ gap: 12, marginTop: 6 }}>
            <span className="rc-row" style={{ gap: 4, fontWeight: 900, fontSize: 18 }}><Trophy size={17} color={C.gold} />{profile.elo}</span>
            <span className="rc-row" style={{ gap: 4, fontWeight: 900, color: C.gold }}><Coins size={15} />{fmtNum(profile.gold)}</span>
          </div>
        </div>
      </div>

      <div className="rc-grid g3" style={{ marginTop: 12 }}>
        {tiles.map((t) => (
          <div key={t.label} className="rc-card" style={{ padding: 10 }}>
            <t.icon size={14} color={t.color || C.muted} />
            <div style={{ fontSize: 18, fontWeight: 900, marginTop: 4 }}>{t.value}</div>
            <div style={{ fontSize: 10, color: C.muted, lineHeight: 1.2 }}>{t.label}</div>
          </div>
        ))}
      </div>

      <div className="rc-row rc-between" style={{ marginTop: 20, marginBottom: 8 }}>
        <div className="rc-row" style={{ gap: 6, fontWeight: 900 }}><History size={16} color={C.gold} /> Maç Geçmişi</div>
        <div style={{ fontSize: 12, color: C.dim }}>son {profile.history.length}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {profile.history.length === 0 && <div className="rc-card" style={{ padding: 16, textAlign: 'center', fontSize: 13, color: C.muted }}>Henüz maç oynamadın.</div>}
        {profile.history.map((h) => {
          const isAI = h.mode === 'ai' || h.mode === 'online';
          const color = h.outcome === 'win' ? C.green : h.outcome === 'loss' ? C.red : h.outcome === 'draw' ? '#a1a1aa' : '#60a5fa';
          const label = { win: 'Galibiyet', loss: 'Mağlubiyet', draw: 'Berabere', white: 'Beyaz kazandı', black: 'Siyah kazandı' }[h.outcome];
          const tc = TIME_CONTROLS.find((t) => t.id === h.tc);
          return (
            <div key={h.id} className="rc-card rc-row" style={{ gap: 10, padding: 10 }}>
              <div style={{ width: 5, alignSelf: 'stretch', borderRadius: 99, background: color }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="rc-trunc" style={{ fontSize: 13, fontWeight: 800 }}>
                  {h.mode === 'online' ? `Online • ${h.opp || 'Rakip'}` : isAI ? `Bot • ${BOT_LEVELS[h.level].name}` : 'Arkadaşınla'} <span style={{ fontWeight: 600, color: C.muted }}>— {label}</span>
                </div>
                <div className="rc-trunc" style={{ fontSize: 11, color: C.dim }}>
                  {h.reason} • {Math.ceil(h.moves / 2)} hamle • {tc ? tc.name : ''} • {new Date(h.date).toLocaleDateString('tr-TR')}
                </div>
              </div>
              {isAI && (
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 900, color: h.eloDelta >= 0 ? C.green : C.red }}>{h.eloDelta >= 0 ? '+' : ''}{h.eloDelta}</div>
                  <div className="rc-row" style={{ gap: 2, justifyContent: 'flex-end', fontSize: 11, color: C.gold, fontWeight: 800 }}><Coins size={10} />+{h.gold}{h.doubled ? ' (2X)' : ''}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 20 }}>
        <div className="rc-card rc-row rc-between" style={{ padding: 12 }}>
          <span className="rc-row" style={{ gap: 8, fontWeight: 800 }}>{profile.sound ? <Volume2 size={18} /> : <VolumeX size={18} />} Ses Efektleri</span>
          <Toggle on={profile.sound} onClick={onToggleSound} />
        </div>
        <button
          type="button"
          onClick={() => {
            if (!confirmOut) { setConfirmOut(true); setTimeout(() => setConfirmOut(false), 3000); return; }
            setConfirmOut(false);
            onLogout();
          }}
          className={`rc-btn ${confirmOut ? 'rc-btn-gold' : 'rc-btn-dark'}`}
          style={{ padding: '13px 0' }}
        >
          <LogOut size={16} /> {confirmOut ? 'Emin misin? Tekrar dokun' : 'Çıkış Yap'}
        </button>
        <button
          type="button"
          onClick={() => {
            if (!confirm) { setConfirm(true); setTimeout(() => setConfirm(false), 3000); return; }
            setConfirm(false);
            onReset();
          }}
          className={`rc-btn ${confirm ? 'rc-btn-danger-solid' : 'rc-btn-danger'}`}
          style={{ padding: '13px 0' }}
        >
          {confirm ? <><AlertTriangle size={16} /> Emin misin? Tekrar dokun</> : <><Trash2 size={16} /> İlerlemeyi Sıfırla</>}
        </button>
      </div>
    </div>
  );
}

/* =====================================================================
   13) ADMİN: ŞİFRE KAPISI + 3 SEKMELİ KONTROL MERKEZİ
   ===================================================================== */
function AdminGate({ onSuccess, onClose }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const submit = (e) => {
    e.preventDefault();
    if (pw === ADMIN_PASSWORD) onSuccess();
    else {
      setErr(true);
      setShakeKey((k) => k + 1);
      setPw('');
      Sound.illegal();
    }
  };
  return (
    <div className="rc-overlay pop-in" style={{ zIndex: 94 }} onClick={onClose}>
      <form key={shakeKey} onSubmit={submit} className={`rc-modal ${err ? 'rc-shake-x' : ''}`} style={{ maxWidth: 340, borderColor: 'rgba(248,113,113,.45)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 54, height: 54, margin: '0 auto 10px', borderRadius: 14, background: 'linear-gradient(160deg,#7f1d1d,#2a0a0e)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(248,113,113,.45)' }}>
            <KeyRound size={26} color="#fca5a5" />
          </div>
          <div style={{ fontWeight: 900, fontSize: 18 }}>Yönetici Girişi</div>
          <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Devam etmek için şifreyi gir.</div>
        </div>
        <input
          autoFocus
          type="password"
          value={pw}
          onChange={(e) => { setPw(e.target.value); setErr(false); }}
          placeholder="Şifre"
          className="rc-input"
          style={{ marginTop: 14, textAlign: 'center', letterSpacing: '0.2em', borderColor: err ? C.red : undefined }}
        />
        {err && <div style={{ color: C.red, fontSize: 12, fontWeight: 800, textAlign: 'center', marginTop: 6 }}>Hatalı şifre</div>}
        <div className="rc-grid g2" style={{ marginTop: 14 }}>
          <button type="button" onClick={onClose} className="rc-btn rc-btn-dark" style={{ padding: '11px 0' }}>Vazgeç</button>
          <button type="submit" className="rc-btn rc-btn-gold" style={{ padding: '11px 0' }}><Unlock size={15} /> Giriş</button>
        </div>
      </form>
    </div>
  );
}

const STATUS_META = {
  active: { name: 'Aktif', color: '#4ade80', icon: ShieldCheck },
  suspicious: { name: 'Şüpheli', color: '#fbbf24', icon: ShieldAlert },
  banned: { name: 'Banlı', color: '#f87171', icon: Ban },
};

function AdminPanel({ username, profile, setProfile, onClose, addLog, toast, adminRef, forcedRarity, setForcedRarity, happyHour, setHappyHour }) {
  const [tab, setTab] = useState('players');
  const [q, setQ] = useState('');
  const [amount, setAmount] = useState('1000');
  const [crateSel, setCrateSel] = useState('royal');
  const [confirmReset, setConfirmReset] = useState(false);
  const [tick, setTick] = useState(0);
  const [nowA, setNowA] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowA(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const s = profile.stats;
  const myTotal = s.wins + s.losses + s.draws;
  const me = { id: 'me', nick: `${profile.nick || 'Sen'} (Sen)`, elo: profile.elo, gold: profile.gold, winRate: myTotal ? Math.round((s.wins / myTotal) * 100) : 0, games: myTotal, crates: profile.giftCrates.length, status: 'active', self: true, penaltyUntil: profile.penaltyUntil };
  const localRegistered = useMemo(() => listRegisteredUsers(lc(username)), [tick, username]);
  const [cloudUsers, setCloudUsers] = useState(null);
  useEffect(() => {
    if (!cloudOn()) return undefined;
    let unsub = () => {};
    try {
      unsub = onSnapshot(collection(db, 'users'), (qs) => {
        const list = [];
        qs.forEach((d) => {
          const u = d.data();
          if (!u || !u.name || lc(u.name) === lc(username)) return;
          const st = u.stats || {};
          const total = (st.wins || 0) + (st.losses || 0) + (st.draws || 0);
          list.push({
            id: `c:${d.id}`, cloud: true, user: true, docId: d.id, name: u.name, nick: u.name, elo: typeof u.elo === 'number' ? u.elo : START_ELO,
            gold: typeof u.gold === 'number' ? u.gold : 0, winRate: total ? Math.round(((st.wins || 0) / total) * 100) : 0, games: total,
            crates: (u.giftCrates || []).length, status: u.status || 'active', penaltyUntil: u.penaltyUntil || 0,
            onlineNow: !!u.updatedAt && Date.now() - u.updatedAt < 120000,
          });
        });
        list.sort((a, b) => b.elo - a.elo);
        setCloudUsers(list);
      }, () => setCloudUsers(null));
    } catch (e) {
      setCloudUsers(null);
    }
    return () => unsub();
  }, [username]);
  const activeRooms = useActiveRooms();
  const registered = cloudUsers || localRegistered;
  const cloudPatch = (p, data) => updateDoc(doc(db, 'users', p.docId), { ...data, updatedAt: Date.now() }).catch(() => toast('Bulut işlemi başarısız'));
  const rows = [me, ...registered, ...profile.players].filter((p) => p.nick.toLocaleLowerCase('tr-TR').includes(q.trim().toLocaleLowerCase('tr-TR')));
  const amt = Math.max(0, parseInt(amount || '0', 10) || 0);
  const crate = CRATE_BY_ID[crateSel];

  const bump = () => setTick((t) => t + 1);
  const who = (p) => (p.self ? 'Kendi hesabına' : `${p.nick} oyuncusuna`);

  const sendGold = (p) => {
    if (!amt) { toast('Geçerli bir miktar gir'); return; }
    if (p.self) setProfile((pr) => ({ ...pr, gold: pr.gold + amt }));
    else if (p.cloud) cloudPatch(p, { gold: increment(amt) });
    else if (p.user) { updateStoredProfile(p.name, (u) => ({ ...u, gold: u.gold + amt })); bump(); }
    else setProfile((pr) => ({ ...pr, players: pr.players.map((x) => (x.id === p.id ? { ...x, gold: x.gold + amt } : x)) }));
    addLog(`${who(p)} ${fmtNum(amt)} Altın yollandı`);
    toast(`${fmtNum(amt)} Altın yollandı → ${p.self ? 'Sen' : p.nick}`);
    Sound.coin();
  };
  const sendCrate = (p) => {
    if (p.self) {
      setProfile((pr) => ({ ...pr, giftCrates: [...pr.giftCrates, crate.id] }));
      toast(`${crate.name} Kasalar sekmesine hediye olarak eklendi`);
    } else if (p.cloud) {
      const ref = doc(db, 'users', p.docId);
      runTransaction(db, async (tx) => {
        const s = await tx.get(ref);
        const gc = ((s.exists() && s.data().giftCrates) || []).concat([crate.id]);
        tx.update(ref, { giftCrates: gc, updatedAt: Date.now() });
      }).catch(() => toast('Bulut işlemi başarısız'));
      toast(`${crate.name} → ${p.nick} (hediye kasası olarak eklendi)`);
    } else if (p.user) {
      updateStoredProfile(p.name, (u) => ({ ...u, giftCrates: [...u.giftCrates, crate.id] }));
      bump();
      toast(`${crate.name} → ${p.nick} (hediye kasası olarak eklendi)`);
    } else {
      setProfile((pr) => ({ ...pr, players: pr.players.map((x) => (x.id === p.id ? { ...x, crates: (x.crates || 0) + 1 } : x)) }));
      toast(`${crate.name} → ${p.nick}`);
    }
    addLog(`${who(p)} hediye "${crate.name}" yollandı`);
  };
  const setStatus = (p, next) => {
    if (p.self) return;
    if (p.cloud) cloudPatch(p, { status: next });
    else if (p.user) { updateStoredProfile(p.name, (u) => ({ ...u, status: next })); bump(); }
    else setProfile((pr) => ({ ...pr, players: pr.players.map((x) => (x.id === p.id ? { ...x, status: next } : x)) }));
  };
  const clearPenalty = (p) => {
    if (p.self) setProfile((pr) => ({ ...pr, penaltyUntil: 0 }));
    else if (p.cloud) cloudPatch(p, { penaltyUntil: 0 });
    else if (p.user) { updateStoredProfile(p.name, (u) => ({ ...u, penaltyUntil: 0 })); bump(); }
    addLog(`${p.self ? 'Kendi hesabının' : `${p.nick} oyuncusunun`} maç terk cezası kaldırıldı`);
    toast('Maç terk cezası kaldırıldı');
  };
  const toggleBan = (p) => {
    if (p.self) return;
    const banned = p.status === 'banned';
    setStatus(p, banned ? 'active' : 'banned');
    addLog(`${p.nick} ${banned ? 'oyuncusunun banı kaldırıldı' : 'oyuncusu banlandı'}`);
    toast(banned ? `${p.nick} banı kaldırıldı` : `${p.nick} banlandı`);
  };
  const flagSuspicious = (p) => {
    if (p.self || p.status === 'banned') return;
    const next = p.status === 'suspicious' ? 'active' : 'suspicious';
    setStatus(p, next);
    addLog(`${p.nick} durumu: ${STATUS_META[next].name}`);
  };

  const tabs = [
    { id: 'players', name: 'Oyuncular', icon: Users },
    { id: 'test', name: 'Test & Kozmetik', icon: Gamepad2 },
    { id: 'control', name: 'Kontrol & Log', icon: Activity },
  ];

  return (
    <div className="rc-overlay pop-in" style={{ zIndex: 95, alignItems: 'flex-end', padding: 0 }} onClick={onClose}>
      <div className="rc-admin" onClick={(e) => e.stopPropagation()}>
        <div className="rc-row rc-between" style={{ padding: '14px 14px 10px' }}>
          <div className="rc-row" style={{ gap: 8 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(160deg,#991b1b,#3b0a10)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Shield size={18} color="#fecaca" /></div>
            <div>
              <div style={{ fontWeight: 900, fontSize: 15, color: '#fecaca', letterSpacing: '0.06em' }}>KONTROL MERKEZİ</div>
              <div style={{ fontSize: 10, color: C.dim }}>Admin • test ortamı</div>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rc-btn rc-btn-dark" style={{ width: 34, height: 34, borderRadius: 10 }}><X size={16} /></button>
        </div>
        <div className="rc-seg" style={{ margin: '0 14px' }}>
          {tabs.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`rc-seg-btn ${tab === t.id ? 'on' : ''}`} style={{ fontSize: 11 }}>
              <t.icon size={13} /> {t.name}
            </button>
          ))}
        </div>

        <div style={{ padding: 14, overflowY: 'auto', flex: 1 }}>
          {tab === 'players' && (
            <>
              <div style={{ position: 'relative' }}>
                <Search size={16} color={C.dim} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Oyuncu ara…" className="rc-input" style={{ paddingLeft: 36 }} />
              </div>
              <div className="rc-grid g2" style={{ marginTop: 8 }}>
                <div>
                  <div className="rc-mini-label">Altın miktarı</div>
                  <input value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))} inputMode="numeric" className="rc-input" />
                </div>
                <div>
                  <div className="rc-mini-label">Yollanacak kasa</div>
                  <select value={crateSel} onChange={(e) => setCrateSel(e.target.value)} className="rc-input">
                    {CRATES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
                {rows.length === 0 && <div style={{ textAlign: 'center', color: C.dim, fontSize: 13, padding: 16 }}>Sonuç yok</div>}
                {rows.map((p) => {
                  const st = STATUS_META[p.status];
                  const StIcon = st.icon;
                  return (
                    <div key={p.id} className="rc-card" style={{ padding: 10, background: p.self ? 'linear-gradient(180deg, rgba(245,197,66,.08), #121622)' : C.card, borderColor: p.self ? 'rgba(245,197,66,.4)' : C.border, opacity: p.status === 'banned' ? 0.8 : 1 }}>
                      <div className="rc-row rc-between" style={{ gap: 8 }}>
                        <div style={{ minWidth: 0 }}>
                          <div className="rc-trunc" style={{ fontWeight: 900, fontSize: 14, color: p.self ? C.gold : C.text, textDecoration: p.status === 'banned' ? 'line-through' : 'none' }}>
                            {p.onlineNow && <span title="Çevrimiçi" style={{ display: 'inline-block', width: 7, height: 7, borderRadius: 99, background: C.green, marginRight: 6, verticalAlign: 'middle', boxShadow: `0 0 6px ${C.green}` }} />}
                            {p.cloud && <Cloud size={11} color={C.muted} style={{ marginRight: 4, verticalAlign: '-1px' }} />}
                            {p.nick}
                          </div>
                          <div className="rc-row" style={{ gap: 8, fontSize: 11, color: C.muted, marginTop: 2, flexWrap: 'wrap' }}>
                            <span className="rc-row" style={{ gap: 3 }}><Trophy size={11} color={C.gold} />{p.elo}</span>
                            <span className="rc-row" style={{ gap: 3 }}><Coins size={11} color={C.gold} />{fmtNum(p.gold)}</span>
                            <span style={{ color: p.winRate >= 90 ? '#fbbf24' : C.muted, fontWeight: p.winRate >= 90 ? 900 : 600 }}>%{p.winRate} G</span>
                            <span>{p.games} maç</span>
                            {p.crates > 0 && <span className="rc-row" style={{ gap: 3 }}><Gift size={11} />{p.crates}</span>}
                          </div>
                        </div>
                        <button type="button" onClick={() => flagSuspicious(p)} className="rc-pill" style={{ background: `${st.color}1c`, color: st.color, border: `1px solid ${st.color}55`, fontSize: 10, cursor: p.self ? 'default' : 'pointer', flexShrink: 0 }}>
                          <StIcon size={11} /> {st.name}
                        </button>
                      </div>
                      <div className="rc-grid g3" style={{ gap: 6, marginTop: 8 }}>
                        <button type="button" onClick={() => sendGold(p)} className="rc-btn rc-btn-small" style={{ background: 'rgba(245,197,66,.14)', color: C.gold, border: '1px solid rgba(245,197,66,.35)' }}><Send size={12} /> Altın Yolla</button>
                        <button type="button" onClick={() => sendCrate(p)} className="rc-btn rc-btn-small" style={{ background: 'rgba(196,181,253,.14)', color: '#c4b5fd', border: '1px solid rgba(196,181,253,.35)' }}><Gift size={12} /> Kasa Yolla</button>
                        <button
                          type="button"
                          onClick={() => toggleBan(p)}
                          disabled={p.self}
                          className="rc-btn rc-btn-small"
                          style={p.status === 'banned' ? { background: 'rgba(74,222,128,.14)', color: C.green, border: '1px solid rgba(74,222,128,.35)' } : { background: 'rgba(248,113,113,.14)', color: C.red, border: '1px solid rgba(248,113,113,.35)' }}
                        >
                          {p.status === 'banned' ? <><ShieldCheck size={12} /> Banı Kaldır</> : <><Ban size={12} /> {p.self ? 'Sen' : 'Banla'}</>}
                        </button>
                      </div>
                      {p.penaltyUntil > nowA && (
                        <div className="rc-row rc-between" style={{ marginTop: 6, gap: 6, padding: '6px 8px', borderRadius: 9, background: 'rgba(248,113,113,.1)', border: '1px solid rgba(248,113,113,.3)' }}>
                          <span className="rc-row" style={{ gap: 4, fontSize: 11, fontWeight: 800, color: '#fca5a5' }}><Timer size={12} /> Terk cezası • {fmtSec(p.penaltyUntil - nowA)}</span>
                          <button type="button" onClick={() => clearPenalty(p)} className="rc-btn rc-btn-small" style={{ padding: '5px 9px', background: 'rgba(74,222,128,.14)', color: C.green, border: '1px solid rgba(74,222,128,.35)' }}><Check size={12} /> Kaldır</button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div style={{ fontSize: 10, color: C.dim, marginTop: 10, textAlign: 'center' }}>{cloudOn() ? 'Firestore\'daki tüm kayıtlı hesaplar canlı listelenir; işlemler anında o oyuncunun ekranına yansır' : 'Kayıt olan tüm hesaplar listeye otomatik eklenir; işlemler doğrudan hesaplarına işler'} (banlı hesap giriş yapamaz). Durum etiketine dokunarak Şüpheli işaretleyebilirsin. %90 üzeri galibiyet sarı yanar.</div>
            </>
          )}

          {tab === 'test' && (
            <>
              <div className="rc-grid g2">
                <button type="button" onClick={() => { setProfile((p) => ({ ...p, gold: p.gold + 50000 })); addLog('+50.000 Altın eklendi (hızlı test)'); toast('+50.000 Altın'); Sound.coin(); }} className="rc-admin-tile" style={{ '--c': C.gold }}>
                  <Coins size={22} /> <span>+50.000 Altın</span>
                </button>
                <button type="button" onClick={() => { setProfile((p) => (p.inv.includes('p_hellfire') ? p : { ...p, inv: [...p.inv, 'p_hellfire'] })); addLog('Cehennem Alevi 3D seti açıldı'); toast('Cehennem Alevi 3D açıldı'); Sound.reveal('mythic'); }} className="rc-admin-tile" style={{ '--c': '#ff8a1f' }}>
                  <Flame size={22} /> <span>Cehennem Alevi 3D Setini Aç</span>
                </button>
                <button type="button" onClick={() => { setProfile((p) => ({ ...p, inv: ITEMS.map((i) => i.id) })); addLog('Tüm kozmetikler açıldı'); toast('Tüm kozmetikler açıldı'); }} className="rc-admin-tile" style={{ '--c': '#c4b5fd' }}>
                  <Unlock size={22} /> <span>Tüm Kozmetikleri Aç</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!confirmReset) { setConfirmReset(true); setTimeout(() => setConfirmReset(false), 3000); return; }
                    setConfirmReset(false);
                    setProfile(() => {
                      const f = freshProfile(username);
                      f.adminLogs = [{ id: Date.now(), t: Date.now(), text: 'Tüm veriler sıfırlandı' }];
                      return f;
                    });
                    toast('Veriler sıfırlandı');
                  }}
                  className="rc-admin-tile"
                  style={{ '--c': C.red, background: confirmReset ? 'rgba(220,38,38,.35)' : undefined }}
                >
                  <Trash2 size={22} /> <span>{confirmReset ? 'Emin misin? Tekrar dokun' : 'Verileri Sıfırla'}</span>
                </button>
              </div>

              <Label>Sonraki kasa nadirliği (tek sefer)</Label>
              <div className="rc-grid g3" style={{ gap: 6 }}>
                {[null, ...RARITY_ORDER].map((r) => (
                  <button
                    key={r || 'auto'}
                    type="button"
                    onClick={() => { setForcedRarity(r); toast(r ? `Sonraki kasa: ${RARITY[r].name}` : 'Nadirlik otomatik'); if (r) addLog(`Sonraki kasa nadirliği zorlandı: ${RARITY[r].name}`); }}
                    className={`rc-chip rc-chip-c ${forcedRarity === r ? 'on' : ''}`}
                    style={{ padding: '8px 4px', color: r ? RARITY[r].color : C.text, fontSize: 11, fontWeight: 900 }}
                  >
                    {r ? RARITY[r].name : 'Otomatik'}
                  </button>
                ))}
              </div>

              <Label>Maç</Label>
              <button
                type="button"
                onClick={() => {
                  const ok = adminRef.current && adminRef.current.winNow && adminRef.current.winNow();
                  toast(ok ? 'Aktif maç kazanıldı' : 'Aktif maç yok');
                  if (ok) { addLog('Aktif maç admin tarafından kazanıldı'); onClose(); }
                }}
                className="rc-btn rc-btn-dark"
                style={{ width: '100%', padding: '12px 0' }}
              >
                <Trophy size={16} color={C.gold} /> Aktif Maçı Kazan
              </button>
            </>
          )}

          {tab === 'control' && (
            <>
              <div className="rc-card" style={{ padding: 14, marginBottom: 12, borderColor: profile.penaltyUntil > nowA ? 'rgba(248,113,113,.55)' : C.border }}>
                <div className="rc-row rc-between" style={{ gap: 10 }}>
                  <div>
                    <div className="rc-row" style={{ gap: 6, fontWeight: 900, fontSize: 15 }}><Timer size={16} color={profile.penaltyUntil > nowA ? C.red : C.muted} /> Maç Terk Cezası</div>
                    <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>
                      {profile.penaltyUntil > nowA ? <>Hesabın cezalı: <b style={{ color: '#fca5a5' }}>{fmtSec(profile.penaltyUntil - nowA)}</b> kaldı.</> : 'Aktif ceza yok.'}
                    </div>
                  </div>
                  <button type="button" disabled={!(profile.penaltyUntil > nowA)} onClick={() => clearPenalty(me)} className="rc-btn rc-btn-small" style={{ padding: '9px 12px', background: 'rgba(74,222,128,.14)', color: C.green, border: '1px solid rgba(74,222,128,.35)' }}>
                    <Check size={13} /> Cezayı Kaldır
                  </button>
                </div>
              </div>
              <div className="rc-card" style={{ padding: 14, borderColor: happyHour ? 'rgba(245,197,66,.6)' : C.border, background: happyHour ? 'linear-gradient(135deg, rgba(245,197,66,.16), #121622 70%)' : C.card }}>
                <div className="rc-row rc-between" style={{ gap: 10 }}>
                  <div>
                    <div className="rc-row" style={{ gap: 6, fontWeight: 900, fontSize: 15 }}><Zap size={16} color={C.gold} fill={happyHour ? C.gold : 'none'} /> 2x Altın Etkinliği</div>
                    <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Happy Hour: maç ödülleri iki katına çıkar, üst barda 2X yanar.{cloudOn() ? ' Bulutta tüm oyunculara uygulanır.' : ''}</div>
                  </div>
                  <Toggle
                    on={happyHour}
                    onClick={() => {
                      const next = !happyHour;
                      setHappyHour(next);
                      addLog(`2x Altın Etkinliği ${next ? 'AÇILDI' : 'KAPATILDI'}`);
                      toast(next ? 'Happy Hour başladı!' : 'Happy Hour bitti');
                    }}
                  />
                </div>
              </div>

              <div className="rc-row rc-between" style={{ marginTop: 16, marginBottom: 8 }}>
                <div className="rc-row" style={{ gap: 6, fontWeight: 900 }}><Globe size={15} color={C.gold} /> Aktif Odalar</div>
                <span style={{ fontSize: 12, color: C.muted, fontWeight: 800 }}>{cloudOn() ? `${activeRooms.length} oda • ${activeRooms.reduce((s, r) => s + specCount(r), 0)} izleyici` : 'Bulut kapalı'}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {activeRooms.length === 0 && <div className="rc-card" style={{ padding: 12, textAlign: 'center', fontSize: 12, color: C.dim }}>{cloudOn() ? 'Açık oda yok.' : 'Online odalar için Firebase bağlantısı gerekiyor.'}</div>}
                {activeRooms.map((r) => (
                  <div key={r.code} className="rc-row" style={{ gap: 10, padding: '8px 10px', borderRadius: 10, background: '#0d1018', border: `1px solid ${C.border}` }}>
                    <div style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontWeight: 900, color: C.gold, letterSpacing: '0.1em' }}>{r.code}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="rc-trunc" style={{ fontSize: 12, fontWeight: 800 }}>{r.white ? r.white.name : '—'} vs {r.black ? r.black.name : '…'}</div>
                      <div className="rc-row" style={{ gap: 8, fontSize: 10, color: C.muted }}>
                        <span style={{ color: r.status === 'waiting' ? C.gold : C.green, fontWeight: 900 }}>{r.status === 'waiting' ? 'BEKLİYOR' : 'CANLI'}</span>
                        <span>{r.moveNo || 0} hamle</span>
                        <span className="rc-row" style={{ gap: 3 }}><Eye size={10} /> {specCount(r)} izleyici</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        updateDoc(roomRef(r.code), { status: 'finished', result: { winner: null, reason: 'Yönetici tarafından kapatıldı', cancel: true }, updatedAt: Date.now() }).catch(() => toast('Oda kapatılamadı'));
                        addLog(`${r.code} odası kapatıldı`);
                        toast(`${r.code} odası kapatıldı`);
                      }}
                      className="rc-btn rc-btn-small"
                      style={{ padding: '6px 9px', background: 'rgba(248,113,113,.14)', color: C.red, border: '1px solid rgba(248,113,113,.35)' }}
                    >
                      <X size={12} /> Kapat
                    </button>
                  </div>
                ))}
              </div>

              <div className="rc-row rc-between" style={{ marginTop: 16, marginBottom: 8 }}>
                <div className="rc-row" style={{ gap: 6, fontWeight: 900 }}><Clock size={15} color={C.gold} /> Admin İşlem Geçmişi</div>
                {profile.adminLogs.length > 0 && (
                  <button type="button" onClick={() => setProfile((p) => ({ ...p, adminLogs: [] }))} className="rc-btn rc-btn-dark rc-btn-small" style={{ padding: '5px 10px' }}><Trash2 size={12} /> Temizle</button>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {profile.adminLogs.length === 0 && <div className="rc-card" style={{ padding: 14, textAlign: 'center', fontSize: 12, color: C.dim }}>Henüz işlem yok.</div>}
                {profile.adminLogs.map((l) => {
                  const d = new Date(l.t);
                  return (
                    <div key={l.id} className="rc-row" style={{ gap: 10, padding: '8px 10px', borderRadius: 10, background: '#0d1018', border: `1px solid ${C.border}` }}>
                      <div style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 11, color: C.gold, flexShrink: 0, textAlign: 'right', lineHeight: 1.2 }}>
                        {d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        <div style={{ color: C.dim, fontSize: 9 }}>{d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' })}</div>
                      </div>
                      <div style={{ fontSize: 12, color: C.text, minWidth: 0 }}>{l.text}</div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   14) GLOBAL CSS (tema + animasyonlar — Tailwind olmadan da tam çalışır)
   ===================================================================== */
const CSS = `
*{box-sizing:border-box}
html,body{background:#090b10;margin:0}
.rc-app{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent;background-image:radial-gradient(1200px 500px at 50% -200px,rgba(245,197,66,.07),transparent 60%)}
.rc-app button{font-family:inherit}
.rc-container{max-width:480px;margin:0 auto;padding:14px 12px 0}
.rc-card{background:#121622;border:1px solid #262d40;border-radius:16px;color:#f8fafc}
.rc-row{display:flex;align-items:center}
.rc-between{justify-content:space-between}
.rc-center{justify-content:center}
.rc-trunc{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rc-grid{display:grid;gap:8px}
.rc-grid.g2{grid-template-columns:repeat(2,minmax(0,1fr))}
.rc-grid.g3{grid-template-columns:repeat(3,minmax(0,1fr))}
.rc-grid.g4{grid-template-columns:repeat(4,minmax(0,1fr))}
.rc-grid.g5{grid-template-columns:repeat(5,minmax(0,1fr))}
.rc-h1{font-size:24px;font-weight:900;color:#f8fafc;letter-spacing:.01em}
.rc-label{font-size:11px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;color:#8b95ad;margin:18px 2px 8px}
.rc-mini-label{font-size:10px;font-weight:800;color:#8b95ad;margin:0 2px 4px;text-transform:uppercase;letter-spacing:.08em}
.rc-fill{position:absolute;inset:0}
.rc-scroll-x{display:flex;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.rc-scroll-x::-webkit-scrollbar{display:none}
.rc-btn{appearance:none;border:0;cursor:pointer;font-weight:900;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;gap:6px;color:#f8fafc;transition:transform .1s ease,filter .15s ease,opacity .15s;font-size:14px;line-height:1.1}
.rc-btn:active{transform:scale(.96)}
.rc-btn:disabled{cursor:not-allowed;opacity:.55;transform:none}
.rc-btn-gold{background:linear-gradient(180deg,#ffdf7e,#e0a526);color:#1a1205;box-shadow:0 4px 0 #8a5d0b,0 10px 24px rgba(245,180,40,.22)}
.rc-btn-gold:active{box-shadow:0 1px 0 #8a5d0b;transform:translateY(3px)}
.rc-btn-dark{background:#1a2030;border:1px solid #2c3550;color:#f8fafc}
.rc-btn-danger{background:rgba(220,38,38,.12);border:1px solid rgba(248,113,113,.4);color:#fca5a5}
.rc-btn-danger-solid{background:#dc2626;border:1px solid #ef4444;color:#fff}
.rc-btn-small{font-size:11px;padding:8px 4px;border-radius:9px;gap:4px}
.rc-ctrl{flex-direction:column;padding:10px 0;font-size:10.5px;gap:3px;min-width:0}
.rc-chip{appearance:none;cursor:pointer;background:#141927;border:1.5px solid #262d40;border-radius:14px;padding:12px;color:#f8fafc;text-align:left;transition:all .15s ease;display:block;width:100%}
.rc-chip:active{transform:scale(.97)}
.rc-chip.on{border-color:#f5c542;background:linear-gradient(180deg,rgba(245,197,66,.14),rgba(245,197,66,.03));box-shadow:inset 0 0 0 1px rgba(245,197,66,.25),0 0 18px rgba(245,197,66,.12)}
.rc-chip-c{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:10px 4px}
.rc-badge{display:inline-flex;align-items:center;gap:3px;border-radius:6px;padding:2px 6px;font-weight:900;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap}
.rc-pill{display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:4px 10px;font-weight:900;font-size:13px;white-space:nowrap}
.rc-2x{display:inline-flex;align-items:center;gap:3px;border-radius:999px;padding:3px 8px;font-size:10px;font-weight:900;letter-spacing:.06em;color:#1a1205;background:linear-gradient(90deg,#ffe58a,#f5b316,#ffe58a);background-size:200% 100%;animation:logoShimmer 2.5s linear infinite;box-shadow:0 0 12px rgba(245,197,66,.45)}
.rc-stat{background:#0d1018;border:1px solid #262d40;border-radius:14px;padding:10px}
.rc-stat-label{font-size:10px;font-weight:900;color:#8b95ad;text-transform:uppercase;letter-spacing:.1em}
.rc-move-last{background:rgba(245,197,66,.18);color:#f5c542;border-radius:5px;padding:0 4px}
.rc-overlay{position:fixed;inset:0;background:rgba(3,5,10,.82);display:flex;align-items:center;justify-content:center;padding:16px;-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}
.rc-modal{background:#121622;border:1px solid #262d40;border-radius:20px;width:100%;max-width:400px;padding:18px;color:#f8fafc;box-shadow:0 30px 80px rgba(0,0,0,.6)}
.rc-input{width:100%;background:#0d1018;border:1px solid #262d40;border-radius:10px;color:#f8fafc;padding:10px 12px;font-size:14px;outline:none;font-family:inherit;appearance:none}
.rc-input:focus{border-color:#f5c542;box-shadow:0 0 0 3px rgba(245,197,66,.15)}
.rc-input option{background:#121622;color:#f8fafc}
.rc-toggle{appearance:none;border:0;cursor:pointer;width:46px;height:27px;border-radius:999px;position:relative;flex-shrink:0;transition:background .2s}
.rc-toggle-knob{position:absolute;top:3px;width:21px;height:21px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.4);transition:left .2s}
.rc-seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:4px;background:#0d1018;border:1px solid #262d40;border-radius:12px}
.rc-seg-btn{appearance:none;border:0;cursor:pointer;background:transparent;color:#8b95ad;border-radius:9px;padding:9px 2px;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap}
.rc-seg-btn.on{background:linear-gradient(180deg,#232a3d,#1a2030);color:#f5c542;box-shadow:inset 0 0 0 1px rgba(245,197,66,.3)}
.rc-header{position:sticky;top:0;z-index:50;background:rgba(9,11,16,.94);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:1px solid #1c2233}
.rc-header-in{max-width:480px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;padding:0 12px;height:58px;gap:8px}
.rc-logo{appearance:none;border:0;background:transparent;cursor:pointer;display:flex;align-items:center;gap:8px;padding:0;user-select:none;-webkit-user-select:none}
.rc-logo-mark{width:32px;height:32px;border-radius:10px;background:linear-gradient(160deg,#ffe08a,#c58a12);display:flex;align-items:center;justify-content:center;box-shadow:0 0 16px rgba(245,158,11,.4)}
.rc-nav{position:fixed;bottom:0;left:0;right:0;z-index:60;background:#0d1018;border-top:1px solid rgba(245,197,66,.45);box-shadow:0 -10px 30px rgba(0,0,0,.55);padding-bottom:env(safe-area-inset-bottom)}
.rc-nav-in{max-width:480px;margin:0 auto;display:grid;grid-template-columns:repeat(4,1fr);height:68px}
.rc-nav-btn{appearance:none;border:0;background:transparent;cursor:pointer;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#6b7590;font-size:11px;font-weight:900;letter-spacing:.02em}
.rc-nav-btn.on{color:#f5c542}
.rc-nav-btn.on::before{content:'';position:absolute;top:-1px;left:50%;transform:translateX(-50%);width:42px;height:3px;border-radius:0 0 4px 4px;background:#f5c542;box-shadow:0 0 12px #f5c542}
.rc-nav-btn.on .rc-nav-ico{background:rgba(245,197,66,.12);box-shadow:inset 0 0 0 1px rgba(245,197,66,.3)}
.rc-nav-ico{width:44px;height:30px;border-radius:10px;display:flex;align-items:center;justify-content:center;transition:background .2s}
.rc-nav-dot{position:absolute;top:10px;right:calc(50% - 22px);width:8px;height:8px;border-radius:50%;background:#f5c542;box-shadow:0 0 8px #f5c542}
.rc-hero{position:relative;overflow:hidden;padding:16px;background:linear-gradient(135deg,#1c2235 0%,#121622 70%)}
.rc-hero-piece{position:absolute;right:-14px;top:-10px;width:130px;height:130px;opacity:.95;pointer-events:none}
.rc-board{position:relative;width:100%;aspect-ratio:1/1;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));border-radius:8px;overflow:hidden;touch-action:manipulation}
.rc-sq{position:relative;cursor:pointer;user-select:none;-webkit-user-select:none;min-width:0;min-height:0}
.rc-ad-btn{appearance:none;cursor:pointer;width:100%;display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;border:1px solid rgba(74,222,128,.45);background:linear-gradient(120deg,#065f46,#0f766e 55%,#134e4a);box-shadow:0 8px 24px rgba(16,185,129,.18),inset 0 1px 0 rgba(255,255,255,.15);color:#fff;transition:transform .1s}
.rc-ad-btn:active{transform:scale(.98)}
.rc-ad-btn-icon{width:42px;height:42px;border-radius:12px;background:rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#a7f3d0}
.rc-ad-body{position:relative;padding:28px 16px;overflow:hidden;background:linear-gradient(140deg,#3b1d0b,#7c2d12 50%,#1c0f08)}
.rc-ad-glow{position:absolute;inset:-40%;background:radial-gradient(circle,rgba(251,191,36,.35),transparent 55%);animation:spin 8s linear infinite}
.rc-ad-progress{height:100%;width:0;background:linear-gradient(90deg,#f5c542,#fde68a);animation-name:adProgress;animation-timing-function:linear;animation-fill-mode:forwards}
@keyframes adProgress{from{width:0}to{width:100%}}
.rc-gift{appearance:none;cursor:pointer;flex-shrink:0;display:flex;flex-direction:column;align-items:center;padding:10px 12px;border-radius:14px;background:#0d1018;border:1px solid rgba(245,197,66,.35);min-width:120px}
.rc-roulette{position:relative;width:100%;overflow:hidden;padding:12px 0;border-radius:14px;background:#0b0d14;border:1px solid #262d40}
.rc-roulette-line{position:absolute;top:0;bottom:0;left:50%;width:3px;transform:translateX(-50%);background:#f5c542;box-shadow:0 0 12px #f5c542;z-index:10}
.rc-roulette-tri{position:absolute;left:50%;transform:translateX(-50%);width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent;z-index:10}
.rc-roulette-tri.top{top:0;border-top:11px solid #f5c542}
.rc-roulette-tri.bottom{bottom:0;border-bottom:11px solid #f5c542}
.rc-roulette-fade{position:absolute;top:0;bottom:0;width:56px;z-index:5;pointer-events:none}
.rc-roulette-fade.left{left:0;background:linear-gradient(90deg,#0b0d14,transparent)}
.rc-roulette-fade.right{right:0;background:linear-gradient(270deg,#0b0d14,transparent)}
.rc-admin{width:100%;max-width:520px;max-height:90vh;display:flex;flex-direction:column;background:#0f131d;border:1px solid rgba(248,113,113,.4);border-bottom:0;border-radius:22px 22px 0 0;color:#f8fafc;box-shadow:0 -20px 60px rgba(0,0,0,.6)}
.rc-admin-tile{appearance:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:16px 8px;min-height:96px;border-radius:14px;background:#121622;border:1px solid #262d40;color:var(--c);font-weight:900;font-size:12px;line-height:1.25;transition:transform .1s}
.rc-admin-tile span{color:#f8fafc}
.rc-admin-tile:active{transform:scale(.96)}
.rc-toast{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:100;background:#121622;border:1px solid rgba(245,197,66,.45);border-radius:999px;padding:9px 16px;font-size:13px;font-weight:800;color:#f8fafc;display:flex;align-items:center;gap:8px;white-space:nowrap;box-shadow:0 10px 30px rgba(0,0,0,.5);max-width:92vw;overflow:hidden;text-overflow:ellipsis}
.rc-shake-x{animation:shakeX .4s}
@keyframes shakeX{0%,100%{transform:translateX(0)}20%{transform:translateX(-10px)}40%{transform:translateX(10px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}
.piece-holder{position:absolute;inset:3%;z-index:10;pointer-events:none}
.piece-anim{animation:pieceSlide .17s cubic-bezier(.2,.8,.3,1)}
@keyframes pieceSlide{from{transform:translate(var(--fx),var(--fy))}to{transform:translate(0,0)}}
.piece-wrap{position:relative;width:100%;height:100%}
.piece-svg{position:relative;z-index:1;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 3px 2px rgba(0,0,0,.45)) drop-shadow(0 1px 0 rgba(0,0,0,.3))}
.set-wood .piece-svg{filter:drop-shadow(0 4px 3px rgba(0,0,0,.55)) drop-shadow(0 1px 0 rgba(255,230,180,.2))}
.set-ice .piece-svg{animation:iceGlow 2.6s ease-in-out infinite}
@keyframes iceGlow{0%,100%{filter:drop-shadow(0 3px 2px rgba(0,0,0,.4)) drop-shadow(0 0 3px rgba(150,230,255,.6))}50%{filter:drop-shadow(0 3px 2px rgba(0,0,0,.4)) drop-shadow(0 0 10px rgba(170,240,255,1))}}
.ice-spark{position:absolute;top:10%;right:20%;width:22%;height:22%;z-index:2;background:#fff;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);filter:drop-shadow(0 0 3px #bff3ff);animation:twinkle 2.4s ease-in-out infinite;pointer-events:none}
@keyframes twinkle{0%,60%,100%{transform:scale(0) rotate(0);opacity:0}75%{transform:scale(1) rotate(45deg);opacity:1}90%{transform:scale(.3) rotate(90deg);opacity:.5}}
.set-plasma .piece-svg{animation:plasmaPulse 1.1s ease-in-out infinite}
@keyframes plasmaPulse{0%,100%{filter:drop-shadow(0 0 2px #00f0ff) drop-shadow(0 0 5px rgba(255,43,214,.55))}50%{filter:drop-shadow(0 0 6px #00f0ff) drop-shadow(0 0 13px rgba(255,43,214,.95))}}
.electric-stroke{stroke-dasharray:4 9;animation:zap .45s linear infinite}
@keyframes zap{to{stroke-dashoffset:-26}}
.set-imperial .piece-svg{filter:drop-shadow(0 5px 3px rgba(0,0,0,.65)) drop-shadow(0 0 4px rgba(231,181,44,.5))}
.set-hellfire .piece-svg{animation:hellGlow .55s ease-in-out infinite alternate}
@keyframes hellGlow{from{filter:drop-shadow(0 5px 4px rgba(0,0,0,.7)) drop-shadow(0 0 4px rgba(255,90,0,.8))}to{filter:drop-shadow(0 5px 4px rgba(0,0,0,.7)) drop-shadow(0 0 12px rgba(255,160,0,1))}}
.fire-fx{position:absolute;inset:0;pointer-events:none;z-index:0}
.flame{position:absolute;bottom:6%;left:24%;width:52%;height:78%;border-radius:50% 50% 45% 45%/62% 62% 38% 38%;background:radial-gradient(ellipse at 50% 78%,rgba(255,246,200,.95) 0%,rgba(255,176,30,.85) 24%,rgba(255,70,0,.6) 50%,rgba(160,0,0,0) 72%);filter:blur(2px);mix-blend-mode:screen;transform-origin:50% 100%;animation:flicker .9s ease-in-out infinite alternate;will-change:transform}
.flame.f2{left:8%;width:40%;height:56%;animation-duration:.7s;animation-delay:-.3s}
.flame.f3{left:52%;width:40%;height:62%;animation-duration:.8s;animation-delay:-.55s}
@keyframes flicker{0%{transform:scale(1,1) skewX(0);opacity:.85}25%{transform:scale(.9,1.12) skewX(4deg)}50%{transform:scale(1.06,.9) skewX(-4deg);opacity:1}75%{transform:scale(.94,1.18) skewX(3deg)}100%{transform:scale(1.02,.95) skewX(-2deg);opacity:.8}}
.ember{position:absolute;bottom:0;width:7%;height:100%;animation:ember 1.9s linear infinite;opacity:0;will-change:transform}
.ember::after{content:'';position:absolute;bottom:22%;left:0;width:100%;aspect-ratio:1;border-radius:50%;background:#ffd36b;box-shadow:0 0 5px 2px #ff7a00}
.ember.e1{left:22%;animation-delay:0s}.ember.e2{left:44%;animation-delay:-.6s;animation-duration:1.6s}.ember.e3{left:62%;animation-delay:-1.1s}.ember.e4{left:78%;animation-delay:-.3s;animation-duration:2.2s}
@keyframes ember{0%{transform:translate(0,0);opacity:0}12%{opacity:1}60%{transform:translate(-25%,-55%)}100%{transform:translate(40%,-95%);opacity:0}}
.coord{position:absolute;font-size:clamp(8px,2.1vw,12px);font-weight:800;line-height:1;pointer-events:none;z-index:5}
.coord-r{top:3px;left:3px}.coord-f{bottom:2px;right:3px}
.target-dot{position:absolute;left:50%;top:50%;width:30%;height:30%;transform:translate(-50%,-50%);border-radius:50%;z-index:20;pointer-events:none}
.target-ring{position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 0 clamp(3px,0.9vw,6px) var(--ring);z-index:20;pointer-events:none}
.check-glow{background:radial-gradient(circle,rgba(255,30,30,1) 0%,rgba(231,0,0,.65) 38%,rgba(169,0,0,0) 76%);animation:checkPulse 1s ease-in-out infinite;z-index:2}
@keyframes checkPulse{0%,100%{opacity:1}50%{opacity:.6}}
.neon-frame{animation:neonFrame 2.4s ease-in-out infinite}
@keyframes neonFrame{0%,100%{box-shadow:0 0 0 2px #00f0ff,0 0 18px rgba(0,240,255,.55),0 0 36px rgba(255,43,214,.25)}50%{box-shadow:0 0 0 2px #ff2bd6,0 0 22px rgba(255,43,214,.6),0 0 40px rgba(0,240,255,.3)}}
.neon-scan{position:absolute;inset:0;pointer-events:none;z-index:3;background:linear-gradient(180deg,transparent 0%,rgba(0,240,255,0) 40%,rgba(0,240,255,.13) 50%,rgba(0,240,255,0) 60%,transparent 100%);background-size:100% 300%;animation:scan 4s linear infinite;mix-blend-mode:screen}
@keyframes scan{from{background-position:0 100%}to{background-position:0 -200%}}
.lava-frame{box-shadow:0 0 0 3px #2a120a,0 0 0 5px #ff5a1f,0 0 26px rgba(255,90,0,.5),0 12px 30px rgba(0,0,0,.7)}
.lava-cracks{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;mix-blend-mode:screen;animation:lavaPulse 3s ease-in-out infinite}
@keyframes lavaPulse{0%,100%{opacity:.45}50%{opacity:.95}}
.fx-box{position:relative;pointer-events:none}
.fx-p{position:absolute;left:50%;top:50%;opacity:0;animation-name:fxFly;animation-timing-function:cubic-bezier(.15,.7,.3,1);animation-fill-mode:forwards}
@keyframes fxFly{0%{transform:translate(-50%,-50%) rotate(0) scale(1);opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) rotate(var(--rot)) scale(var(--s2));opacity:0}}
.fx-confetti{animation-name:fxConfetti;animation-timing-function:ease-out}
@keyframes fxConfetti{0%{transform:translate(-50%,-50%) rotate(0);opacity:1}55%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) rotate(calc(var(--rot) * .6));opacity:1}100%{transform:translate(calc(-50% + var(--dx) * 1.1),calc(-50% + var(--dy) + var(--fall))) rotate(var(--rot));opacity:0}}
.fx-digital{animation-name:fxDigital;animation-timing-function:steps(7,end)}
@keyframes fxDigital{0%{transform:translate(-50%,-50%) scale(1);opacity:1}30%{transform:translate(calc(-50% + var(--dx) * .3),calc(-50% - var(--dy) * .15)) scale(1.2);opacity:1}60%{transform:translate(calc(-50% + var(--dx) * .7),calc(-50% + var(--dy) * .6)) scale(.8);opacity:.8}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(var(--s2));opacity:0}}
.fx-ring{position:absolute;left:50%;top:50%;width:100%;height:100%;border-radius:50%;border:3px solid;opacity:0;animation:fxRing .6s ease-out forwards}
@keyframes fxRing{0%{transform:translate(-50%,-50%) scale(.2);opacity:1}100%{transform:translate(-50%,-50%) scale(calc(1.9 * var(--k)));opacity:0}}
.fx-burst{position:absolute;left:50%;top:50%;width:100%;height:100%;border-radius:50%;opacity:0;animation:fxBurst .65s ease-out forwards;mix-blend-mode:screen}
@keyframes fxBurst{0%{transform:translate(-50%,-50%) scale(.2);opacity:1}60%{opacity:.9}100%{transform:translate(-50%,-50%) scale(calc(2.3 * var(--k)));opacity:0}}
.fx-glitch{position:absolute;left:50%;top:50%;width:120%;height:120%;opacity:0;background:repeating-linear-gradient(0deg,rgba(0,240,255,.55) 0 3px,transparent 3px 6px),linear-gradient(90deg,rgba(255,43,214,.5),rgba(0,240,255,.5));mix-blend-mode:screen;animation:fxGlitch .5s steps(5,end) forwards}
@keyframes fxGlitch{0%{transform:translate(-50%,-50%) scale(calc(1 * var(--k)),.2);opacity:1}40%{transform:translate(-44%,-50%) scale(calc(1.2 * var(--k)),1);opacity:.9}70%{transform:translate(-56%,-50%) scale(calc(.8 * var(--k)),.4);opacity:.7}100%{transform:translate(-50%,-50%) scale(calc(1.4 * var(--k)),.05);opacity:0}}
.fx-bolt{position:absolute;left:50%;bottom:45%;transform:translateX(-50%);opacity:0;filter:drop-shadow(0 0 6px #7df9ff) drop-shadow(0 0 14px #2aa7ff);animation:boltFlash .55s linear forwards;overflow:visible}
@keyframes boltFlash{0%{opacity:0}8%{opacity:1}20%{opacity:.2}30%{opacity:1}55%{opacity:.4}65%{opacity:1}100%{opacity:0}}
.board-shake{animation:boardShake .5s ease-in-out}
@keyframes boardShake{0%,100%{transform:translate(0,0)}15%{transform:translate(-5px,3px)}30%{transform:translate(5px,-3px)}45%{transform:translate(-4px,-2px)}60%{transform:translate(3px,3px)}80%{transform:translate(-2px,1px)}}
.board-flash{position:absolute;inset:-10%;animation:boardFlash 1.2s ease-out forwards;pointer-events:none}
@keyframes boardFlash{0%{opacity:0}10%{opacity:1}100%{opacity:0}}
.app-shake{animation:appShake .65s cubic-bezier(.36,.07,.19,.97)}
@keyframes appShake{10%,90%{transform:translate3d(-2px,0,0)}20%,80%{transform:translate3d(5px,-2px,0)}30%,50%,70%{transform:translate3d(-9px,3px,0)}40%,60%{transform:translate3d(9px,-3px,0)}}
.screen-flash{position:fixed;inset:0;pointer-events:none;animation:screenFlash 1.3s ease-out forwards;z-index:5}
@keyframes screenFlash{0%{opacity:0}8%{opacity:1}100%{opacity:0}}
.reveal-rays{position:absolute;left:50%;top:38%;width:560px;height:560px;margin-left:-280px;margin-top:-280px;border-radius:50%;animation:spin 9s linear infinite;pointer-events:none;-webkit-mask:radial-gradient(circle,#000 20%,transparent 68%);mask:radial-gradient(circle,#000 20%,transparent 68%)}
.result-rays{position:absolute;left:50%;top:15%;width:500px;height:500px;margin-left:-250px;margin-top:-250px;border-radius:50%;background:repeating-conic-gradient(rgba(255,213,74,.16) 0deg 15deg,transparent 15deg 30deg);animation:spin 14s linear infinite;pointer-events:none;-webkit-mask:radial-gradient(circle,#000 10%,transparent 65%);mask:radial-gradient(circle,#000 10%,transparent 65%)}
@keyframes spin{to{transform:rotate(360deg)}}
.mythic-card{animation:mythicGlow 1.6s ease-in-out infinite}
@keyframes mythicGlow{0%,100%{box-shadow:0 0 22px rgba(255,184,0,.55),0 0 50px rgba(255,90,0,.25)}50%{box-shadow:0 0 34px rgba(255,184,0,.95),0 0 80px rgba(255,90,0,.5)}}
.pop-in{animation:popIn .22s cubic-bezier(.2,.9,.3,1.2)}
@keyframes popIn{from{transform:scale(.94);opacity:0}to{transform:scale(1);opacity:1}}
.pop-in-big{animation:popInBig .55s cubic-bezier(.2,1.4,.3,1)}
@keyframes popInBig{0%{transform:scale(.3);opacity:0}60%{transform:scale(1.06);opacity:1}100%{transform:scale(1)}}
.crate-float{animation:crateFloat 3s ease-in-out infinite}
@keyframes crateFloat{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-8px) rotate(2deg)}}
.crate-embers{position:absolute;inset:0;background:radial-gradient(2px 2px at 20% 80%,#ffb347,transparent),radial-gradient(2px 2px at 70% 90%,#ff7a00,transparent),radial-gradient(1.5px 1.5px at 40% 70%,#ffd36b,transparent),radial-gradient(2px 2px at 85% 60%,#ff5a1f,transparent),radial-gradient(1.5px 1.5px at 10% 50%,#ffb347,transparent);animation:embersUp 2.5s linear infinite;opacity:.9}
@keyframes embersUp{from{transform:translateY(30%)}to{transform:translateY(-40%);opacity:.2}}
.fx-icon-pulse{animation:iconPulse 1.8s ease-in-out infinite}
@keyframes iconPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
.clock-low{animation:clockLow 1s ease-in-out infinite}
@keyframes clockLow{0%,100%{opacity:1}50%{opacity:.7}}
.thinking-dots::after{content:'';animation:dots 1.2s steps(4,end) infinite}
@keyframes dots{0%{content:''}25%{content:'.'}50%{content:'..'}75%{content:'...'}}
.gold-float{position:absolute;right:6px;bottom:-4px;font-size:12px;font-weight:900;color:#f5c542;pointer-events:none;white-space:nowrap;animation:goldFloat 1.3s ease-out forwards}
@keyframes goldFloat{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(-28px);opacity:0}}
.logo-shimmer{background:linear-gradient(90deg,#fde68a 0%,#f59e0b 30%,#fff7d6 50%,#f59e0b 70%,#fde68a 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:logoShimmer 4s linear infinite}
@keyframes logoShimmer{from{background-position:200% 0}to{background-position:-200% 0}}
.rc-ctrl-badge{position:absolute;top:4px;right:6px;min-width:16px;height:16px;padding:0 4px;border-radius:99px;background:#f5c542;color:#1a1205;font-size:10px;font-weight:900;display:flex;align-items:center;justify-content:center}
.rc-notice{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:96;display:flex;align-items:center;gap:8px;max-width:92vw;padding:10px 16px;border-radius:14px;font-size:13px;font-weight:800;background:#121622;border:1px solid #262d40;color:#f8fafc;box-shadow:0 12px 30px rgba(0,0,0,.55)}
.rc-notice.tone-good{border-color:rgba(74,222,128,.5);color:#bbf7d0}
.rc-notice.tone-bad{border-color:rgba(248,113,113,.55);color:#fecaca}
.rc-notice.tone-info{border-color:rgba(245,197,66,.45);color:#fde68a}
.set-ottoman .piece-svg{filter:drop-shadow(0 4px 3px rgba(0,0,0,.55)) drop-shadow(0 0 3px rgba(244,205,85,.45))}
.set-medieval .piece-svg{filter:drop-shadow(0 5px 3px rgba(0,0,0,.7)) drop-shadow(0 1px 0 rgba(255,255,255,.25))}
.set-egypt .piece-svg{filter:drop-shadow(0 4px 3px rgba(0,0,0,.55)) drop-shadow(0 0 4px rgba(255,215,94,.55))}
.set-tokyo .piece-svg{animation:tokyoPulse .9s ease-in-out infinite alternate}
@keyframes tokyoPulse{from{filter:drop-shadow(0 0 2px #ff2bd6) drop-shadow(0 0 6px rgba(0,240,255,.5))}to{filter:drop-shadow(0 0 7px #ff2bd6) drop-shadow(0 0 16px rgba(0,240,255,.95))}}
.neon-inner{animation:neonFlicker 2.2s steps(1,end) infinite}
@keyframes neonFlicker{0%,47%,49%,71%,100%{opacity:1}48%{opacity:.2}72%{opacity:.55}}
.set-void .piece-svg{filter:drop-shadow(0 0 6px rgba(139,92,246,.9)) drop-shadow(0 4px 4px rgba(0,0,0,.8))}
.void-aura{position:absolute;left:6%;right:6%;top:12%;bottom:2%;border-radius:50%;background:radial-gradient(circle,rgba(0,0,0,.95) 0 22%,rgba(91,33,182,.6) 40%,rgba(139,92,246,.25) 58%,transparent 72%);animation:voidPulse 2.4s ease-in-out infinite;z-index:0;pointer-events:none}
@keyframes voidPulse{0%,100%{transform:scale(.9);opacity:.75}50%{transform:scale(1.08);opacity:1}}
.void-orbit{position:absolute;inset:4%;z-index:2;pointer-events:none;animation:spin 3.2s linear infinite}
.void-orbit i{position:absolute;width:7%;height:7%;border-radius:50%;background:#f5f3ff;box-shadow:0 0 5px 1px #a78bfa}
.void-orbit i:nth-child(1){top:4%;left:48%}.void-orbit i:nth-child(2){top:58%;left:2%;width:5%;height:5%}.void-orbit i:nth-child(3){top:74%;right:6%;width:4%;height:4%}
.synth-frame{animation:synthFrame 2s ease-in-out infinite}
@keyframes synthFrame{0%,100%{box-shadow:0 0 0 2px #ff2bd6,0 0 22px rgba(255,43,214,.6)}50%{box-shadow:0 0 0 2px #00f0ff,0 0 26px rgba(0,240,255,.6)}}
.synth-grid{position:absolute;inset:0;pointer-events:none;z-index:3;background:repeating-linear-gradient(180deg,transparent 0 22px,rgba(255,43,214,.4) 22px 23px);animation:synthScroll 1.6s linear infinite;mix-blend-mode:screen;opacity:.5}
@keyframes synthScroll{from{background-position:0 0}to{background-position:0 23px}}
.synth-glow{position:absolute;inset:0;pointer-events:none;z-index:2;background:radial-gradient(ellipse at 50% 115%,rgba(255,130,60,.4),rgba(255,43,214,.18) 38%,transparent 62%);animation:checkPulse 3s ease-in-out infinite}
.space-frame{box-shadow:0 0 0 2px #4c1d95,0 0 0 4px #1e1036,0 0 30px rgba(139,92,246,.45),0 12px 30px rgba(0,0,0,.7)}
.space-nebula{position:absolute;inset:-20%;pointer-events:none;z-index:2;background:radial-gradient(circle at 30% 30%,rgba(139,92,246,.24),transparent 40%),radial-gradient(circle at 75% 70%,rgba(236,72,153,.15),transparent 40%);animation:spin 40s linear infinite;mix-blend-mode:screen}
.space-stars{position:absolute;inset:0;pointer-events:none;z-index:3;background-image:radial-gradient(1.5px 1.5px at 12% 18%,#fff,transparent),radial-gradient(1px 1px at 37% 62%,#fff,transparent),radial-gradient(1.5px 1.5px at 68% 33%,#e9d5ff,transparent),radial-gradient(1px 1px at 84% 81%,#fff,transparent),radial-gradient(1px 1px at 52% 9%,#fff,transparent),radial-gradient(1.5px 1.5px at 22% 88%,#c4b5fd,transparent),radial-gradient(1px 1px at 92% 42%,#fff,transparent);animation:twinkleBg 3s ease-in-out infinite}
@keyframes twinkleBg{0%,100%{opacity:.4}50%{opacity:1}}
.king-shatter{animation:kingShatter 1.1s ease-in forwards;z-index:30}
@keyframes kingShatter{0%{filter:brightness(1)}25%{filter:brightness(2.6) drop-shadow(0 0 10px #fff);transform:scale(1.15)}40%{transform:scale(1.15) rotate(-4deg);opacity:1}100%{transform:scale(1.7) rotate(10deg);opacity:0;filter:brightness(3) blur(3px)}}
.king-ash{animation:kingAsh 2.2s ease-in forwards}
@keyframes kingAsh{0%{filter:none}35%{filter:grayscale(1) brightness(.25)}100%{filter:grayscale(1) brightness(0) blur(5px);opacity:0;transform:translateY(-16%) scale(.9)}}
.fx-slash{position:absolute;left:50%;top:50%;width:520%;height:4px;margin-left:-260%;margin-top:-2px;border-radius:4px;background:linear-gradient(90deg,transparent,#fff 20%,#7df9ff 50%,#fff 80%,transparent);box-shadow:0 0 12px #7df9ff,0 0 24px #ffd54a;opacity:0;transform:rotate(var(--a)) scaleX(0);animation:slash .4s ease-out .12s forwards}
@keyframes slash{0%{transform:rotate(var(--a)) scaleX(0);opacity:1}60%{opacity:1}100%{transform:rotate(var(--a)) scaleX(1);opacity:0}}
.cine{position:fixed;inset:0;z-index:88;pointer-events:none;overflow:hidden;animation:cineOut 2.6s linear forwards}
@keyframes cineOut{0%,84%{opacity:1}100%{opacity:0}}
.cine-rays{position:absolute;left:50%;top:45%;width:180vmax;height:180vmax;margin:-90vmax 0 0 -90vmax;background:repeating-conic-gradient(from 0deg,rgba(255,215,94,0) 0deg 7deg,rgba(255,215,94,.32) 9deg 12deg,rgba(125,249,255,.12) 13deg 14deg,rgba(255,215,94,0) 15deg 20deg);-webkit-mask:radial-gradient(circle,#000 0%,transparent 55%);mask:radial-gradient(circle,#000 0%,transparent 55%);animation:raysIn 2.6s ease-out forwards,spin 18s linear infinite}
@keyframes raysIn{0%{opacity:0}15%{opacity:1}80%{opacity:.9}100%{opacity:0}}
.cine-flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(255,247,214,.95),rgba(255,197,66,.45) 30%,transparent 65%);mix-blend-mode:screen;animation:cineFlash 1.2s ease-out forwards}
@keyframes cineFlash{0%{opacity:0}10%{opacity:1}100%{opacity:0}}
.cine-sparks span{position:absolute;bottom:-10px;border-radius:50%;background:#ffe58a;box-shadow:0 0 8px 2px #ffb300;opacity:0;animation-name:sparkUp;animation-timing-function:cubic-bezier(.2,.6,.3,1);animation-fill-mode:forwards}
@keyframes sparkUp{0%{transform:translateY(0);opacity:0}10%{opacity:1}100%{transform:translate(20px,-95vh);opacity:0}}
.cine-title-wrap{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;padding:0 10px}
.cine-title{font-weight:900;font-size:clamp(40px,13vw,76px);letter-spacing:.3em;padding-left:.3em;line-height:1.08}
.cine-sub{font-weight:900;font-size:clamp(15px,4.8vw,24px);letter-spacing:.42em;padding-left:.42em;margin-top:10px}
.cine-gold{background:linear-gradient(180deg,#fffbe6 0%,#ffe58a 34%,#c58a12 52%,#fff1b8 68%,#a86b05 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 14px rgba(255,190,40,.75)) drop-shadow(0 3px 0 rgba(80,50,0,.65));animation:titleIn .75s cubic-bezier(.2,1.4,.3,1) .35s both}
@keyframes titleIn{0%{transform:scale(2.2);opacity:0}100%{transform:scale(1);opacity:1}}
.cine-desat{position:absolute;inset:0;-webkit-backdrop-filter:grayscale(1) brightness(.7);backdrop-filter:grayscale(1) brightness(.7);opacity:0;animation:fadeIn .9s ease-out forwards}
@keyframes fadeIn{to{opacity:1}}
.cine-dark{position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,transparent 0%,rgba(0,0,0,.6) 32%,#000 62%);background-position:center;animation:darkClose 1.25s cubic-bezier(.6,0,.4,1) forwards}
@keyframes darkClose{0%{background-size:700% 700%;opacity:.2}100%{background-size:140% 140%;opacity:1}}
.cine-cracks{position:absolute;inset:0;width:100%;height:100%}
.cine-cracks path{fill:none;stroke:rgba(220,225,235,.55);stroke-width:1.4;stroke-dasharray:600;stroke-dashoffset:600;animation:crackDraw .5s ease-out .35s forwards;filter:drop-shadow(0 0 2px rgba(255,255,255,.4))}
@keyframes crackDraw{to{stroke-dashoffset:0}}
.cine-dark-title{font-size:clamp(26px,8.2vw,56px);letter-spacing:.2em;padding-left:.2em;color:#b91c1c;text-shadow:0 0 18px rgba(185,28,28,.65),0 2px 0 #111;animation:darkTitle 1.9s ease-out .45s both}
@keyframes darkTitle{0%{opacity:0;filter:blur(8px);transform:scale(1.15)}30%{opacity:1;filter:blur(0);transform:scale(1)}42%{opacity:.35}48%{opacity:1}70%{color:#9f1239}100%{opacity:1;color:#cbd5e1}}
.rc-spec-badge{background:linear-gradient(90deg,rgba(139,92,246,.22),rgba(236,72,153,.18));border:1px solid rgba(196,181,253,.5);color:#ede9fe;font-size:12px;box-shadow:0 0 12px rgba(139,92,246,.25)}
.rc-cloud-dot{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:999px;background:#121622;border:1px solid #262d40}
@media (max-width:400px){.rc-logo-sub{display:none}}@media (max-width:360px){.rc-h1{font-size:21px}}
`;

/* =====================================================================
   15) ANA UYGULAMA
   ===================================================================== */
function Game({ username, onLogout }) {
  const [profile, setProfile] = useState(() => loadProfile(username));
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const onLogoutRef = useRef(onLogout);
  onLogoutRef.current = onLogout;
  const lastSyncRef = useRef(null);
  if (lastSyncRef.current === null) lastSyncRef.current = stable(pickSync(profile));
  const [cloudState, setCloudState] = useState(cloudOn() ? 'connecting' : 'off');
  const [globalHH, setGlobalHH] = useState(null);
  const happyHour = globalHH === null ? !!profile.happyHour : globalHH;
  const happyRef = useRef(happyHour);
  happyRef.current = happyHour;
  const [tab, setTab] = useState('play');
  const [opening, setOpening] = useState(null);
  const openingRef = useRef(null);
  openingRef.current = opening;
  const [floaters, setFloaters] = useState([]);
  const [shake, setShake] = useState(false);
  const [adminStage, setAdminStage] = useState(null); // null | 'gate' | 'panel'
  const [forcedRarity, setForcedRarity] = useState(null);
  const forcedRef = useRef(null);
  forcedRef.current = forcedRarity;
  const [adOpen, setAdOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const toastTimer = useRef(0);
  const logoClicks = useRef([]);
  const adminRef = useRef({});

  // ---- Firestore: users/{usernameLower} canlı dinle (admin değişiklikleri anında yansır)
  useEffect(() => {
    if (!cloudOn()) return undefined;
    let unsub = () => {};
    try {
      unsub = onSnapshot(userRef(username), (snap) => {
        if (snap.metadata.hasPendingWrites) return;
        setCloudState('live');
        if (!snap.exists()) return;
        const incoming = syncFromDoc(snap.data());
        if (incoming.status === 'banned') { onLogoutRef.current('Hesabın yönetici tarafından banlandı.'); return; }
        setProfile((p) => {
          const merged = normalizeProfile({ ...p, ...incoming }, username);
          lastSyncRef.current = stable(pickSync(merged));
          return merged;
        });
      }, () => setCloudState('error'));
    } catch (e) {
      setCloudState('error');
    }
    return () => unsub();
  }, [username]);

  // ---- Global Happy Hour (config/global)
  useEffect(() => {
    if (!cloudOn()) return undefined;
    let unsub = () => {};
    try {
      unsub = onSnapshot(globalRef(), (s) => setGlobalHH(s.exists() ? !!s.data().happyHour : false), () => {});
    } catch (e) {
      /* yerel değer kullanılır */
    }
    return () => unsub();
  }, []);

  // ---- localStorage + Firestore'a yaz (değişiklik olduğunda)
  useEffect(() => {
    saveProfile(username, profile);
    if (!cloudOn()) return undefined;
    const data = pickSync(profile);
    const s = stable(data);
    if (s === lastSyncRef.current) return undefined;
    const t = setTimeout(() => {
      lastSyncRef.current = s;
      setDoc(userRef(username), { ...data, name: username, nameLower: lc(username), updatedAt: Date.now() }, { merge: true })
        .then(() => setCloudState('live'))
        .catch(() => setCloudState('error'));
    }, 300);
    return () => clearTimeout(t);
  }, [profile, username]);

  const setHappyHour = useCallback((next) => {
    if (cloudOn()) setDoc(globalRef(), { happyHour: next, updatedAt: Date.now() }, { merge: true }).catch(() => {});
    setProfile((p) => ({ ...p, happyHour: next }));
  }, []);
  useEffect(() => { Sound.setEnabled(profile.sound); }, [profile.sound]);

  const toast = useCallback((msg) => {
    clearTimeout(toastTimer.current);
    setToastMsg(msg);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2200);
  }, []);

  const floater = useCallback((amt) => {
    const id = Math.random().toString(36).slice(2);
    setFloaters((f) => [...f, { id, amt }]);
    setTimeout(() => setFloaters((f) => f.filter((x) => x.id !== id)), 1300);
  }, []);

  const addLog = useCallback((text) => {
    const entry = { id: Date.now() + Math.random(), t: Date.now(), text };
    setProfile((p) => ({ ...p, adminLogs: [entry, ...p.adminLogs].slice(0, 100) }));
  }, []);

  const toggleSound = useCallback(() => setProfile((p) => ({ ...p, sound: !p.sound })), []);

  const onMatchEnd = useCallback((info) => {
    const p = profileRef.current;
    let eloDelta = 0, gold = 0;
    if (info.settleKey && (p.onlineSettled || []).includes(info.settleKey)) return null;
    const doubled = !!happyRef.current && (info.mode === 'ai' || info.mode === 'online');
    if (info.mode === 'online') {
      const score = info.outcome === 'win' ? 1 : info.outcome === 'draw' ? 0.5 : 0;
      eloDelta = calcEloDelta(p.elo, info.oppElo || START_ELO, score);
      gold = info.abandon ? 0 : ONLINE_REWARD[info.outcome] || 0;
      if (doubled) gold *= 2;
    } else if (info.mode === 'ai') {
      const lv = BOT_LEVELS[info.level];
      const score = info.outcome === 'win' ? 1 : info.outcome === 'draw' ? 0.5 : 0;
      eloDelta = calcEloDelta(p.elo, lv.elo, score);
      gold = info.abandon ? 0 : info.outcome === 'win' ? lv.reward : info.outcome === 'draw' ? DRAW_REWARD : LOSS_REWARD;
      if (doubled) gold *= 2;
    }
    const newElo = Math.max(MIN_ELO, p.elo + eloDelta);
    eloDelta = newElo - p.elo;
    const entry = {
      id: Date.now() + Math.random(), date: Date.now(), mode: info.mode, level: info.level, tc: info.tc, outcome: info.outcome,
      reason: info.reason, moves: info.moves, eloFrom: p.elo, eloDelta, gold, doubled, color: info.color, opp: info.oppName || null,
    };
    setProfile((prev) => {
      const elo = Math.max(MIN_ELO, prev.elo + eloDelta);
      const st = { ...prev.stats };
      if (info.mode === 'ai' || info.mode === 'online') {
        if (info.outcome === 'win') st.wins += 1;
        else if (info.outcome === 'loss') st.losses += 1;
        else st.draws += 1;
      } else st.pvp += 1;
      st.goldEarned += gold;
      st.bestElo = Math.max(st.bestElo, elo);
      const settled = info.settleKey ? [info.settleKey, ...(prev.onlineSettled || [])].slice(0, 40) : prev.onlineSettled;
      return { ...prev, gold: prev.gold + gold, elo, stats: st, history: [entry, ...prev.history].slice(0, 50), onlineSettled: settled };
    });
    if (gold > 0) { floater(gold); setTimeout(() => Sound.coin(), 600); }
    return { eloDelta, gold, newElo, oldElo: p.elo, doubled };
  }, [floater]);

  const onAdReward = useCallback(() => {
    setProfile((p) => ({ ...p, gold: p.gold + AD_REWARD, stats: { ...p.stats, goldEarned: p.stats.goldEarned + AD_REWARD, ads: (p.stats.ads || 0) + 1 } }));
    floater(AD_REWARD);
    Sound.coin();
  }, [floater]);

  const onOpenCrate = (crate, giftIdx) => {
    const p = profileRef.current;
    if (openingRef.current) return;
    const gift = giftIdx !== null && giftIdx !== undefined;
    if (!gift && p.gold < crate.price) return;
    Sound.unlock();
    const rarity = forcedRef.current && CRATE_POOL[forcedRef.current].length ? forcedRef.current : rollRarity(crate.odds);
    if (forcedRef.current) setForcedRarity(null);
    const item = pickItem(crate, rarity);
    const strip = [];
    for (let i = 0; i < ROULETTE_LEN; i++) {
      if (i === ROULETTE_WIN) strip.push(item);
      else {
        let r = rollRarity(crate.odds);
        if ((i === ROULETTE_WIN + 1 || i === ROULETTE_WIN - 2) && Math.random() < 0.5) r = 'mythic';
        strip.push(pickItem(crate, r));
      }
    }
    if (gift) {
      setProfile((prev) => {
        const gc = [...prev.giftCrates];
        gc.splice(giftIdx, 1);
        return { ...prev, giftCrates: gc, stats: { ...prev.stats, crates: prev.stats.crates + 1 } };
      });
    } else {
      setProfile((prev) => ({ ...prev, gold: prev.gold - crate.price, stats: { ...prev.stats, crates: prev.stats.crates + 1 } }));
    }
    setOpening({ crate, strip, item, phase: 'spin', dup: false, refund: 0, gift });
    Sound.open();
  };

  const onSpinEnd = useCallback(() => {
    const o = openingRef.current;
    if (!o || o.phase !== 'spin') return;
    const item = o.item;
    const owned = profileRef.current.inv.includes(item.id);
    const refund = owned ? RARITY[item.rarity].refund : 0;
    setProfile((prev) => {
      if (prev.inv.includes(item.id)) {
        const rf = RARITY[item.rarity].refund;
        return { ...prev, gold: prev.gold + rf, stats: { ...prev.stats, goldEarned: prev.stats.goldEarned + rf } };
      }
      return { ...prev, inv: [...prev.inv, item.id] };
    });
    setOpening({ ...o, phase: 'reveal', dup: owned, refund });
    if (item.rarity === 'legendary' || item.rarity === 'mythic') {
      Sound.legendary(item.rarity === 'mythic');
      setShake(true);
      setTimeout(() => setShake(false), 700);
      if (navigator.vibrate) navigator.vibrate(item.rarity === 'mythic' ? [80, 50, 120, 50, 200] : [60, 40, 120]);
    } else Sound.reveal(item.rarity);
    if (owned) { floater(refund); setTimeout(() => Sound.coin(), 500); }
  }, [floater]);

  const onEquip = useCallback((id) => {
    const it = ITEM_BY_ID[id];
    if (!it) return;
    setProfile((p) => (p.inv.includes(id) ? { ...p, equipped: { ...p.equipped, [it.cat]: id } } : p));
    Sound.select();
    toast(`${it.name} kuşanıldı`);
  }, [toast]);

  const onLogoClick = () => {
    const now = Date.now();
    logoClicks.current = [...logoClicks.current.filter((t) => now - t < 1600), now];
    if (logoClicks.current.length >= 5) {
      logoClicks.current = [];
      setAdminStage('gate');
    }
  };

  const equippedIds = [profile.equipped.pieces, profile.equipped.boards, profile.equipped.effects];
  const canOpenAny = profile.giftCrates.length > 0 || CRATES.some((c) => profile.gold >= c.price);

  const NAV = [
    { id: 'play', name: 'Oyna', icon: Swords },
    { id: 'crates', name: 'Kasalar', icon: Package },
    { id: 'inventory', name: 'Dolap', icon: Shirt },
    { id: 'profile', name: 'Profil', icon: User },
  ];

  return (
    <div className={`rc-app ${shake ? 'app-shake' : ''}`} style={{ backgroundColor: '#090b10', color: '#f8fafc', minHeight: '100vh' }}>
      <style>{CSS}</style>
      <SvgDefs />

      {/* ÜST BAR */}
      <header className="rc-header">
        <div className="rc-header-in">
          <button type="button" onClick={onLogoClick} className="rc-logo" aria-label="ROYAL CHESS">
            <div className="rc-logo-mark"><Crown size={18} color="#1a1205" /></div>
            <div style={{ textAlign: 'left', lineHeight: 1 }}>
              <div className="logo-shimmer" style={{ fontWeight: 900, fontSize: 15, letterSpacing: '0.08em' }}>ROYAL CHESS</div>
              <div className="rc-logo-sub" style={{ fontSize: 9, color: C.dim, marginTop: 3, letterSpacing: '0.04em' }}>Efsanevi Taşlar & Kasa</div>
            </div>
          </button>
          <div className="rc-row" style={{ gap: 6 }}>
            <span className="rc-cloud-dot" title={cloudState === 'live' ? 'Bulut senkronize' : cloudState === 'connecting' ? 'Buluta bağlanıyor' : 'Yerel mod'} style={{ color: cloudState === 'live' ? C.green : cloudState === 'connecting' ? C.gold : C.dim }}>
              {cloudState === 'live' || cloudState === 'connecting' ? <Cloud size={15} /> : <CloudOff size={15} />}
            </span>
            {happyHour && <span className="rc-2x"><Zap size={11} fill="currentColor" />2X</span>}
            <div className="rc-pill" style={{ position: 'relative', background: '#121622', border: '1px solid rgba(245,197,66,.35)', color: C.gold, padding: '5px 10px' }}>
              <Coins size={15} />
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>{fmtNum(profile.gold)}</span>
              {floaters.map((f) => <span key={f.id} className="gold-float">+{f.amt}</span>)}
            </div>
            <div className="rc-pill" style={{ background: '#121622', border: `1px solid ${C.border}`, color: C.text, padding: '5px 10px' }}>
              <Trophy size={14} color={C.green} />
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>{profile.elo}</span>
            </div>
          </div>
        </div>
      </header>

      {/* İÇERİK — alt menünün üstüne binmemesi için sabit alt boşluk */}
      <main style={{ paddingBottom: '96px' }}>
        <PlayTab profile={profile} visible={tab === 'play'} onMatchEnd={onMatchEnd} adminRef={adminRef} happyHour={happyHour} onToggleSound={toggleSound} username={username} penaltyUntil={profile.penaltyUntil} onAbandon={() => setProfile((p) => ({ ...p, penaltyUntil: Date.now() + PENALTY_MS }))} />
        {tab === 'crates' && <CratesTab profile={profile} onOpen={onOpenCrate} onWatchAd={() => { Sound.unlock(); setAdOpen(true); }} />}
        {tab === 'inventory' && <InventoryTab profile={profile} onEquip={onEquip} />}
        {tab === 'profile' && (
          <ProfileTab profile={profile} onToggleSound={toggleSound} onLogout={onLogout} onReset={() => { setProfile(freshProfile(username)); toast('İlerleme sıfırlandı'); }} />
        )}
      </main>

      {/* ALT MENÜ */}
      <nav className="rc-nav">
        <div className="rc-nav-in">
          {NAV.map((n) => {
            const active = tab === n.id;
            return (
              <button key={n.id} type="button" onClick={() => setTab(n.id)} className={`rc-nav-btn ${active ? 'on' : ''}`}>
                <span className="rc-nav-ico"><n.icon size={21} strokeWidth={active ? 2.5 : 2} /></span>
                <span>{n.name}</span>
                {n.id === 'crates' && canOpenAny && !active && <span className="rc-nav-dot" />}
              </button>
            );
          })}
        </div>
      </nav>

      <CrateOverlay opening={opening} onSpinEnd={onSpinEnd} onClose={() => setOpening(null)} onEquip={onEquip} equippedIds={equippedIds} />

      {adOpen && <AdModal onClose={() => setAdOpen(false)} onReward={onAdReward} />}

      {adminStage === 'gate' && (
        <AdminGate
          onClose={() => setAdminStage(null)}
          onSuccess={() => { setAdminStage('panel'); addLog('Admin paneline giriş yapıldı'); Sound.reveal('mythic'); }}
        />
      )}
      {adminStage === 'panel' && (
        <AdminPanel
          username={username}
          happyHour={happyHour}
          setHappyHour={setHappyHour}
          profile={profile}
          setProfile={setProfile}
          onClose={() => setAdminStage(null)}
          addLog={addLog}
          toast={toast}
          adminRef={adminRef}
          forcedRarity={forcedRarity}
          setForcedRarity={setForcedRarity}
        />
      )}

      {toastMsg && (
        <div className="rc-toast pop-in">
          <Gem size={14} color={C.gold} /> {toastMsg}
        </div>
      )}
    </div>
  );
}

/* =====================================================================
   17) FIREBASE FIRESTORE — BULUT HESAP SENKRONİZASYONU
   ===================================================================== */
const firebaseConfig = {
  apiKey: 'AIzaSyCbOk-sIin7wZprc2dktMQthIRHWbqETh4',
  authDomain: 'royal-chess-83297.firebaseapp.com',
  projectId: 'royal-chess-83297',
  storageBucket: 'royal-chess-83297.firebasestorage.app',
  messagingSenderId: '538217859286',
  appId: '1:538217859286:web:d4dbb105e8a1cf793c2177',
  measurementId: 'G-N4BH2J396N',
};

let fbApp = null;
let db = null;
try {
  fbApp = initializeApp(firebaseConfig);
  db = getFirestore(fbApp);
} catch (e) {
  db = null; // Firebase yüklenemezse oyun yerel modda tam çalışır
}
const cloudOn = () => !!db;

const SYNC_FIELDS = ['nick', 'gold', 'elo', 'inv', 'equipped', 'giftCrates', 'history', 'stats', 'status', 'penaltyUntil', 'onlineSettled'];
const TAKEN_MSG = 'Bu kullanıcı adı zaten alınmış, başka bir isim seçin';
const NET_MSG = 'Sunucuya bağlanılamadı. İnternetini kontrol edip tekrar dene.';

/* Firestore doküman kimliği: users/{usernameLower} (özel karakterler güvenli kodlanır) */
function uid(name) {
  return lc(name).replace(/[/.~*[\]%#?`\\]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}
function clean(o) {
  return JSON.parse(JSON.stringify(o));
}
function stable(v) {
  if (Array.isArray(v)) return `[${v.map(stable).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stable(v[k])}`).join(',')}}`;
  return JSON.stringify(v === undefined ? null : v);
}
function pickSync(p) {
  const o = {};
  SYNC_FIELDS.forEach((k) => { o[k] = p[k] === undefined ? null : p[k]; });
  return clean(o);
}
function syncFromDoc(d) {
  const o = {};
  SYNC_FIELDS.forEach((k) => { if (d && d[k] !== undefined && d[k] !== null) o[k] = d[k]; });
  return o;
}
function withTimeout(promise, ms) {
  return Promise.race([promise, new Promise((_, rej) => setTimeout(() => rej(new Error('TIMEOUT')), ms))]);
}
const userRef = (name) => doc(db, 'users', uid(name));
const roomRef = (code) => doc(db, 'rooms', String(code));
const globalRef = () => doc(db, 'config', 'global');

function mirrorLocalAccount(name, hash, createdAt) {
  const acc = loadAccounts();
  acc[lc(name)] = { name, hash, createdAt: createdAt || Date.now() };
  saveAccounts(acc);
}

async function cloudRegister(rawName, pw) {
  const name = String(rawName || '').trim();
  const pass = String(pw || '');
  if (name.length < USER_MIN) return { ok: false, error: `Kullanıcı adı en az ${USER_MIN} karakter olmalı.` };
  if (name.length > USER_MAX) return { ok: false, error: `Kullanıcı adı en fazla ${USER_MAX} karakter olabilir.` };
  if (pass.length < PASS_MIN) return { ok: false, error: `Şifre en az ${PASS_MIN} karakter olmalı.` };
  if (SIM_PLAYERS.some((p) => lc(p.nick) === lc(name))) return { ok: false, error: TAKEN_MSG };
  if (!cloudOn()) return registerAccount(name, pass);
  const fresh = freshProfile(name);
  const hash = hashPw(name, pass);
  try {
    await withTimeout(runTransaction(db, async (tx) => {
      const s = await tx.get(userRef(name));
      if (s.exists()) throw new Error('TAKEN');
      tx.set(userRef(name), clean({ name, nameLower: lc(name), hash, createdAt: Date.now(), updatedAt: Date.now(), ...pickSync(fresh) }));
    }), 9000);
  } catch (e) {
    if (e && e.message === 'TAKEN') return { ok: false, error: TAKEN_MSG };
    return { ok: false, error: NET_MSG };
  }
  mirrorLocalAccount(name, hash);
  saveProfile(name, fresh);
  lsSet(LAST_USER_KEY, name);
  return { ok: true, name };
}

async function cloudLogin(rawName, pw) {
  const name = String(rawName || '').trim();
  const pass = String(pw || '');
  if (!name) return { ok: false, error: 'Kullanıcı adını gir.' };
  if (!pass) return { ok: false, error: 'Şifreni gir.' };
  if (!cloudOn()) return loginAccount(name, pass);
  let snap;
  try {
    snap = await withTimeout(getDoc(userRef(name)), 9000);
  } catch (e) {
    const r = loginAccount(name, pass); // çevrimdışı: yerel hesapla devam
    return r.ok ? { ...r, offline: true } : { ok: false, error: `${NET_MSG} (${r.error})` };
  }
  if (!snap.exists()) {
    const local = loadAccounts()[lc(name)];
    if (local && local.hash === hashPw(local.name, pass)) {
      const prof = loadProfile(local.name);
      if (prof.status === 'banned') return { ok: false, error: 'Bu hesap yönetici tarafından banlandı.' };
      try {
        await withTimeout(setDoc(userRef(local.name), clean({ name: local.name, nameLower: lc(local.name), hash: local.hash, createdAt: local.createdAt || Date.now(), updatedAt: Date.now(), ...pickSync(prof) })), 9000);
      } catch (e) {
        /* yükleme sonra tekrar denenir */
      }
      lsSet(LAST_USER_KEY, local.name);
      return { ok: true, name: local.name };
    }
    return { ok: false, error: 'Bu kullanıcı adıyla kayıtlı hesap bulunamadı. Kayıt Ol sekmesini dene.' };
  }
  const d = snap.data();
  if (d.hash !== hashPw(d.name, pass)) return { ok: false, error: 'Şifre hatalı. Lütfen tekrar dene.' };
  if (d.status === 'banned') return { ok: false, error: 'Bu hesap yönetici tarafından banlandı.' };
  mirrorLocalAccount(d.name, d.hash, d.createdAt);
  saveProfile(d.name, normalizeProfile({ ...loadProfile(d.name), ...syncFromDoc(d) }, d.name));
  lsSet(LAST_USER_KEY, d.name);
  return { ok: true, name: d.name };
}

/* =====================================================================
   18) ONLINE ODALAR (rooms/{code}) — saf yardımcılar
   ===================================================================== */
const ROOM_STALE_MS = 3 * 60 * 60 * 1000;
const SPEC_TTL = 45000;
const ONLINE_REWARD = { win: 100, draw: 20, loss: 5 };
const PAST_KEEP = 6;
const safeKey = (k) => k.replace(/\./g, '_');

function specCount(r) {
  const now = Date.now();
  return Object.values((r && r.spectators) || {}).filter((t) => typeof t === 'number' && now - t < SPEC_TTL).length;
}
function roomAlive(r) {
  return r && r.status !== 'finished' && Date.now() - (r.updatedAt || 0) < ROOM_STALE_MS;
}

function newRoomDoc(code, tcId, seat) {
  const tc = TIME_CONTROLS.find((t) => t.id === tcId) || TIME_CONTROLS[1];
  const state = ENGINE.initialState();
  return clean({
    code, createdAt: Date.now(), updatedAt: Date.now(), tc: tc.id, tcMs: tc.ms, status: 'waiting',
    white: seat, black: null, state, history: [], positions: { [safeKey(ENGINE.posKey(state))]: 1 },
    captured: { w: [], b: [] }, lastMove: null, animMove: null, check: false, moveNo: 0,
    clock: { w: tc.ms, b: tc.ms }, result: null, past: [], takeback: null, takebackResult: null,
    takebacks: { w: 0, b: 0 }, spectators: {},
  });
}

/* Bir hamleden sonra oda dokümanına yazılacak alanlar (null = geçersiz hamle) */
function roomMoveUpdate(r, m, role, elapsed) {
  if (!r || r.status !== 'playing' || r.result || r.takeback || r.state.turn !== role) return null;
  const s = r.state;
  const legal = ENGINE.legalMoves(s).find((x) => x.from === m.from && x.to === m.to && (x.promo || null) === (m.promo || null));
  if (!legal) return null;
  const san = ENGINE.toSAN(s, legal);
  const ns = ENGINE.makeMove(s, legal);
  const pk = safeKey(ENGINE.posKey(ns));
  const positions = { ...(r.positions || {}), [pk]: ((r.positions || {})[pk] || 0) + 1 };
  const captured = { w: [...(r.captured.w || [])], b: [...(r.captured.b || [])] };
  if (legal.captured) captured[s.turn].push(legal.captured);
  const st = ENGINE.gameStatus(ns);
  let result = null;
  if (st.over) result = { winner: st.winner, reason: st.reason };
  else if (positions[pk] >= 3) result = { winner: null, reason: 'Üçlü Tekrar' };
  const clock = { ...r.clock };
  if (r.tcMs) clock[role] = Math.max(0, (r.clock[role] || 0) - Math.max(0, elapsed));
  if (r.tcMs && clock[role] <= 0 && !result) result = { winner: role === 'w' ? 'b' : 'w', reason: 'Süre Bitti' };
  const snap = { state: r.state, history: r.history, positions: r.positions, captured: r.captured, lastMove: r.lastMove, check: r.check };
  return clean({
    state: ns,
    history: [...r.history, { san, from: legal.from, to: legal.to, color: s.turn }],
    positions, captured, lastMove: { from: legal.from, to: legal.to }, animMove: null, check: st.check,
    moveNo: r.moveNo + 1, clock, past: [...(r.past || []).slice(-(PAST_KEEP - 1)), snap],
    takeback: null, result, status: result ? 'finished' : 'playing', updatedAt: Date.now(),
  });
}

/* Kabul edilen geri alma isteği: son hamleyi geri sar */
function roomUndoUpdate(x) {
  if (!x || !x.takeback || x.result || x.moveNo !== x.takeback.moveNo) return null;
  const past = x.past || [];
  if (!past.length) return null;
  const snap = past[past.length - 1];
  const undone = x.history[x.history.length - 1];
  return clean({
    ...snap, past: past.slice(0, -1), moveNo: x.moveNo + 1,
    animMove: undone ? { from: undone.to, to: undone.from } : null,
    takeback: null, takebackResult: { by: x.takeback.by, ok: true, at: Date.now() }, updatedAt: Date.now(),
  });
}

async function createRoom(seat, tcId, custom) {
  if (!cloudOn()) return { ok: false, error: 'Bulut bağlantısı yok.' };
  const codes = custom ? [custom] : Array.from({ length: 12 }, () => String(Math.floor(1000 + Math.random() * 9000)));
  for (const code of codes) {
    try {
      await withTimeout(runTransaction(db, async (tx) => {
        const s = await tx.get(roomRef(code));
        if (s.exists() && roomAlive(s.data())) throw new Error('BUSY');
        tx.set(roomRef(code), newRoomDoc(code, tcId, seat));
      }), 9000);
      return { ok: true, code };
    } catch (e) {
      if (e && e.message === 'BUSY') {
        if (custom) return { ok: false, error: 'Bu oda kodu şu an kullanımda, başka bir kod dene.' };
        continue;
      }
      return { ok: false, error: NET_MSG };
    }
  }
  return { ok: false, error: 'Boş oda kodu bulunamadı, tekrar dene.' };
}

async function joinRoom(code, seat, wantSpectate, canPlay) {
  if (!cloudOn()) return { ok: false, error: 'Bulut bağlantısı yok.' };
  let role = 'spec';
  try {
    await withTimeout(runTransaction(db, async (tx) => {
      const ref = roomRef(code);
      const s = await tx.get(ref);
      if (!s.exists()) throw new Error('NOROOM');
      const r = s.data();
      if (r.white && r.white.id === seat.id) { role = 'w'; return; }
      if (r.black && r.black.id === seat.id) { role = 'b'; return; }
      if (!roomAlive(r)) throw new Error('FINISHED');
      if (!wantSpectate && canPlay && !r.black && r.status === 'waiting') {
        role = 'b';
        tx.update(ref, { black: seat, status: 'playing', startedAt: Date.now(), updatedAt: Date.now() });
        return;
      }
      role = 'spec';
      tx.update(ref, { [`spectators.${seat.id}`]: Date.now() });
    }), 9000);
  } catch (e) {
    const m = e && e.message;
    if (m === 'NOROOM') return { ok: false, error: `${code} kodlu oda bulunamadı.` };
    if (m === 'FINISHED') return { ok: false, error: 'Bu odadaki maç bitmiş.' };
    return { ok: false, error: NET_MSG };
  }
  return { ok: true, role };
}

function useActiveRooms() {
  const [rooms, setRooms] = useState([]);
  useEffect(() => {
    if (!cloudOn()) return undefined;
    let unsub = () => {};
    try {
      unsub = onSnapshot(query(collection(db, 'rooms'), where('status', 'in', ['waiting', 'playing'])), (qs) => {
        const list = [];
        qs.forEach((d) => { const r = d.data(); if (roomAlive(r)) list.push(r); });
        list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        setRooms(list);
      }, () => setRooms([]));
    } catch (e) {
      setRooms([]);
    }
    return () => unsub();
  }, []);
  return rooms;
}

/* =====================================================================
   19) ONLINE LOBİ (Oda Kur / Koda Katıl / Aktif Odalar)
   ===================================================================== */
function OnlineLobby({ username, profile, tcId, penaltyLeft, onEnter }) {
  const [codeIn, setCodeIn] = useState('');
  const [custom, setCustom] = useState('');
  const [busy, setBusy] = useState(null);
  const [err, setErr] = useState('');
  const rooms = useActiveRooms();
  const tcObj = TIME_CONTROLS.find((t) => t.id === tcId) || TIME_CONTROLS[1];

  if (!cloudOn()) {
    return (
      <div className="rc-card" style={{ marginTop: 16, padding: 14, borderColor: 'rgba(245,197,66,.4)' }}>
        <div className="rc-row" style={{ gap: 8, fontWeight: 900 }}><CloudOff size={18} color={C.gold} /> Online oda şu an kullanılamıyor</div>
        <div style={{ fontSize: 13, color: C.muted, marginTop: 6, lineHeight: 1.5 }}>
          Firebase sunucusuna bağlanılamadı. Bu önizleme sayfası güvenlik nedeniyle dış sunuculara bağlanamaz; online oda, izleyici modu ve bulut kaydı oyunu kendi projende (<b style={{ color: C.text }}>npm i firebase</b>) çalıştırdığında açılır. Bot ve 2 kişilik mod burada tam çalışır.
        </div>
      </div>
    );
  }

  const seat = { id: uid(username), name: username, elo: profile.elo };
  const create = async () => {
    setErr('');
    if (penaltyLeft > 0) { setErr(`Maç Terk Cezası: ${fmtSec(penaltyLeft)} sonra oda kurabilirsin.`); return; }
    if (custom && !/^\d{4}$/.test(custom)) { setErr('Özel oda kodu tam 4 haneli bir sayı olmalı.'); return; }
    setBusy('create');
    const r = await createRoom(seat, tcId, custom || null);
    setBusy(null);
    if (!r.ok) { setErr(r.error); Sound.illegal(); return; }
    Sound.start();
    onEnter(r.code);
  };
  const join = async (code, spectate) => {
    setErr('');
    if (!/^\d{4}$/.test(code)) { setErr('Oda kodu 4 haneli olmalı.'); return; }
    setBusy(`join${code}`);
    const r = await joinRoom(code, seat, spectate, penaltyLeft <= 0);
    setBusy(null);
    if (!r.ok) { setErr(r.error); Sound.illegal(); return; }
    onEnter(code);
  };

  return (
    <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      {err && (
        <div role="alert" className="rc-shake-x" style={{ padding: '10px 12px', borderRadius: 10, background: 'rgba(220,38,38,.12)', border: '1px solid rgba(248,113,113,.45)', color: '#fca5a5', fontSize: 13, fontWeight: 800, display: 'flex', gap: 8 }}>
          <AlertTriangle size={16} style={{ flexShrink: 0 }} /> <span>{err}</span>
        </div>
      )}
      <div className="rc-card" style={{ padding: 14 }}>
        <div className="rc-row rc-between">
          <div className="rc-row" style={{ gap: 8, fontWeight: 900, fontSize: 15 }}><Plus size={17} color={C.gold} /> Oda Kur</div>
          <span className="rc-pill" style={{ background: '#0d1018', border: `1px solid ${C.border}`, color: C.muted, fontSize: 11 }}><tcObj.icon size={12} /> {tcObj.name} • {tcObj.sub}</span>
        </div>
        <div className="rc-mini-label" style={{ marginTop: 12 }}>Özel kod (isteğe bağlı)</div>
        <input value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="Boş bırak: rastgele (örn. 4829)" className="rc-input" style={{ fontSize: 16, letterSpacing: custom ? '0.3em' : 0 }} />
        <button type="button" onClick={create} disabled={!!busy} className="rc-btn rc-btn-gold" style={{ width: '100%', padding: '13px 0', marginTop: 10, fontSize: 15 }}>
          {busy === 'create' ? 'Oda kuruluyor…' : <><Globe size={17} /> ODA KUR</>}
        </button>
        <div style={{ fontSize: 11, color: C.dim, marginTop: 8 }}>Odayı kuran Beyaz, katılan ilk oyuncu Siyah olur. Süreyi yukarıdan seç.</div>
      </div>

      <div className="rc-card" style={{ padding: 14 }}>
        <div className="rc-row" style={{ gap: 8, fontWeight: 900, fontSize: 15 }}><Users size={17} color={C.gold} /> Koda Katıl</div>
        <div className="rc-row" style={{ gap: 8, marginTop: 12 }}>
          <input value={codeIn} onChange={(e) => setCodeIn(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="____" className="rc-input" style={{ fontSize: 22, fontWeight: 900, textAlign: 'center', letterSpacing: '0.45em', flex: 1 }} onKeyDown={(e) => { if (e.key === 'Enter') join(codeIn, false); }} />
          <button type="button" onClick={() => join(codeIn, false)} disabled={!!busy || codeIn.length !== 4} className="rc-btn rc-btn-gold" style={{ padding: '0 18px', alignSelf: 'stretch' }}>
            {busy === `join${codeIn}` ? '…' : 'KATIL'}
          </button>
        </div>
        <div style={{ fontSize: 11, color: C.dim, marginTop: 8 }}>İki koltuk doluysa otomatik olarak İzleyici olarak girersin.</div>
      </div>

      <div className="rc-card" style={{ padding: 14 }}>
        <div className="rc-row rc-between">
          <div className="rc-row" style={{ gap: 8, fontWeight: 900, fontSize: 15 }}><Activity size={17} color={C.gold} /> Aktif Odalar</div>
          <span style={{ fontSize: 12, color: C.muted, fontWeight: 800 }}>{rooms.length}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
          {rooms.length === 0 && <div style={{ fontSize: 12, color: C.dim, textAlign: 'center', padding: 10 }}>Şu an açık oda yok. İlk odayı sen kur!</div>}
          {rooms.slice(0, 20).map((r) => {
            const mine = (r.white && r.white.id === seat.id) || (r.black && r.black.id === seat.id);
            const waiting = r.status === 'waiting';
            const t = TIME_CONTROLS.find((x) => x.id === r.tc);
            return (
              <div key={r.code} className="rc-row" style={{ gap: 10, padding: '8px 10px', borderRadius: 12, background: '#0d1018', border: `1px solid ${C.border}` }}>
                <div style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontWeight: 900, fontSize: 15, color: C.gold, letterSpacing: '0.12em' }}>{r.code}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="rc-trunc" style={{ fontSize: 12, fontWeight: 800 }}>{r.white ? r.white.name : '—'} <span style={{ color: C.dim }}>vs</span> {r.black ? r.black.name : '…'}</div>
                  <div className="rc-row" style={{ gap: 6, fontSize: 10, color: C.muted, marginTop: 2 }}>
                    <span style={{ color: waiting ? C.gold : C.green, fontWeight: 900 }}>{waiting ? 'BEKLİYOR' : 'CANLI'}</span>
                    <span>{t ? t.name : ''}</span>
                    <span className="rc-row" style={{ gap: 2 }}><Eye size={10} /> {specCount(r)}</span>
                  </div>
                </div>
                {mine ? (
                  <button type="button" onClick={() => join(r.code, false)} className="rc-btn rc-btn-small rc-btn-gold" style={{ padding: '7px 10px' }}>Dön</button>
                ) : waiting ? (
                  <button type="button" onClick={() => join(r.code, false)} disabled={!!busy} className="rc-btn rc-btn-small rc-btn-gold" style={{ padding: '7px 10px' }}>Katıl</button>
                ) : (
                  <button type="button" onClick={() => join(r.code, true)} disabled={!!busy} className="rc-btn rc-btn-small rc-btn-dark" style={{ padding: '7px 10px' }}><Eye size={12} /> İzle</button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   20) ONLINE MAÇ EKRANI (oyuncu + izleyici)
   ===================================================================== */
function OnlineMatch({ code, username, profile, onLeave, onMatchEnd, onAbandon, onToggleSound }) {
  const myId = uid(username);
  const [room, setRoom] = useState(null);
  const [gone, setGone] = useState(null);
  const roomCur = useRef(null);
  const recvRef = useRef(Date.now());
  const prevRef = useRef({ moveNo: -1, status: null, resultKey: null, tbAt: 0 });
  const [, setTick] = useState(0);
  const [selected, setSelectedState] = useState(null);
  const selectedRef = useRef(null);
  const setSelected = (v) => { selectedRef.current = v; setSelectedState(v); };
  const [promo, setPromo] = useState(null);
  const [flipFlag, setFlipFlag] = useState(false);
  const [fxList, setFxList] = useState([]);
  const [cinema, setCinema] = useState(null);
  const [mateAnim, setMateAnim] = useState(null);
  const [notice, setNotice] = useState(null);
  const noticeTimer = useRef(0);
  const [resultModal, setResultModal] = useState(null);
  const [abandonAsk, setAbandonAsk] = useState(null);
  const [copied, setCopied] = useState(false);
  const claimRef = useRef(false);
  const settledRef = useRef({});
  const api = useRef({});
  const moveListRef = useRef(null);

  const piecesKey = ITEM_BY_ID[profile.equipped.pieces].key;
  const boardKey = ITEM_BY_ID[profile.equipped.boards].key;
  const fxKey = ITEM_BY_ID[profile.equipped.effects].key;
  const role = room ? (room.white && room.white.id === myId ? 'w' : room.black && room.black.id === myId ? 'b' : 'spec') : 'spec';
  const roleRef = useRef(role);
  roleRef.current = role;

  const showNotice = (text, tone, ms) => {
    clearTimeout(noticeTimer.current);
    setNotice({ text, tone: tone || 'info', id: Date.now() });
    noticeTimer.current = setTimeout(() => setNotice(null), ms || 2400);
  };
  const spawnFx = (type, sq, big) => {
    if (!type || type === 'none' || sq < 0) return;
    const id = Math.random().toString(36).slice(2);
    setFxList((l) => [...l, { id, type, sq, big, parts: makeParts(type, big) }]);
    setTimeout(() => setFxList((l) => l.filter((f) => f.id !== id)), big ? 3300 : 1150);
  };

  const settle = (r, myRole) => {
    if (!r || !r.result || myRole === 'spec' || r.result.cancel) return null;
    const key = `${r.code}-${r.createdAt}`;
    if (settledRef.current[key]) return settledRef.current[key];
    const outcome = r.result.winner === null ? 'draw' : r.result.winner === myRole ? 'win' : 'loss';
    const opp = myRole === 'w' ? r.black : r.white;
    const rw = onMatchEnd({
      mode: 'online', outcome, reason: r.result.reason, moves: r.history.length, color: myRole, tc: r.tc,
      oppElo: opp ? opp.elo : START_ELO, oppName: opp ? opp.name : 'Rakip', settleKey: key,
      abandon: r.result.reason === ABANDON_REASON && r.result.loser === myRole,
    });
    if (rw) settledRef.current[key] = rw;
    return rw;
  };

  const handleResult = (r, myRole, first) => {
    const res = r.result;
    if (res.cancel) {
      setResultModal({ cancel: true, reason: res.reason });
      return;
    }
    let cine = null;
    if (!first && res.reason === 'Şah Mat') {
      const loser = res.winner === 'w' ? 'b' : 'w';
      const kSq = ENGINE.kingSq(r.state.b, loser);
      const win = myRole === 'spec' || myRole === res.winner;
      cine = win ? 'victory' : 'defeat';
      setMateAnim({ sq: kSq, type: win ? 'shatter' : 'ash' });
      spawnFx(win ? 'shards' : 'ash', kSq, true);
      if (win && myRole !== 'spec' && fxKey !== 'none') spawnFx(fxKey, kSq, true);
      const cid = Date.now();
      setCinema({ type: cine, id: cid });
      setTimeout(() => setCinema((c) => (c && c.id === cid ? null : c)), CINEMA_MS);
      if (win) Sound.victoryEpic();
      else Sound.darkDrone();
    } else if (!first) {
      if (res.winner === null) Sound.draw();
      else if (myRole === 'spec' || res.winner === myRole) Sound.win();
      else Sound.lose();
    }
    const rewards = settle(r, myRole);
    setTimeout(() => {
      setResultModal({ winner: res.winner, reason: res.reason, spec: myRole === 'spec', role: myRole, rewards });
    }, cine ? CINEMA_MS + 150 : 400);
  };

  api.current.spawnFx = spawnFx;
  api.current.handleResult = handleResult;
  api.current.showNotice = showNotice;
  api.current.fxKey = fxKey;

  // ---- Oda dokümanını canlı dinle
  useEffect(() => {
    let unsub = () => {};
    try {
      unsub = onSnapshot(roomRef(code), (snap) => {
        if (!snap.exists()) { setGone('Oda bulunamadı veya silindi.'); return; }
        const r = snap.data();
        const prev = prevRef.current;
        const first = prev.moveNo === -1;
        const myRole = r.white && r.white.id === myId ? 'w' : r.black && r.black.id === myId ? 'b' : 'spec';
        if (r.moveNo !== prev.moveNo || r.status !== prev.status) {
          recvRef.current = Date.now();
          claimRef.current = false;
        }
        if (!first && r.moveNo > prev.moveNo) {
          setSelected(null);
          setPromo(null);
          if (r.animMove) {
            Sound.castle();
            if (myRole === 'spec') api.current.showNotice('Hamle geri alındı', 'info');
          } else if (r.history.length) {
            const last = r.history[r.history.length - 1];
            const san = last.san || '';
            if (!san.includes('#')) {
              if (san.includes('+')) Sound.check();
              else if (san.includes('x')) Sound.capture();
              else if (san.startsWith('O-O')) Sound.castle();
              else Sound.move();
            }
            if (san.includes('x')) {
              const k = api.current.fxKey;
              api.current.spawnFx(last.color === myRole && k !== 'none' ? k : 'hit', last.to, false);
            }
          }
        }
        if (!first && prev.status === 'waiting' && r.status === 'playing') {
          Sound.start();
          api.current.showNotice(myRole === 'w' ? `${r.black ? r.black.name : 'Rakip'} katıldı — maç başladı!` : 'Maç başladı!', 'good');
        }
        const tbAt = r.takebackResult ? r.takebackResult.at : 0;
        if (!first && tbAt && tbAt !== prev.tbAt && r.takebackResult.by === myRole) {
          if (r.takebackResult.ok) api.current.showNotice('Rakip kabul etti — hamlen geri alındı', 'good');
          else { api.current.showNotice('Rakip geri alma isteğini reddetti', 'bad', 2600); Sound.illegal(); }
        }
        const resultKey = r.result ? `${r.createdAt}-${r.result.reason}-${r.result.winner}` : null;
        if (resultKey && resultKey !== prev.resultKey) api.current.handleResult(r, myRole, first);
        prevRef.current = { moveNo: r.moveNo, status: r.status, resultKey, tbAt };
        roomCur.current = r;
        setRoom(r);
      }, () => setGone('Bağlantı hatası: oda dinlenemiyor.'));
    } catch (e) {
      setGone('Bulut bağlantısı yok.');
    }
    return () => unsub();
  }, [code, myId]);

  // ---- Saat + süre bitimi kontrolü
  const remaining = (r, side) => {
    if (!r || !r.tcMs) return 0;
    const base = r.clock[side] || 0;
    if (r.status !== 'playing' || r.result || r.state.turn !== side) return base;
    return base - (Date.now() - recvRef.current);
  };
  useEffect(() => {
    const id = setInterval(() => {
      setTick((t) => (t + 1) % 1000000);
      const r = roomCur.current;
      const myRole = roleRef.current;
      if (!r || !r.tcMs || r.status !== 'playing' || r.result || myRole === 'spec' || claimRef.current) return;
      const side = r.state.turn;
      if (remaining(r, side) > 0) return;
      claimRef.current = true;
      const mv = r.moveNo;
      runTransaction(db, async (tx) => {
        const s = await tx.get(roomRef(code));
        const x = s.data();
        if (!x || x.result || x.moveNo !== mv || x.status !== 'playing') return;
        tx.update(roomRef(code), { result: { winner: side === 'w' ? 'b' : 'w', reason: 'Süre Bitti' }, status: 'finished', [`clock.${side}`]: 0, updatedAt: Date.now() });
      }).catch(() => { claimRef.current = false; });
    }, 200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  // ---- İzleyici nabzı (aktif izleyici sayısı için)
  useEffect(() => {
    if (role !== 'spec' || !room) return undefined;
    const beat = () => updateDoc(roomRef(code), { [`spectators.${myId}`]: Date.now() }).catch(() => {});
    beat();
    const id = setInterval(beat, 20000);
    return () => {
      clearInterval(id);
      updateDoc(roomRef(code), { [`spectators.${myId}`]: deleteField() }).catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, code, myId, !!room]);

  useEffect(() => {
    if (moveListRef.current) moveListRef.current.scrollLeft = moveListRef.current.scrollWidth;
  }, [room && room.history.length]);

  // ---- Hamle gönder (anında yerel gösterim + Firestore)
  const sendMove = (m) => {
    const r = roomCur.current;
    const data = roomMoveUpdate(r, m, roleRef.current, Date.now() - recvRef.current);
    if (!data) return;
    updateDoc(roomRef(code), data).catch(() => api.current.showNotice('Hamle gönderilemedi — bağlantını kontrol et', 'bad'));
    setSelected(null);
  };
  api.current.sendMove = sendMove;

  const onSquare = useCallback((sq) => {
    const r = roomCur.current;
    const myRole = roleRef.current;
    if (!r || r.status !== 'playing' || r.result || myRole === 'spec' || r.state.turn !== myRole || r.takeback) return;
    const s = r.state;
    const p = s.b[sq];
    const sel = selectedRef.current;
    if (sel !== null && sel !== sq) {
      const moves = ENGINE.legalMoves(s).filter((m) => m.from === sel && m.to === sq);
      if (moves.length) {
        if (moves[0].promo) { setPromo({ from: sel, to: sq, color: s.turn }); return; }
        api.current.sendMove(moves[0]);
        return;
      }
    }
    if (p && p[0] === s.turn) {
      if (sel === sq) setSelected(null);
      else { setSelected(sq); Sound.select(); }
    } else {
      if (sel !== null) Sound.illegal();
      setSelected(null);
    }
  }, []);

  const requestTakeback = () => {
    const r = roomCur.current;
    if (!r || r.status !== 'playing' || r.result || role === 'spec' || r.takeback) return;
    const used = (r.takebacks && r.takebacks[role]) || 0;
    if (used >= TAKEBACK_LIMIT) { showNotice(`Bu maçtaki geri alma hakların bitti (${TAKEBACK_LIMIT}/${TAKEBACK_LIMIT})`, 'bad'); return; }
    if (r.state.turn === role || !(r.past || []).length || !r.history.length) { showNotice('Yalnızca son hamleni, rakip oynamadan geri alabilirsin', 'info'); return; }
    updateDoc(roomRef(code), { takeback: { by: role, moveNo: r.moveNo, at: Date.now() }, [`takebacks.${role}`]: used + 1, updatedAt: Date.now() })
      .catch(() => showNotice('İstek gönderilemedi', 'bad'));
  };
  const answerTakeback = (accept) => {
    const r = roomCur.current;
    if (!r || !r.takeback) return;
    if (!accept) {
      updateDoc(roomRef(code), { takeback: null, takebackResult: { by: r.takeback.by, ok: false, at: Date.now() }, updatedAt: Date.now() }).catch(() => {});
      return;
    }
    runTransaction(db, async (tx) => {
      const s = await tx.get(roomRef(code));
      const data = roomUndoUpdate(s.data());
      tx.update(roomRef(code), data || { takeback: null });
    }).catch(() => showNotice('Geri alma uygulanamadı', 'bad'));
  };

  const leave = () => {
    const r = roomCur.current;
    if (!r || gone) { onLeave(); return; }
    if (role === 'spec' || r.result || r.status === 'finished') { onLeave(); return; }
    if (r.status === 'waiting') {
      updateDoc(roomRef(code), { status: 'finished', result: { winner: null, reason: 'Oda kapatıldı', cancel: true }, updatedAt: Date.now() }).catch(() => {});
      onLeave();
      return;
    }
    if (r.moveNo === 0) {
      updateDoc(roomRef(code), { status: 'finished', result: { winner: null, reason: 'Maç İptal Edildi', cancel: true }, updatedAt: Date.now() }).catch(() => {});
      onLeave();
      return;
    }
    setAbandonAsk('exit');
  };
  const resign = () => {
    const r = roomCur.current;
    if (!r || r.result || role === 'spec') return;
    if (r.moveNo === 0) { leave(); return; }
    setAbandonAsk('resign');
  };
  const confirmAbandon = () => {
    const kind = abandonAsk;
    setAbandonAsk(null);
    const r = roomCur.current;
    if (!r || r.result || role === 'spec') return;
    const res = { winner: role === 'w' ? 'b' : 'w', reason: ABANDON_REASON, loser: role };
    updateDoc(roomRef(code), { status: 'finished', result: res, takeback: null, updatedAt: Date.now() }).catch(() => {});
    const rw = settle({ ...r, result: res }, role);
    onAbandon();
    if (kind === 'exit') onLeave(rw ? `Maçı terk ettin: ELO ${rw.oldElo} → ${rw.newElo} (${rw.eloDelta} ELO) • 60 sn ceza` : null);
  };

  const copyCode = () => {
    try {
      if (navigator.clipboard) navigator.clipboard.writeText(String(code)).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }).catch(() => {});
    } catch (e) {
      /* pano kapalı */
    }
  };

  const targets = useMemo(() => {
    if (!room || selected === null || room.result) return new Set();
    return new Set(ENGINE.legalMoves(room.state).filter((m) => m.from === selected).map((m) => m.to));
  }, [room, selected]);
  const checkSq = useMemo(() => {
    if (!room) return -1;
    if (room.check || (room.result && room.result.reason === 'Şah Mat')) return ENGINE.kingSq(room.state.b, room.state.turn);
    return -1;
  }, [room]);

  // ---------------- render ----------------
  const overlays = (
    <>
      {cinema && <MateCinematic key={cinema.id} type={cinema.type} />}
      {notice && (
        <div key={notice.id} className={`rc-notice pop-in tone-${notice.tone}`}>
          {notice.tone === 'good' ? <Check size={15} /> : notice.tone === 'bad' ? <AlertTriangle size={15} /> : <Clock size={15} />}
          <span>{notice.text}</span>
        </div>
      )}
      {room && room.takeback && room.takeback.by === role && !room.result && (
        <div className="rc-notice pop-in tone-info"><Undo2 size={15} /> <span className="thinking-dots">Rakip değerlendiriyor</span></div>
      )}
    </>
  );

  if (gone || !room) {
    return (
      <div className="rc-container">
        <div className="rc-card" style={{ padding: 20, textAlign: 'center', marginTop: 20 }}>
          {gone ? <CloudOff size={30} color={C.red} /> : <Globe size={30} color={C.gold} className="fx-icon-pulse" />}
          <div style={{ fontWeight: 900, fontSize: 17, marginTop: 10 }}>{gone || `${code} odasına bağlanılıyor…`}</div>
          <button type="button" onClick={() => onLeave()} className="rc-btn rc-btn-dark" style={{ marginTop: 14, padding: '11px 18px' }}><ChevronLeft size={16} /> Lobiye Dön</button>
        </div>
      </div>
    );
  }

  const tcObj = TIME_CONTROLS.find((t) => t.id === room.tc) || TIME_CONTROLS[3];
  const TcIcon = tcObj.icon;
  const specs = specCount(room);
  const baseBottom = role === 'b' ? 'b' : 'w';
  const bottomColor = flipFlag ? (baseBottom === 'w' ? 'b' : 'w') : baseBottom;
  const topColor = bottomColor === 'w' ? 'b' : 'w';
  const flipped = bottomColor === 'b';
  const matOf = (arr) => (arr || []).reduce((s, p) => s + PIECE_VAL[p[1]], 0);
  const matW = matOf(room.captured.w), matB = matOf(room.captured.b);
  const sortCaps = (arr) => [...(arr || [])].sort((a, b) => PIECE_VAL[a[1]] - PIECE_VAL[b[1]]);
  const seatInfo = (color) => {
    const s = color === 'w' ? room.white : room.black;
    const me = s && s.id === myId;
    return { name: s ? (me ? `${s.name} (Sen)` : s.name) : 'Bekleniyor…', sub: s ? `(${s.elo})` : '', icon: User };
  };
  const isActive = (c) => room.status === 'playing' && !room.result && room.state.turn === c;
  const pairs = [];
  for (let i = 0; i < room.history.length; i += 2) pairs.push([room.history[i], room.history[i + 1]]);
  const usedTb = role !== 'spec' ? (room.takebacks && room.takebacks[role]) || 0 : 0;
  const statusPill = room.result ? { t: 'BİTTİ', c: C.muted } : room.status === 'waiting' ? { t: 'BEKLENİYOR', c: C.gold } : { t: 'CANLI', c: C.green };
  const oppAskTb = room.takeback && role !== 'spec' && room.takeback.by !== role && !room.result;
  const abOpp = role === 'w' ? room.black : room.white;
  const abandonNewElo = Math.max(MIN_ELO, profile.elo + calcEloDelta(profile.elo, abOpp ? abOpp.elo : START_ELO, 0));

  return (
    <div className="rc-container" style={{ paddingTop: 8 }}>
      <div className="rc-row rc-between" style={{ gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
        <div className="rc-row" style={{ gap: 6 }}>
          <button type="button" onClick={copyCode} className="rc-pill" style={{ background: '#121622', border: '1px solid rgba(245,197,66,.45)', color: C.gold, cursor: 'pointer', fontFamily: 'ui-monospace, Menlo, monospace', letterSpacing: '0.12em' }}>
            ODA {code} {copied ? <Check size={13} /> : <Copy size={13} />}
          </button>
          <span className="rc-pill" style={{ background: `${statusPill.c}1c`, border: `1px solid ${statusPill.c}55`, color: statusPill.c, fontSize: 10 }}>{statusPill.t}</span>
        </div>
        <div className="rc-row" style={{ gap: 6 }}>
          <span className="rc-pill rc-spec-badge"><Eye size={14} /> {specs} İzleyici</span>
          <span className="rc-pill" style={{ background: '#121622', border: `1px solid ${C.border}`, color: role === 'spec' ? '#c4b5fd' : C.text, fontSize: 11 }}>
            {role === 'spec' ? 'İzleyici' : role === 'w' ? 'Beyaz' : 'Siyah'}
          </span>
        </div>
      </div>

      {room.status === 'waiting' ? (
        <div className="rc-card" style={{ padding: 20, textAlign: 'center', marginTop: 8 }}>
          <div style={{ fontSize: 11, letterSpacing: '0.24em', fontWeight: 900, color: C.muted }}>ODA KODU</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 10 }}>
            {String(code).split('').map((d, i) => (
              <div key={i} style={{ width: 54, height: 66, borderRadius: 14, background: '#0d1018', border: '1px solid rgba(245,197,66,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 900, color: C.gold, boxShadow: '0 0 18px rgba(245,197,66,.15)' }}>{d}</div>
            ))}
          </div>
          <div className="rc-row rc-center" style={{ gap: 8, marginTop: 16, fontWeight: 800 }}>
            <Globe size={16} color={C.gold} className="fx-icon-pulse" /> <span className="thinking-dots">Rakip bekleniyor</span>
          </div>
          <div style={{ fontSize: 12, color: C.muted, marginTop: 6 }}>Kodu arkadaşına gönder; "Koda Katıl" ile girsin. • <TcIcon size={11} /> {tcObj.name} {tcObj.sub}</div>
          <div className="rc-grid g2" style={{ marginTop: 16 }}>
            <button type="button" onClick={copyCode} className="rc-btn rc-btn-gold" style={{ padding: '12px 0' }}>{copied ? <><Check size={16} /> Kopyalandı</> : <><Copy size={16} /> Kodu Kopyala</>}</button>
            <button type="button" onClick={leave} className="rc-btn rc-btn-dark" style={{ padding: '12px 0' }}><X size={16} /> {role === 'spec' ? 'Ayrıl' : 'Odayı Kapat'}</button>
          </div>
        </div>
      ) : (
        <>
          <PlayerBar {...seatInfo(topColor)} color={topColor} active={isActive(topColor)} clockMs={remaining(room, topColor)} showClock={!!room.tcMs} captured={sortCaps(room.captured[topColor])} advantage={topColor === 'w' ? matW - matB : matB - matW} setKey={piecesKey} thinking={false} />
          <Board
            board={room.state.b}
            flipped={flipped}
            selected={selected}
            targets={targets}
            lastMove={room.lastMove}
            animMove={room.animMove}
            mateAnim={mateAnim}
            checkSq={checkSq}
            setKey={piecesKey}
            boardKey={boardKey}
            onSquare={onSquare}
            moveNo={room.moveNo}
            fxList={fxList}
          />
          <PlayerBar {...seatInfo(bottomColor)} color={bottomColor} active={isActive(bottomColor)} clockMs={remaining(room, bottomColor)} showClock={!!room.tcMs} captured={sortCaps(room.captured[bottomColor])} advantage={bottomColor === 'w' ? matW - matB : matB - matW} setKey={piecesKey} thinking={false} />

          <div ref={moveListRef} className="rc-card rc-scroll-x" style={{ padding: '8px 10px', minHeight: 36, alignItems: 'center', fontSize: 12 }}>
            {pairs.length === 0 && <span style={{ color: C.dim }}>{role === 'spec' ? 'Canlı izliyorsun — hamleler burada akacak…' : 'Hamleler burada görünecek…'}</span>}
            {pairs.map((pr, i) => {
              const lastPair = i === pairs.length - 1;
              return (
                <span key={i} className="rc-row" style={{ gap: 4, flexShrink: 0, padding: '0 3px' }}>
                  <span style={{ color: C.dim }}>{i + 1}.</span>
                  <span className={lastPair && !pr[1] ? 'rc-move-last' : ''} style={{ fontWeight: 800 }}>{pr[0].san}</span>
                  {pr[1] && <span className={lastPair ? 'rc-move-last' : ''} style={{ fontWeight: 800 }}>{pr[1].san}</span>}
                </span>
              );
            })}
          </div>

          {role === 'spec' || room.result ? (
            <div className="rc-grid g3" style={{ marginTop: 10, gap: 6 }}>
              <button type="button" onClick={() => setFlipFlag((f) => !f)} className="rc-btn rc-btn-dark rc-ctrl"><RotateCcw size={17} /> <span>Çevir</span></button>
              <button type="button" onClick={onToggleSound} className="rc-btn rc-btn-dark rc-ctrl">{profile.sound ? <Volume2 size={17} /> : <VolumeX size={17} />} <span>Ses</span></button>
              <button type="button" onClick={leave} className="rc-btn rc-btn-dark rc-ctrl"><ChevronLeft size={17} /> <span>{room.result ? 'Lobiye Dön' : 'Ayrıl'}</span></button>
            </div>
          ) : (
            <div className="rc-grid g5" style={{ marginTop: 10, gap: 6 }}>
              <button type="button" onClick={resign} className="rc-btn rc-btn-dark rc-ctrl"><Flag size={17} /> <span>Pes Et</span></button>
              <button type="button" onClick={requestTakeback} disabled={!!room.takeback || TAKEBACK_LIMIT - usedTb <= 0} className="rc-btn rc-btn-dark rc-ctrl" style={{ position: 'relative' }}>
                <Undo2 size={17} /> <span>Geri Al</span>
                <span className="rc-ctrl-badge">{TAKEBACK_LIMIT - usedTb}</span>
              </button>
              <button type="button" onClick={() => setFlipFlag((f) => !f)} className="rc-btn rc-btn-dark rc-ctrl"><RotateCcw size={17} /> <span>Çevir</span></button>
              <button type="button" onClick={onToggleSound} className="rc-btn rc-btn-dark rc-ctrl">{profile.sound ? <Volume2 size={17} /> : <VolumeX size={17} />} <span>Ses</span></button>
              <button type="button" onClick={leave} className="rc-btn rc-btn-dark rc-ctrl"><X size={17} /> <span>Çık</span></button>
            </div>
          )}
          {role !== 'spec' && !room.result && room.status === 'playing' && (
            <div className="rc-row rc-center" style={{ gap: 6, marginTop: 10, fontSize: 12, color: C.muted, fontWeight: 700 }}>
              {room.state.turn === role ? <span style={{ color: C.green, fontWeight: 900 }}>Sıra sende</span> : <span>Rakibin hamlesi bekleniyor…</span>}
              <span style={{ opacity: 0.5 }}>•</span> Zafer: <span style={{ color: C.gold }}>+{ONLINE_REWARD.win} Altın</span>
            </div>
          )}
        </>
      )}

      {overlays}

      {promo && (
        <div className="rc-overlay pop-in" style={{ zIndex: 80 }} onClick={() => setPromo(null)}>
          <div className="rc-modal" style={{ maxWidth: 340 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ textAlign: 'center', fontWeight: 900, fontSize: 17, marginBottom: 12 }}>Piyon Terfisi</div>
            <div className="rc-grid g4">
              {[['q', 'Vezir'], ['r', 'Kale'], ['b', 'Fil'], ['n', 'At']].map(([t, n]) => (
                <button key={t} type="button" onClick={() => { const p = promo; setPromo(null); sendMove({ from: p.from, to: p.to, promo: t }); }} className="rc-chip rc-chip-c" style={{ padding: 6 }}>
                  <div style={{ width: 48, height: 48 }}><PieceSVG piece={promo.color + t} setKey={piecesKey} /></div>
                  <span style={{ fontSize: 11, fontWeight: 800, marginTop: 2 }}>{n}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {oppAskTb && (
        <div className="rc-overlay pop-in" style={{ zIndex: 86 }}>
          <div className="rc-modal" style={{ maxWidth: 350, textAlign: 'center', borderColor: 'rgba(245,197,66,.5)' }}>
            <div style={{ width: 56, height: 56, margin: '0 auto 10px', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(245,197,66,.14)', border: '1px solid rgba(245,197,66,.4)', color: C.gold }}><Undo2 size={28} /></div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>Geri Alma İsteği</div>
            <div style={{ fontSize: 14, color: C.text, marginTop: 8 }}>Rakip son hamleyi geri almak istiyor.</div>
            <div className="rc-grid g2" style={{ marginTop: 16 }}>
              <button type="button" onClick={() => answerTakeback(false)} className="rc-btn rc-btn-danger" style={{ padding: '12px 0' }}><X size={16} /> Reddet</button>
              <button type="button" onClick={() => answerTakeback(true)} className="rc-btn rc-btn-gold" style={{ padding: '12px 0' }}><Check size={16} /> Kabul Et</button>
            </div>
          </div>
        </div>
      )}

      {abandonAsk && (
        <div className="rc-overlay pop-in" style={{ zIndex: 86 }} onClick={() => setAbandonAsk(null)}>
          <div className="rc-modal" style={{ maxWidth: 360, textAlign: 'center', borderColor: 'rgba(248,113,113,.55)' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ width: 56, height: 56, margin: '0 auto 10px', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(220,38,38,.16)', border: '1px solid rgba(248,113,113,.45)', color: '#fca5a5' }}><AlertTriangle size={28} /></div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>{abandonAsk === 'exit' ? 'Maçtan Çık' : 'Pes Et'}</div>
            <div style={{ fontSize: 14, color: C.text, marginTop: 8, lineHeight: 1.5 }}>Maçı terk edersen hükmen mağlup sayılırsın, ELO puanın düşer ve 60 saniye maç cezası alırsın. Emin misin?</div>
            <div className="rc-stat" style={{ marginTop: 12 }}>
              <div className="rc-stat-label">ELO</div>
              <div className="rc-row rc-center" style={{ gap: 6, fontSize: 18, fontWeight: 900 }}>
                <span style={{ color: C.muted }}>{profile.elo}</span><span style={{ color: C.dim }}>→</span><span style={{ color: C.red }}>{abandonNewElo}</span>
                <span style={{ fontSize: 13, color: C.red }}>({abandonNewElo - profile.elo} ELO)</span>
              </div>
            </div>
            <div className="rc-grid g2" style={{ marginTop: 16 }}>
              <button type="button" onClick={() => setAbandonAsk(null)} className="rc-btn rc-btn-dark" style={{ padding: '12px 0' }}><ChevronLeft size={16} /> Maça Dön</button>
              <button type="button" onClick={confirmAbandon} className="rc-btn rc-btn-danger-solid" style={{ padding: '12px 0' }}><Flag size={16} /> Terk Et</button>
            </div>
          </div>
        </div>
      )}

      {resultModal && (
        <div className="rc-overlay pop-in" style={{ zIndex: 85 }}>
          <div className="rc-modal" style={{ position: 'relative', overflow: 'hidden', textAlign: 'center' }}>
            {(() => {
              if (resultModal.cancel) {
                return (
                  <>
                    <div style={{ fontSize: 22, fontWeight: 900 }}>MAÇ KAPANDI</div>
                    <div style={{ fontSize: 13, color: C.muted, margin: '6px 0 16px' }}>{resultModal.reason} — ELO ve Altın değişmedi.</div>
                    <button type="button" onClick={() => onLeave()} className="rc-btn rc-btn-gold" style={{ width: '100%', padding: '12px 0' }}><ChevronLeft size={16} /> Lobiye Dön</button>
                  </>
                );
              }
              const w = resultModal.winner;
              const myWin = !resultModal.spec && w === resultModal.role;
              const myLoss = !resultModal.spec && w !== null && w !== resultModal.role;
              const title = resultModal.spec ? (w === null ? 'BERABERE' : w === 'w' ? 'BEYAZ KAZANDI' : 'SİYAH KAZANDI') : myWin ? 'ZAFER!' : myLoss ? 'MAĞLUBİYET' : 'BERABERE';
              const rw = resultModal.rewards;
              return (
                <>
                  {!myLoss && w !== null && <div className="result-rays" />}
                  <div style={{ position: 'relative' }}>
                    <div style={{ margin: '0 auto 10px', width: 66, height: 66, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: myLoss ? 'linear-gradient(160deg,#991b1b,#450a0a)' : w === null ? 'linear-gradient(160deg,#52525b,#27272a)' : 'linear-gradient(160deg,#fcd34d,#b45309)', color: myLoss || w === null ? '#fff' : '#1a1205' }}>
                      {myLoss ? <X size={34} /> : w === null ? <Minus size={34} /> : resultModal.spec ? <Eye size={34} /> : <Trophy size={34} />}
                    </div>
                    <div style={{ fontSize: 26, fontWeight: 900, color: myLoss ? C.red : w === null ? C.text : C.gold }}>{title}</div>
                    <div style={{ fontSize: 13, color: C.muted, marginBottom: 14 }}>{resultModal.reason}{resultModal.spec ? ' • İzleyici' : ''}</div>
                    {rw && (
                      <div className="rc-grid g2" style={{ marginBottom: 14 }}>
                        <div className="rc-stat">
                          <div className="rc-stat-label">Altın</div>
                          <div className="rc-row rc-center" style={{ gap: 4, fontSize: 22, fontWeight: 900, color: C.gold }}><Coins size={18} />+{rw.gold}</div>
                          {rw.doubled && <div className="rc-2x" style={{ margin: '4px auto 0', fontSize: 9, padding: '1px 6px', width: 'fit-content' }}>2X UYGULANDI</div>}
                        </div>
                        <div className="rc-stat">
                          <div className="rc-stat-label">ELO</div>
                          <div className="rc-row rc-center" style={{ gap: 6, fontSize: 20, fontWeight: 900 }}>
                            <span style={{ color: C.muted }}>{rw.oldElo}</span><span style={{ color: C.dim }}>→</span>
                            <span style={{ color: rw.eloDelta > 0 ? C.green : rw.eloDelta < 0 ? C.red : C.text }}>{rw.newElo}</span>
                          </div>
                          <div style={{ fontSize: 13, fontWeight: 900, marginTop: 3, color: rw.eloDelta > 0 ? C.green : rw.eloDelta < 0 ? C.red : C.muted }}>({rw.eloDelta > 0 ? '+' : ''}{rw.eloDelta} ELO)</div>
                        </div>
                      </div>
                    )}
                    <div className="rc-grid g2">
                      <button type="button" onClick={() => setResultModal(null)} className="rc-btn rc-btn-dark" style={{ padding: '12px 0' }}><Eye size={16} /> Tahtayı Gör</button>
                      <button type="button" onClick={() => onLeave()} className="rc-btn rc-btn-gold" style={{ padding: '12px 0' }}><ChevronLeft size={16} /> Lobiye Dön</button>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}

/* =====================================================================
   16) GİRİŞ / KAYIT EKRANI + KÖK UYGULAMA
   ===================================================================== */
function AuthScreen({ onAuth, initialMsg }) {
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState('login');
  const [name, setName] = useState(() => lsGet(LAST_USER_KEY) || '');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState(initialMsg || '');
  const [shakeKey, setShakeKey] = useState(0);
  const storageOk = useMemo(() => storageWorks(), []);
  const reg = mode === 'register';
  const trimmed = name.trim();
  const taken = reg && trimmed.length >= USER_MIN && isNameTaken(trimmed);

  const switchMode = (m) => {
    setMode(m);
    setErr('');
    setPw('');
    setName(m === 'login' ? lsGet(LAST_USER_KEY) || '' : '');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr('');
    const res = reg ? await cloudRegister(name, pw) : await cloudLogin(name, pw);
    setBusy(false);
    if (!res.ok) {
      setErr(res.error);
      setShakeKey((k) => k + 1);
      Sound.illegal();
      return;
    }
    Sound.unlock();
    Sound.start();
    onAuth(res.name);
  };

  let hint = null;
  if (reg && trimmed.length > 0) {
    if (trimmed.length < USER_MIN) hint = { c: C.muted, t: `En az ${USER_MIN} karakter (${trimmed.length}/${USER_MIN})` };
    else if (taken) hint = { c: C.red, t: 'Bu kullanıcı adı zaten alınmış' };
    else if (!cloudOn()) hint = { c: C.green, t: 'Kullanılabilir' };
  }

  return (
    <div className="rc-app" style={{ backgroundColor: '#090b10', color: '#f8fafc', minHeight: '100vh' }}>
      <style>{CSS}</style>
      <SvgDefs />
      <div className="rc-container" style={{ paddingTop: 34, paddingBottom: 40 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 4, height: 104 }}>
            <div style={{ width: 70, height: 70 }}><PieceSVG piece="wn" setKey="imperial" /></div>
            <div style={{ width: 104, height: 104 }}><PieceSVG piece="wk" setKey="hellfire" /></div>
            <div style={{ width: 70, height: 70 }}><PieceSVG piece="bq" setKey="plasma" /></div>
          </div>
          <div className="logo-shimmer" style={{ fontWeight: 900, fontSize: 30, letterSpacing: '0.1em', marginTop: 14 }}>ROYAL CHESS</div>
          <div style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>Efsanevi Taşlar & Kasa</div>
        </div>

        <form className="rc-card" style={{ padding: 16, marginTop: 22 }} onSubmit={submit} noValidate>
          <div className="rc-seg" style={{ gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }}>
            <button type="button" className={`rc-seg-btn ${!reg ? 'on' : ''}`} onClick={() => switchMode('login')}><LogIn size={14} /> Giriş Yap</button>
            <button type="button" className={`rc-seg-btn ${reg ? 'on' : ''}`} onClick={() => switchMode('register')}><UserPlus size={14} /> Kayıt Ol</button>
          </div>

          <label className="rc-mini-label" htmlFor="rc-user" style={{ marginTop: 16 }}>Kullanıcı adı</label>
          <div style={{ position: 'relative' }}>
            <User size={16} color={C.dim} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              id="rc-user"
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={USER_MAX}
              value={name}
              onChange={(e) => { setName(e.target.value); setErr(''); }}
              placeholder={reg ? `En az ${USER_MIN} karakter` : 'Kullanıcı adın'}
              className="rc-input"
              style={{ paddingLeft: 36, fontSize: 16 }}
            />
          </div>
          {hint && <div style={{ fontSize: 12, fontWeight: 800, color: hint.c, margin: '5px 2px 0' }}>{hint.t}</div>}

          <label className="rc-mini-label" htmlFor="rc-pass" style={{ marginTop: 14 }}>Şifre</label>
          <div style={{ position: 'relative' }}>
            <Lock size={16} color={C.dim} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              id="rc-pass"
              name="password"
              type={show ? 'text' : 'password'}
              autoComplete={reg ? 'new-password' : 'current-password'}
              value={pw}
              onChange={(e) => { setPw(e.target.value); setErr(''); }}
              placeholder={reg ? `En az ${PASS_MIN} karakter` : 'Şifren'}
              className="rc-input"
              style={{ paddingLeft: 36, paddingRight: 46, fontSize: 16 }}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? 'Şifreyi gizle' : 'Şifreyi göster'}
              style={{ position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)', width: 40, height: 40, border: 0, background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.muted }}
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {reg && pw.length > 0 && pw.length < PASS_MIN && <div style={{ fontSize: 12, fontWeight: 800, color: C.muted, margin: '5px 2px 0' }}>En az {PASS_MIN} karakter ({pw.length}/{PASS_MIN})</div>}

          {err && (
            <div key={shakeKey} role="alert" className="rc-shake-x" style={{ marginTop: 14, padding: '10px 12px', borderRadius: 10, background: 'rgba(220,38,38,.12)', border: '1px solid rgba(248,113,113,.45)', color: '#fca5a5', fontSize: 13, fontWeight: 800, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{err}</span>
            </div>
          )}

          <button type="submit" className="rc-btn rc-btn-gold" style={{ width: '100%', padding: '15px 0', fontSize: 16, marginTop: 16, letterSpacing: '0.06em' }}>
            {busy ? 'Bağlanıyor…' : reg ? <><UserPlus size={18} /> HESAP OLUŞTUR</> : <><LogIn size={18} /> GİRİŞ YAP</>}
          </button>

          <div style={{ fontSize: 12, color: C.muted, textAlign: 'center', marginTop: 14, lineHeight: 1.5 }}>
            {reg ? (
              <>Yeni hesaplar <b style={{ color: C.gold }}>{START_ELO} ELO</b> ve <b style={{ color: C.gold }}>{DEFAULT_PROFILE.gold} Altın</b> ile başlar.</>
            ) : (
              <>Hesabın yok mu? <button type="button" onClick={() => switchMode('register')} style={{ background: 'transparent', border: 0, padding: 0, color: C.gold, fontWeight: 900, cursor: 'pointer', fontSize: 12 }}>Kayıt Ol</button></>
            )}
          </div>
        </form>

        <div style={{ fontSize: 11, color: C.dim, textAlign: 'center', marginTop: 14, lineHeight: 1.5 }}>
          {cloudOn() ? 'Hesabın Firebase bulutunda ve bu cihazda saklanır; her cihazdan aynı ilerlemeyle girersin.' : 'Bulut bağlantısı yok: hesaplar bu cihazın tarayıcısında saklanır.'} Her hesabın Altın, ELO, envanter ve geçmişi ayrıdır.
          {!storageOk && <div style={{ color: '#fbbf24', fontWeight: 800, marginTop: 6 }}>Tarayıcı depolaması kapalı: hesapların yalnızca bu oturum boyunca kalır.</div>}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authMsg, setAuthMsg] = useState('');
  if (!user) return <AuthScreen key={authMsg} initialMsg={authMsg} onAuth={(n) => { setAuthMsg(''); setUser(n); }} />;
  return <Game key={lc(user)} username={user} onLogout={(msg) => { setAuthMsg(typeof msg === 'string' ? msg : ''); setUser(null); }} />;
}
