import { useState } from 'react';
import { BookOpen, X } from 'lucide-react';

interface RulesModalProps {
  initialLang?: 'bn' | 'en';
  onChangeLang?: (lang: 'bn' | 'en') => void;
  onClose: () => void;
}

export function RulesModal({ initialLang = 'bn', onChangeLang, onClose }: RulesModalProps) {
  const [lang, setLang] = useState<'bn' | 'en'>(initialLang);

  const selectLang = (next: 'bn' | 'en') => {
    setLang(next);
    onChangeLang?.(next);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04120f]/82 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Game Rules"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-card-reveal rsjm-scroll max-h-[88dvh] w-full max-w-[540px] overflow-y-auto rounded-2xl border-2 border-[#F2B929] bg-[#10382e] p-4 shadow-2xl sm:p-5">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F2B929] text-[#17191c]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-extrabold text-[#F7F3E9]">
              {lang === 'bn' ? 'খেলার নিয়মাবলি (Rules)' : 'How to Play'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rules"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#245e51] bg-[#08201b] text-[#F7F3E9] hover:bg-[#17483d]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Language Toggle */}
        <div
          role="tablist"
          aria-label="Rules language"
          className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-[#08201b] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={lang === 'bn'}
            onClick={() => selectLang('bn')}
            className={`min-h-[38px] rounded-lg px-3 text-xs font-extrabold transition-colors ${
              lang === 'bn'
                ? 'bg-[#F2B929] text-[#17191c]'
                : 'text-[#b7cdc5] hover:text-[#F7F3E9]'
            }`}
          >
            বাংলা (Bangla)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lang === 'en'}
            onClick={() => selectLang('en')}
            className={`min-h-[38px] rounded-lg px-3 text-xs font-extrabold transition-colors ${
              lang === 'en'
                ? 'bg-[#F2B929] text-[#17191c]'
                : 'text-[#b7cdc5] hover:text-[#F7F3E9]'
            }`}
          >
            English
          </button>
        </div>

        {lang === 'bn' ? (
          <div className="space-y-3 text-sm leading-relaxed text-[#F7F3E9]">
            <section className="rounded-xl bg-[#0a2721] p-3">
              <h3 className="mb-1 text-sm font-extrabold text-[#F2B929]">
                ১. খেলোয়াড় ও সিট (২–৬ জন)
              </h3>
              <ul className="list-disc space-y-1 pl-5 text-xs text-[#d6e6e0]">
                <li>ডিফল্ট ৪ জন: <strong>রাম (Ram), শ্যাম (Sham), যদু (Jodu), মধু (Modhu)</strong>। ওনার প্রয়োজনে ২ থেকে ৬ সিট করতে পারবেন (বেশি হলে <strong>হরি, বলাই</strong>)।</li>
                <li>যাদের সিট নেই তারা <strong>দর্শক (Spectator)</strong> হিসেবে দেখতে পারবেন।</li>
                <li>কোনো নাম লেখার বক্স নেই—Free4Talk-এর আসল নাম ও ছবি অটোমেটিক দেখানো হবে।</li>
              </ul>
            </section>

            <section className="rounded-xl bg-[#0a2721] p-3">
              <h3 className="mb-1 text-sm font-extrabold text-[#3AD28A]">
                ২. মোড ১ — Rhythm Call-Out (ছন্দের কল)
              </h3>
              <ul className="list-disc space-y-1 pl-5 text-xs text-[#d6e6e0]">
                <li>রাউন্ড শুরু হলে প্রথম বসা প্লেয়ার <strong>Caller</strong> হবে।</li>
                <li>প্রতি টার্নে বিট টাইমার চলবে (ডিফল্ট <strong>২.২ সেকেন্ড</strong>)। সময় শেষ হওয়ার আগেই অন্য যেকোনো জীবিত সিটে ট্যাপ করে (অথবা কী-বোর্ডে <strong>1–6</strong> চেপে) কল পাস করুন।</li>
                <li>যাকে কল করা হবে, সে-ই সাথে সাথে পরের Caller হবে। প্রতি ৪টি সফল পাসে বিট আরও দ্রুত হবে!</li>
                <li><strong>OUT হওয়ার নিয়ম:</strong> সময় শেষ, নিজের সিটে কল, মৃত সিটে কল, ভুল টার্ন/ভুল রাউন্ডে কল বা কিক খেলে <strong>OUT</strong>। শেষ জীবিত প্লেয়ারই Winner!</li>
              </ul>
            </section>

            <section className="rounded-xl bg-[#0a2721] p-3">
              <h3 className="mb-1 text-sm font-extrabold text-[#F2B929]">
                ৩. মোড ২ — Classic Chits (চিরকুট পাস — আসল ঐতিহ্যবাহী খেলা)
              </h3>
              <ul className="list-disc space-y-1 pl-5 text-xs text-[#d6e6e0]">
                <li>মোট খেলোয়াড় × ৪টি চিরকুট (যেমন ৪ জনে ১৬টি: ৪টি রাম, ৪টি শ্যাম, ৪টি যদু, ৪টি মধু) ভালোভাবে মিশিয়ে প্রত্যেককে <strong>৪টি গোপন চিরকুট</strong> দেওয়া হয়।</li>
                <li>নিজের টার্নে যেকোনো <strong>১টি অপ্রয়োজনীয় চিরকুট</strong> ট্যাপ করে ঘড়ির কাঁটার দিকে পরের প্লেয়ারকে পাস করুন। কেউ কারও চিরকুট দেখতে পারবে না।</li>
                <li>যার হাতে সবার আগে একই নামের <strong>৪টি চিরকুট</strong> মিলবে (যেমন ৪টি রাম), সে <strong>Claim! (জিতেছি!)</strong> বাটন চাপলেই রাউন্ড জিতবে!</li>
                <li>সতর্কতা: ৪টি না মিলিয়ে ভুলভাবে <strong>Claim</strong> চাপলে সাথে সাথে <strong>OUT</strong>!</li>
              </ul>
            </section>

            <section className="rounded-xl bg-[#0a2721] p-3">
              <h3 className="mb-1 text-sm font-extrabold text-[#5EA6FF]">
                ৪. মোড ৩ — Mystery Chits (ভয়েস প্রম্পট মোড)
              </h3>
              <ul className="list-disc space-y-1 pl-5 text-xs text-[#d6e6e0]">
                <li>প্রতিটি বসা প্লেয়ার আলাদা গোপন রোল কার্ড (Babu, Kotwal, Baul, Chor ইত্যাদি) পাবে—ট্যাপ করে শুধু নিজেই দেখুন।</li>
                <li>Free4Talk ভয়েস রুমে কথা বলার জন্য ওনার নতুন প্রম্পট দিতে পারবেন, এবং ভুল করলে সিটে <strong>Penalty</strong> দিতে পারবেন।</li>
              </ul>
            </section>

            <section className="rounded-xl bg-[#0a2721] p-3">
              <h3 className="mb-1 text-sm font-extrabold text-[#EF635D]">
                ৫. ওনার বনাম গেস্টের নিয়ম
              </h3>
              <ul className="list-disc space-y-1 pl-5 text-xs text-[#d6e6e0]">
                <li>Free4Talk রুমে শুধু ওনার <strong>Create Room</strong> ও সেটিংস দেখতে পাবেন। গেস্টরা <em>Waiting for room...</em> দেখবেন, রুম খুললে <strong>Join Room</strong> চাপলেই প্রথম খালি সিটে বসবেন।</li>
                <li>ওনার যেকোনো প্লেয়ার বা দর্শককে <strong>Kick</strong> করতে পারবেন—কিক খেলে <strong>৩০ সেকেন্ড</strong> আবার জয়েন করা যাবে না (লাইভ কাউন্টডাউন থাকবে)।</li>
              </ul>
            </section>
          </div>
        ) : (
          <div className="space-y-3 text-sm leading-relaxed text-[#F7F3E9]">
            <section className="rounded-xl bg-[#0a2721] p-3">
              <h3 className="mb-1 text-sm font-extrabold text-[#F2B929]">
                1. Players & Seats (2–6)
              </h3>
              <ul className="list-disc space-y-1 pl-5 text-xs text-[#d6e6e0]">
                <li>Default 4 seats: <strong>Ram, Sham, Jodu, Modhu</strong>. Owner can pick <strong>2 to 6 seats</strong> (extra seats: <strong>Hari, Bolai</strong>).</li>
                <li>Unseated room members watch as <strong>Spectators</strong> and are never valid call targets.</li>
                <li>Zero nickname input fields—real player names and avatars come straight from Free4Talk.</li>
              </ul>
            </section>

            <section className="rounded-xl bg-[#0a2721] p-3">
              <h3 className="mb-1 text-sm font-extrabold text-[#3AD28A]">
                2. Mode 1 — Rhythm Call-Out
              </h3>
              <ul className="list-disc space-y-1 pl-5 text-xs text-[#d6e6e0]">
                <li>The first seated player starts each round as the active <strong>Caller</strong>.</li>
                <li>Before the beat timer runs out (default <strong>2.2s</strong>), tap another living seat (or press keys <strong>1–6</strong>) to pass the call.</li>
                <li>The target instantly becomes the next Caller. Every 4 successful passes speeds up the beat!</li>
                <li><strong>Elimination:</strong> Timeout, calling yourself, calling an eliminated seat, wrong turn/round, or leaving/getting kicked marks you <strong>OUT</strong>. Last player standing wins!</li>
              </ul>
            </section>

            <section className="rounded-xl bg-[#0a2721] p-3">
              <h3 className="mb-1 text-sm font-extrabold text-[#F2B929]">
                3. Mode 2 — Classic Chits (Traditional 4-of-a-Kind)
              </h3>
              <ul className="list-disc space-y-1 pl-5 text-xs text-[#d6e6e0]">
                <li>Uses <strong>4 × N</strong> folded paper chits (e.g., 16 chits for 4 players: 4 Ram, 4 Sham, 4 Jodu, 4 Modhu). Every player receives <strong>4 secret chits</strong>.</li>
                <li>On your turn, tap <strong>1 unwanted chit</strong> to pass it clockwise to the next active player (they trade 1 back so everyone always holds 4 chits).</li>
                <li>First player to collect <strong>4 identical names</strong> (e.g. 4× Ram) taps <strong>Claim!</strong> to win immediately.</li>
                <li>Warning: Tapping <strong>Claim!</strong> without 4 matching chits eliminates you (<strong>False claim</strong>)!</li>
              </ul>
            </section>

            <section className="rounded-xl bg-[#0a2721] p-3">
              <h3 className="mb-1 text-sm font-extrabold text-[#5EA6FF]">
                4. Mode 3 — Mystery Chits (Voice Prompts)
              </h3>
              <ul className="list-disc space-y-1 pl-5 text-xs text-[#d6e6e0]">
                <li>Each seated player gets a secret folk role card (Babu, Kotwal, Baul, Chor, etc.) visible only to them.</li>
                <li>The Host can rotate voice-chat prompts and issue a <strong>Penalty</strong> elimination during live Free4Talk discussion.</li>
              </ul>
            </section>

            <section className="rounded-xl bg-[#0a2721] p-3">
              <h3 className="mb-1 text-sm font-extrabold text-[#EF635D]">
                5. Owner vs Guest Rules
              </h3>
              <ul className="list-disc space-y-1 pl-5 text-xs text-[#d6e6e0]">
                <li>Inside Free4Talk, only the Room Owner sees <strong>Create Room</strong> and lobby settings. Guests see <em>Waiting for room...</em> until opened, then click <strong>Join Room</strong> to auto-seat.</li>
                <li>The Owner can <strong>Kick</strong> any player or spectator with an authoritative <strong>30-second rejoin cooldown</strong> and live countdown.</li>
              </ul>
            </section>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-4 min-h-[42px] w-full rounded-xl bg-[#F2B929] px-4 py-2 text-sm font-extrabold text-[#17191c] hover:opacity-95"
        >
          {lang === 'bn' ? 'বুঝেছি, খেলতে যাই!' : 'Got it, let’s play!'}
        </button>
      </div>
    </div>
  );
}
