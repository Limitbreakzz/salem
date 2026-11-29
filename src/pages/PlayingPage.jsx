import { Flame, Layers, Lock, MessageCircle, Moon, Send, Shield, ShieldCheck, Skull, Sun } from 'lucide-react';
import { useState } from 'react';
import { GameTopBar, PlayerAvatar, TimerBar } from '../components/CommonUI';
import { sound } from '../lib/sound';
import { useGameStore } from '../store/useGameStore';

const TRYAL_LABEL = {
  WITCH: { text: 'แม่มด!', cls: 'border-[var(--accent-witch)] bg-[var(--accent-witch)] text-white' },
  CONSTABLE: { text: 'นายอำเภอ', cls: 'border-[var(--accent-town)] bg-[var(--accent-town)] text-white' },
  NOT_A_WITCH: { text: 'บริสุทธิ์', cls: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
};

const CARD_COLOR = {
  RED: 'border-red-500/45 bg-red-500/8 hover:border-red-500',
  GREEN: 'border-emerald-500/45 bg-emerald-500/8 hover:border-emerald-500',
  BLUE: 'border-blue-500/45 bg-blue-500/8 hover:border-blue-500',
};

export function PlayingPage() {
  const { gameState, drawCards, playCard, nightAction, sendChat, error } = useGameStore();
  const [selectedCardId, setSelectedCardId] = useState(null);
  const [chatDraft, setChatDraft] = useState('');

  if (!gameState) return null;
  const { me, players, phase, dayNumber, currentTurnPlayerId, turnsUntilNight, night, logs, messages, timer } = gameState;
  const isNight = phase === 'NIGHT';
  const isMyTurn = phase === 'DAY' && me.isAlive && currentTurnPlayerId === me.id;
  const activePlayer = players.find((p) => p.id === currentTurnPlayerId);
  const selectedCard = me.hand.find((c) => c.id === selectedCardId) ?? null;

  const handleSelectTarget = async (targetId) => {
    if (isNight) {
      sound.night();
      await nightAction(targetId);
      return;
    }
    if (!isMyTurn || !selectedCard) return;
    const ok = await playCard(selectedCard.id, targetId);
    if (ok) {
      if (selectedCard.color === 'RED') sound.accuse();
      setSelectedCardId(null);
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    if (await sendChat(chatDraft.trim())) setChatDraft('');
  };

  return (
    <div className="mx-auto flex max-w-[1260px] flex-col gap-4 px-4 py-4 sm:px-5">
      <GameTopBar roomCode={gameState.roomCode} phaseLabel={isNight ? `คืนที่ ${dayNumber}` : `วันที่ ${dayNumber} (อีก ${turnsUntilNight} ตาจะมืด)`} />
      <TimerBar timer={timer} label={isNight ? '🌙 ช่วงกลางคืน — แม่มดเลือกเหยื่อ & นายอำเภอเลือกคุ้มครอง' : isMyTurn ? '☀️ ถึงตาคุณแล้ว! จั่วการ์ด 2 ใบ หรือเลือกการ์ดในมือแล้วแตะที่เป้าหมาย' : `☀️ ตาของ ${activePlayer?.name ?? '…'}`} />

      {error && <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-700 dark:text-red-300">{error}</div>}

      {/* แถบบทบาทส่วนตัว */}
      <div className={`tabletop-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 ${me.isWitch ? 'border-[var(--accent-witch)]/50 bg-[var(--accent-witch)]/8' : 'border-[var(--accent-town)]/40 bg-[var(--accent-town)]/6'}`}>
        <div className="flex items-center gap-2.5 text-sm">
          {me.isWitch ? <Flame className="h-5 w-5 text-[var(--accent-witch)]" /> : <Shield className="h-5 w-5 text-[var(--accent-town)]" />}
          <div>
            <span className="font-display font-bold">
              {me.isWitch ? 'คุณคือฝ่ายแม่มด (Witch)' : me.isConstable ? 'คุณคือนายอำเภอ (Constable)' : 'คุณคือชาวเมือง (Townsfolk)'}
            </span>
            <span className="ml-2 text-xs text-[var(--ink-secondary)]">
              {me.isWitch ? 'ปกปิดตัวตนช่วงกลางวัน และกำจัดชาวเมืองยามค่ำคืน' : me.isConstable ? 'ช่วงกลางคืนเลือกคุ้มครองเพื่อน 1 คนไม่ให้ถูกสังหารได้' : 'ร่วมมือกันกล่าวหาเพื่อเปิดการ์ดแม่มดให้ครบ!'}
            </span>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-card)] px-3 py-1 text-xs font-bold">
          {isNight ? <Moon className="h-3.5 w-3.5 text-[var(--accent-parchment)]" /> : <Sun className="h-3.5 w-3.5 text-[var(--accent-parchment)]" />}
          {isNight ? 'กลางคืน' : `กลางวัน #${dayNumber}`}
        </span>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-4">
          {/* แผงชาวเมืองและการ์ดไต่สวน (Tryal Cards) */}
          <section className="tabletop-card rounded-2xl p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-[var(--ink-secondary)]">
                {isNight && (me.isWitch || me.isConstable) && me.isAlive
                  ? me.isWitch
                    ? '🔥 แตะที่ผู้เล่นที่ต้องการสังหารในคืนนี้'
                    : '🛡️ แตะที่ผู้เล่นที่ต้องการคุ้มครองในคืนนี้ (ห้ามเลือกตัวเอง)'
                  : selectedCard
                    ? `🎯 เลือกเป้าหมายเพื่อใช้การ์ด "${selectedCard.title}"`
                    : 'ชาวเมืองและการ์ดไต่สวน (ข้อกล่าวหาครบ 7 = เปิดการ์ด 1 ใบ)'}
              </h2>
              {selectedCard && (
                <button type="button" onClick={() => setSelectedCardId(null)} className="text-xs font-bold text-red-600 hover:underline">ยกเลิกการเลือกการ์ด</button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {players.map((p) => {
                const isMe = p.id === me.id;
                const isTurn = !isNight && p.id === currentTurnPlayerId;
                const canTarget =
                  p.isAlive &&
                  ((isMyTurn && Boolean(selectedCard) && (selectedCard.color !== 'RED' || !isMe)) ||
                    (isNight && me.isAlive && ((me.isWitch && !night?.witchVoted) || (me.isConstable && !night?.constableProtected && !isMe))));

                return (
                  <div
                    key={p.id}
                    onClick={() => canTarget && void handleSelectTarget(p.id)}
                    className={`rounded-xl border p-3.5 transition-all ${
                      canTarget ? 'cursor-pointer ring-2 ring-[var(--accent-witch)]/40 hover:border-[var(--accent-witch)]' : ''
                    } ${isTurn ? 'border-[var(--accent-town)] bg-[var(--accent-town)]/8' : 'border-[var(--border-card)] bg-[var(--bg-table)]'} ${!p.isAlive ? 'opacity-55' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <PlayerAvatar name={p.name} avatar={p.avatar} isBot={p.isBot} isAlive={p.isAlive} size="sm" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className={`truncate text-sm font-bold ${!p.isAlive ? 'line-through' : ''}`}>{p.name}</span>
                            {isMe && <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-bold">คุณ</span>}
                            {p.knownWitch && <span className="rounded bg-[var(--accent-witch)]/15 px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent-witch)]">พวกแม่มด</span>}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--ink-secondary)]">
                            {!p.isAlive ? (
                              <span className="inline-flex items-center gap-1 font-bold text-red-600"><Skull className="h-3 w-3" />เสียชีวิตแล้ว</span>
                            ) : (
                              <>
                                <span>ข้อกล่าวหา: <strong className={p.accusations >= 5 ? 'text-red-600' : ''}>{p.accusations}/7</strong></span>
                                {p.hasAsylum && <span className="inline-flex items-center gap-0.5 rounded bg-blue-500/15 px-1.5 text-[10px] font-bold text-blue-600 dark:text-blue-300"><ShieldCheck className="h-3 w-3" />คุ้มครอง</span>}
                                {p.inStocks && <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/15 px-1.5 text-[10px] font-bold text-amber-700"><Lock className="h-3 w-3" />ขื่อคา</span>}
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-[var(--ink-secondary)]">มือ {p.handCount}</span>
                    </div>

                    {/* แถบข้อกล่าวหา 0..7 */}
                    {p.isAlive && (
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                        <div style={{ width: `${Math.min(100, (p.accusations / 7) * 100)}%` }} className="h-full rounded-full bg-[var(--accent-witch)] transition-all" />
                      </div>
                    )}

                    {/* การ์ดไต่สวน Tryal Cards */}
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {p.tryalCards.map((tc) => {
                        const meta = tc.type ? TRYAL_LABEL[tc.type] : null;
                        return (
                          <span
                            key={tc.id}
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                              tc.revealed && meta
                                ? meta.cls
                                : meta && isMe
                                  ? 'border-dashed border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--ink-secondary)]'
                                  : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                            }`}
                          >
                            {tc.revealed && meta ? `เปิดแล้ว: ${meta.text}` : meta && isMe ? `ลับ: ${meta.text}` : 'คว่ำหน้า'}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* การ์ดในมือช่วงกลางวัน หรือ สถานะกลางคืน */}
          <section className="tabletop-card rounded-2xl p-4 sm:p-5">
            {isNight ? (
              <div className="py-4 text-center text-sm text-[var(--ink-secondary)]">
                <Moon className="mx-auto mb-2 h-8 w-8 text-[var(--accent-parchment)]" />
                {!me.isAlive
                  ? 'คุณเสียชีวิตแล้ว กำลังเฝ้าดูค่ำคืนของเมืองซาเล็ม…'
                  : me.isWitch
                    ? night?.witchVoted
                      ? 'เลือกเป้าหมายสังหารเรียบร้อยแล้ว กำลังรอรุ่งเช้า…'
                      : 'กรุณาแตะเลือกชาวเมืองด้านบนเพื่อสังหารในคืนนี้!'
                    : me.isConstable
                      ? night?.constableProtected
                        ? 'เลือกคุ้มครองเพื่อนเรียบร้อยแล้ว กำลังรอรุ่งเช้า…'
                        : 'กรุณาแตะเลือกเพื่อนด้านบนเพื่อคุ้มครองในคืนนี้!'
                      : 'ชาวเมืองหลับตาพักผ่อน กำลังรอรุ่งเช้า…'}
              </div>
            ) : (
              <>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-bold">การ์ดในมือของคุณ ({me.hand.length} ใบ)</h2>
                  {isMyTurn && (
                    <button type="button" onClick={() => void drawCards()} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-town)] px-4 text-xs font-bold text-white hover:opacity-95">
                      <Layers className="h-3.5 w-3.5" /> จั่วการ์ด 2 ใบ (จบตา)
                    </button>
                  )}
                </div>

                {me.hand.length === 0 ? (
                  <p className="rounded-xl bg-[var(--bg-table)] py-6 text-center text-xs text-[var(--ink-secondary)]">ไม่มีการ์ดในมือ กด “จั่วการ์ด 2 ใบ” ด้านบนได้เลย</p>
                ) : (
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {me.hand.map((c) => {
                      const active = selectedCardId === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          disabled={!isMyTurn}
                          onClick={() => setSelectedCardId(active ? null : c.id)}
                          className={`rounded-xl border-2 p-3 text-left transition-all disabled:opacity-55 ${CARD_COLOR[c.color]} ${active ? 'ring-2 ring-[var(--accent-witch)]' : ''}`}
                        >
                          <div className="text-xs font-bold">{c.title}</div>
                          <p className="mt-1 text-[11px] leading-snug text-[var(--ink-secondary)]">{c.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>
        </div>

        {/* ขวา: บันทึกเหตุการณ์ + แชตจับโกหก */}
        <div className="flex flex-col gap-4">
          <section className="tabletop-card rounded-2xl p-4">
            <h3 className="mb-2.5 font-display text-sm font-bold text-[var(--ink-secondary)]">บันทึกเหตุการณ์เมืองซาเล็ม</h3>
            <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1 text-xs">
              {logs.map((l) => (
                <div key={l.id} className="rounded-lg bg-[var(--bg-table)] px-3 py-2">{l.text}</div>
              ))}
            </div>
          </section>

          <section className="tabletop-card flex flex-col rounded-2xl p-4">
            <h3 className="mb-2.5 flex items-center gap-1.5 font-display text-sm font-bold text-[var(--ink-secondary)]">
              <MessageCircle className="h-4 w-4" /> แชตสืบสวนและจับโกหก
            </h3>
            <div className="mb-2.5 max-h-48 space-y-2 overflow-y-auto pr-1">
              {messages.length === 0 ? (
                <p className="py-4 text-center text-xs text-[var(--ink-secondary)]">พูดคุยสืบหาตัวแม่มดได้ที่นี่</p>
              ) : messages.map((m) => (
                <div key={m.id} className="rounded-xl bg-[var(--bg-table)] px-3 py-2 text-xs">
                  <span className="font-bold text-[var(--accent-witch)]">{m.playerName}: </span>{m.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleSendChat} className="flex gap-1.5">
              <input type="text" maxLength={240} placeholder="พิมพ์ข้อความ…" value={chatDraft} onChange={(e) => setChatDraft(e.target.value)} className="h-9 min-w-0 flex-1 rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3 text-xs" />
              <button type="submit" disabled={!chatDraft.trim()} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-witch)] text-white disabled:opacity-40"><Send className="h-3.5 w-3.5" /></button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
