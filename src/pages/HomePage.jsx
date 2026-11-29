import { BookOpen, DoorOpen, Flame, Moon, RotateCcw, Shield, Trash2, Upload, User, Users, X, Zap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { UtilityBar } from '../components/CommonUI';
import { compressAvatarFile } from '../lib/imageUtils';
import { useGameStore } from '../store/useGameStore';

const PROFILE_KEY = 'salem_profile_v1';

function loadSavedProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return { name: typeof p.name === 'string' ? p.name : '', avatar: typeof p.avatar === 'string' ? p.avatar : '' };
    }
  } catch {}
  return { name: '', avatar: '' };
}

export function HomePage() {
  const { createRoom, joinRoom, savedSession, rejoinSavedSession, dismissSavedSession, setRulesOpen, error, clearError, connected } = useGameStore();
  const initial = loadSavedProfile();
  const [playerName, setPlayerName] = useState(initial.name);
  const [avatar, setAvatar] = useState(initial.avatar);
  const [roomCode, setRoomCode] = useState('');
  const [uploadError, setUploadError] = useState(null);
  const [nameError, setNameError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef(null);
  const nameInputRef = useRef(null);
  const hasPhoto = avatar.startsWith('data:image/');

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('room')?.trim().toUpperCase();
    if (code && /^[A-Z0-9]{4,8}$/.test(code)) setRoomCode(code);
  }, []);

  const persistProfile = (name, av) => {
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify({ name, avatar: av })); } catch {}
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await compressAvatarFile(file);
      setAvatar(dataUrl);
      persistProfile(playerName, dataUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'อัปโหลดรูปไม่สำเร็จ');
    }
  };

  const handleCreateRoom = async () => {
    if (submitting || !connected) return;
    const cleanName = playerName.trim();
    if (!cleanName) { setNameError('กรุณาใส่ชื่อของคุณก่อนสร้างห้อง'); nameInputRef.current?.focus(); return; }
    setNameError(null); setUploadError(null); clearError(); persistProfile(cleanName, avatar);
    setSubmitting(true);
    try { await createRoom(cleanName, hasPhoto ? avatar : undefined); } finally { setSubmitting(false); }
  };

  const handleQuickSolo = async () => {
    if (submitting || !connected) return;
    const cleanName = playerName.trim() || 'ชาวเมือง 1';
    setPlayerName(cleanName); setNameError(null); setUploadError(null); clearError(); persistProfile(cleanName, avatar);
    setSubmitting(true);
    try {
      const ok = await createRoom(cleanName, hasPhoto ? avatar : undefined);
      if (ok) {
        const s = useGameStore.getState();
        await s.addBot(); await s.addBot(); await s.addBot(); await s.addBot();
      }
    } finally { setSubmitting(false); }
  };

  const handleJoinSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !connected) return;
    const cleanName = playerName.trim();
    if (!cleanName) { setNameError('กรุณาใส่ชื่อของคุณก่อนเข้าห้อง'); nameInputRef.current?.focus(); return; }
    if (!roomCode.trim()) return;
    setNameError(null); setUploadError(null); clearError(); persistProfile(cleanName, avatar);
    setSubmitting(true);
    try { await joinRoom(roomCode.trim().toUpperCase(), cleanName, hasPhoto ? avatar : undefined); } finally { setSubmitting(false); }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-[1060px] flex-col justify-center gap-5 px-6 py-6">
      {(error || uploadError) && (
        <div role="alert" aria-live="polite" className="fixed left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-red-500/40 bg-[var(--bg-card)] px-4 py-2.5 text-sm font-semibold text-red-700 shadow-lg dark:text-red-300">
          <span>{error || uploadError}</span>
          <button type="button" onClick={() => { clearError(); setUploadError(null); }} className="rounded-md p-0.5 hover:bg-red-500/10"><X className="h-4 w-4" /></button>
        </div>
      )}

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-witch)] font-display text-xs font-bold text-white">S92</div>
          <span translate="no" className="font-display text-lg font-bold tracking-tight">Salem 1692 Online</span>
        </div>
        <UtilityBar rulesLabel="คู่มือบทบาทและกติกา" />
      </header>

      <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
        <section className="flex flex-col justify-between gap-5">
          <div>
            <h1 className="font-display text-4xl font-bold leading-[1.18] tracking-tight sm:text-5xl">
              สืบหาตัวตน
              <br />
              <span className="text-[var(--accent-witch)]">ล่าแม่มดแห่งซาเล็ม</span>
            </h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--ink-secondary)]">
              เกมจับโกหกและสืบสวนการ์ดไต่สวน ชาวเมืองต้องร่วมมือกันกล่าวหาเพื่อเปิดเผยการ์ดแม่มดให้ครบ ส่วนแม่มดต้องปกปิดตัวตนและกำจัดชาวเมืองยามค่ำคืน
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-3 py-1 text-xs font-semibold">
                <Shield className="h-3.5 w-3.5 text-[var(--accent-town)]" /> ชาวเมือง & นายอำเภอ
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-3 py-1 text-xs font-semibold">
                <Flame className="h-3.5 w-3.5 text-[var(--accent-witch)]" /> แม่มด (Witch)
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-3 py-1 text-xs font-semibold">
                <Moon className="h-3.5 w-3.5 text-[var(--accent-parchment)]" /> ช่วงกลางวัน / กลางคืน
              </span>
              <button type="button" onClick={() => setRulesOpen(true)} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-witch)]/45 bg-[var(--accent-witch)]/10 px-3 py-1 text-xs font-bold text-[var(--accent-witch)] hover:bg-[var(--accent-witch)]/20">
                <BookOpen className="h-3.5 w-3.5" /> คู่มือกติกา
              </button>
            </div>
          </div>

          <div className="tabletop-card animate-card-pop space-y-5 rounded-2xl p-6">
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => fileInputRef.current?.click()} aria-label="เลือกรูปโปรไฟล์" className="group relative flex h-18 w-18 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--border-card)] bg-[var(--bg-table)] text-[var(--accent-witch)] hover:border-[var(--accent-witch)]">
                {hasPhoto ? <img src={avatar} width={72} height={72} alt="โปรไฟล์" className="h-full w-full object-cover" /> : <User className="h-7 w-7" strokeWidth={1.75} />}
                <span className="absolute inset-x-0 bottom-0 bg-black/55 py-0.5 text-center text-[10px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">เปลี่ยนรูป</span>
              </button>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-[var(--ink-primary)]">รูปโปรไฟล์ของคุณ</div>
                <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">เลือกรูปจากมือถือหรือคอมพิวเตอร์ (ไม่ใส่ก็ได้)</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--border-card)]/60">
                    <Upload className="h-3.5 w-3.5" /> {hasPhoto ? 'เปลี่ยนรูป' : 'เลือกรูปภาพ'}
                  </button>
                  {hasPhoto && (
                    <button type="button" onClick={() => { setAvatar(''); persistProfile(playerName, ''); }} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400">
                      <Trash2 className="h-3.5 w-3.5" /> ลบรูป
                    </button>
                  )}
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => void handleFileChange(e)} />
              </div>
            </div>

            <div>
              <label htmlFor="playerName" className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]">ชื่อของคุณในวงเกม</label>
              <input ref={nameInputRef} id="playerName" type="text" maxLength={20} autoComplete="off" placeholder="เช่น ต้น, มายด์, บีม…" value={playerName} onChange={(e) => { setPlayerName(e.target.value); if (nameError) setNameError(null); }} className={`w-full rounded-xl border bg-[var(--bg-table)] px-3.5 py-2.5 text-sm font-medium focus:border-[var(--accent-witch)] ${nameError ? 'border-red-500' : 'border-[var(--border-card)]'}`} />
              {nameError && <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">{nameError}</p>}
            </div>
          </div>
        </section>

        <aside className="tabletop-card animate-card-pop flex h-full flex-col justify-center gap-6 rounded-2xl p-6">
          {savedSession?.roomCode && (
            <div className="space-y-3 rounded-xl border border-[var(--accent-witch)]/45 bg-[var(--accent-witch)]/10 p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-[var(--accent-witch)]">กลับเข้าเกมที่เล่นค้างไว้</h2>
                <button type="button" onClick={dismissSavedSession} className="rounded-md p-1 text-[var(--ink-secondary)] hover:bg-black/10"><X className="h-4 w-4" /></button>
              </div>
              <p className="text-sm text-[var(--ink-secondary)]">ห้องเดิม: <strong className="font-mono-code text-[var(--ink-primary)]">{savedSession.roomCode}</strong></p>
              <button type="button" disabled={!connected} onClick={() => void rejoinSavedSession()} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-witch)] px-4 text-sm font-bold text-white disabled:opacity-50">
                <RotateCcw className="h-4 w-4" /> กลับเข้าห้องเดิม
              </button>
            </div>
          )}

          <div className="space-y-3.5">
            <div>
              <h2 className="font-display text-xl font-bold">เปิดห้องเล่นใหม่</h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">สร้างห้องส่วนตัวสำหรับ 4–10 คน เชิญเพื่อนด้วยลิงก์หรือเติมบอท AI เข้าเมืองซาเล็มได้ทันที</p>
            </div>
            <button type="button" disabled={!connected || submitting} onClick={() => void handleCreateRoom()} className="flex h-14 w-full items-center justify-center gap-2.5 rounded-xl bg-[var(--accent-witch)] px-5 text-base font-bold text-white hover:opacity-95 disabled:opacity-50">
              <Users className="h-5 w-5" /> <span>{submitting ? 'กำลังสร้างห้อง…' : 'สร้างห้องเล่นกับเพื่อน'}</span>
            </button>
            <button type="button" disabled={!connected || submitting} onClick={() => void handleQuickSolo()} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent-parchment)]/45 bg-[var(--accent-parchment)]/12 px-5 text-sm font-bold text-[var(--accent-parchment)] hover:bg-[var(--accent-parchment)]/20 disabled:opacity-50">
              <Zap className="h-4 w-4" /> <span>เล่นด่วนคนเดียวกับบอท AI (5 คน)</span>
            </button>
          </div>

          <hr className="border-[var(--border-card)]" />

          <form onSubmit={handleJoinSubmit} className="space-y-3.5">
            <div>
              <h2 className="font-display text-xl font-bold">เข้าร่วมห้องที่มีอยู่</h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">กรอกรหัสห้อง 6 ตัวอักษรจากหัวหน้าห้องเพื่อเข้าสู่โต๊ะ</p>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2.5">
              <input id="roomCode" type="text" maxLength={8} required autoComplete="off" placeholder="ABCDEF" value={roomCode} onChange={(e) => setRoomCode(e.target.value.toUpperCase())} className="font-mono-code h-12 w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-4 text-center text-base font-bold uppercase tracking-widest focus:border-[var(--accent-witch)]" />
              <button type="submit" disabled={!connected || submitting || !roomCode.trim()} className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent-town)] px-5 text-base font-bold text-white hover:opacity-95 disabled:opacity-50">
                <DoorOpen className="h-4 w-4" /> เข้าร่วม
              </button>
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
}
