import { Check, Copy, Flame, Layers, Link2, Minus, Play, Plus, Settings2, Users } from 'lucide-react';
import { useState } from 'react';
import { PlayerList, QrCodeBox, UtilityBar } from '../components/CommonUI';
import { useGameStore } from '../store/useGameStore';

export function LobbyPage() {
  const { gameState, setReady, startGame, updateConfig, addBot, kickPlayer, error } = useGameStore();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!gameState) return null;
  const { roomCode, players, me, config } = gameState;
  const myPlayer = players.find((p) => p.id === me.id);
  const bots = players.filter((p) => p.isBot);
  const unreadyGuestsCount = players.filter((p) => !p.isHost && !p.isReady).length;
  const canStart = me.isHost && players.length >= config.minPlayers && unreadyGuestsCount === 0;

  return (
    <div className="mx-auto flex max-w-[1120px] flex-col gap-5 px-4 py-5 sm:px-5 sm:py-6">
      <div className="tabletop-card animate-card-pop flex flex-col gap-4 rounded-2xl p-4 sm:p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="shrink-0"><QrCodeBox roomCode={roomCode} size={88} /></div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-[var(--ink-secondary)]">สแกน QR หรือกรอกรหัสห้อง</div>
            <button type="button" onClick={() => { navigator.clipboard.writeText(roomCode).catch(() => {}); setCopiedCode(true); setTimeout(() => setCopiedCode(false), 1800); }} className="group mt-0.5 inline-flex items-center gap-2 text-left">
              <span translate="no" className="font-mono-code text-2xl font-bold tracking-[0.2em] text-[var(--accent-witch)] sm:text-3xl">{roomCode}</span>
              {copiedCode ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 text-[var(--ink-secondary)] opacity-60 group-hover:opacity-100" />}
            </button>
            <div className="mt-2">
              <button type="button" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/?room=${encodeURIComponent(roomCode)}`).catch(() => {}); setCopiedLink(true); setTimeout(() => setCopiedLink(false), 1800); }} className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-subtle)]">
                {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Link2 className="h-3.5 w-3.5" />}
                {copiedLink ? 'คัดลอกลิงก์แล้ว' : 'คัดลอกลิงก์ชวนเพื่อน'}
              </button>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-start gap-2 md:justify-end">
          <UtilityBar showLeave />
        </div>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-700 dark:text-red-300">{error}</div>}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section className="tabletop-card rounded-2xl p-5">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Users className="h-5 w-5 text-[var(--accent-witch)]" />
              <span>ชาวเมืองในโต๊ะ</span>
              <span className="font-mono-code text-sm font-semibold text-[var(--ink-secondary)]">({players.length}/{config.maxPlayers})</span>
            </h2>
            {players.length < config.minPlayers && <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">รออีก {config.minPlayers - players.length} คน</span>}
          </div>

          {me.isHost && (
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <button type="button" disabled={players.length >= config.maxPlayers} onClick={() => void addBot()} className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3.5 text-xs font-bold hover:bg-[var(--bg-subtle)] disabled:opacity-45">
                <Plus className="h-3.5 w-3.5" /> เพิ่มบอท AI
              </button>
              <button type="button" disabled={bots.length === 0} onClick={() => { const last = bots[bots.length - 1]; if (last) void kickPlayer(last.id); }} className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40">
                <Minus className="h-3.5 w-3.5" /> ลบบอท
              </button>
            </div>
          )}

          <PlayerList players={players} myId={me.id} showReady canKick={me.isHost} onKick={(id) => void kickPlayer(id)} />

          <div className="mt-4 border-t border-[var(--border-card)] pt-4">
            {!me.isHost ? (
              <button type="button" onClick={() => void setReady(!myPlayer?.isReady)} className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold ${myPlayer?.isReady ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-[var(--accent-witch)] text-white'}`}>
                {myPlayer?.isReady ? 'พร้อมเล่นแล้ว ✓' : 'กดพร้อมเล่น'}
              </button>
            ) : (
              <button type="button" disabled={!canStart} onClick={() => void startGame()} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-witch)] px-5 text-sm font-bold text-white hover:opacity-95 disabled:opacity-45">
                <Play className="h-4 w-4" />
                {players.length < config.minPlayers ? `เริ่มเกมเลย (รอผู้เล่นครบ ${config.minPlayers} คน)` : unreadyGuestsCount > 0 ? `รอเพื่อนกดพร้อมอีก ${unreadyGuestsCount} คน` : 'เริ่มเกมเลย'}
              </button>
            )}
          </div>
        </section>

        <section className="tabletop-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between border-b border-[var(--border-card)] pb-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Settings2 className="h-5 w-5 text-[var(--accent-witch)]" /> ตั้งค่าเมืองซาเล็ม
            </h2>
            {!me.isHost && <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">หัวหน้าห้องปรับได้</span>}
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <Flame className="h-4.5 w-4.5 text-[var(--accent-witch)]" />
                <div>
                  <div className="text-xs font-bold">จำนวนแม่มด (Witch)</div>
                  <div className="text-[11px] text-[var(--ink-secondary)]">แนะนำ 1 คน (4–6 คน) / 2 คน (7+ คน)</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" disabled={!me.isHost || config.witchCount <= 1} onClick={() => void updateConfig({ witchCount: config.witchCount - 1 })} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] disabled:opacity-40"><Minus className="h-3.5 w-3.5" /></button>
                <span className="font-mono-code w-6 text-center text-sm font-bold">{config.witchCount}</span>
                <button type="button" disabled={!me.isHost || config.witchCount >= 3} onClick={() => void updateConfig({ witchCount: config.witchCount + 1 })} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] disabled:opacity-40"><Plus className="h-3.5 w-3.5" /></button>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <Layers className="h-4.5 w-4.5 text-[var(--accent-parchment)]" />
                <div>
                  <div className="text-xs font-bold">การ์ดไต่สวนต่อคน (Tryal)</div>
                  <div className="text-[11px] text-[var(--ink-secondary)]">3 ใบ (เกมไว) · 5 ใบ (ต้นฉบับ)</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" disabled={!me.isHost || config.tryalCardsPerPlayer <= 3} onClick={() => void updateConfig({ tryalCardsPerPlayer: config.tryalCardsPerPlayer - 1 })} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] disabled:opacity-40"><Minus className="h-3.5 w-3.5" /></button>
                <span className="font-mono-code w-6 text-center text-sm font-bold">{config.tryalCardsPerPlayer}</span>
                <button type="button" disabled={!me.isHost || config.tryalCardsPerPlayer >= 5} onClick={() => void updateConfig({ tryalCardsPerPlayer: config.tryalCardsPerPlayer + 1 })} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] disabled:opacity-40"><Plus className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
