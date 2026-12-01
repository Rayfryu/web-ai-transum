import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  X,
  Sparkles,
  MapPin,
  Clock,
  RotateCcw,
  Navigation,
  CalendarClock,
} from 'lucide-react';
import { ChatMessage, TransitRoute } from '../types/transit';
import {
  tryBuildSameLineDirectRoute,
  buildCustomRoute,
} from '../data/mockTransitData';

interface ChatbotModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeRoute: TransitRoute;
  allRoutes: TransitRoute[];
  currentFleetLocation: string;
  onSelectRouteById?: (routeId: string) => void;
  onSearchCustomRoute?: (origin: string, destination: string) => void;
}

const QUICK_PROMPTS = [
  'Gimana rute dari Stasiun Jatinegara ke Stasiun Tebet?',
  'Gimana rute dari Stasiun Jatinegara ke Stasiun Bekasi?',
  'Gimana rute dari Halte Kampung Melayu ke Halte Ancol?',
  'Gimana rute dari Stn. LRT Harjamukti ke Dukuh Atas?',
];

export const ChatbotModal: React.FC<ChatbotModalProps> = ({
  isOpen,
  onClose,
  activeRoute,
  onSelectRouteById,
  onSearchCustomRoute,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'ai',
      text: 'Halo! Saya Asisten AI TransAmate. Saya siap memberikan panduan rute KRL, MRT, LRT Jabodebek, TransJakarta (Koridor 1, 5, 7, 11), dan Mikrotrans JakLingko (JAK-106, JAK-105, JAK-102, JAK-34, JAK-43B, JAK-02, JAK-50):\n• Rute Satu Jalur = LANGSUNG tanpa transit.\n• Perjalanan Antar-Moda = Kombinasi paling efisien lengkap dengan titik transit resmi.\n\nSilakan ketik pertanyaan rute Anda atau pilih contoh di bawah:',
      timestamp: 'Baru saja',
      quickActions: QUICK_PROMPTS,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isTyping]);

  if (!isOpen) return null;

  const formatLiveHeaderDateTime = (date: Date): string => {
    const datePart = date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${datePart} | ${hours}:${minutes}:${seconds} WIB`;
  };

  const getCurrentTimeShort = () => {
    const d = new Date();
    const h = String(d.getHours()).padStart(2, '0');
    const m = String(d.getMinutes()).padStart(2, '0');
    const s = String(d.getSeconds()).padStart(2, '0');
    return `${h}:${m}:${s} WIB`;
  };

  const generateLogicalTransitResponse = (query: string): string => {
    try {
      const q = (query || '').toLowerCase().trim();
      if (!q) {
        return 'Silakan ketik stasiun/halte asal dan tujuan Anda di Jabodetabek.';
      }

      // 0. Special JakLingko & KRL flow: Stn. Jatinegara / Stn. Klender <-> Stn. Tebet
      if (
        (q.includes('jatinegara') || q.includes('klender') || q.includes('cipinang')) &&
        q.includes('tebet')
      ) {
        const isKlender = q.includes('klender');
        const origName = isKlender ? 'Stn. Klender' : 'Stn. Jatinegara';
        const isToTebet = q.indexOf('tebet') > Math.max(q.indexOf('jatinegara'), q.indexOf('klender'), q.indexOf('cipinang'));
        if (isToTebet) {
          onSearchCustomRoute?.(origName, 'Stn. Tebet');
          return (
            `Panduan Transit Resmi (${origName} → Stasiun Tebet):\n\n` +
            `• Opsi JakLingko (JAK-106 → Kampung Melayu → JAK-105):\n` +
            `  1. Naik Mikrotrans JakLingko JAK-106 dari ${origName} menuju Terminal Kampung Melayu.\n` +
            `  2. Turun di area Terminal Kampung Melayu dan lakukan jalan penghubung singkat 120 meter ke titik tunggu JAK-105.\n` +
            `  3. Naik Mikrotrans JakLingko JAK-105 menyusuri Jl. KH Abdullah Syafei hingga tiba di Stasiun Tebet (~${isKlender ? 26 : 20} Menit).\n\n` +
            `• Alternatif KRL via Stn. Manggarai (~${isKlender ? 17 : 13} Menit):\n` +
            `  Naik KRL Cikarang Line ke Stn. Manggarai, lalu pindah peron ke KRL Bogor Line turun di Stn. Tebet.\n\n` +
            `• Opsi rute telah ditampilkan di panel kiri dan dipetakan pada Peta.`
          );
        }
        onSearchCustomRoute?.('Stn. Tebet', origName);
        return (
          `Panduan Transit Resmi (Stasiun Tebet → ${origName}):\n\n` +
          `1. Naik Mikrotrans JakLingko JAK-105 dari Stn. Tebet menuju Terminal Kampung Melayu.\n` +
          `2. Jalan penghubung singkat 120 meter di area Terminal Kampung Melayu ke titik naik JAK-106.\n` +
          `3. Naik Mikrotrans JakLingko JAK-106 menuju ${origName}.\n\n` +
          `• Pilihan kombinasi rute KRL & JakLingko sudah ditampilkan di panel kiri.`
        );
      }

      // 1. Direct KRL Cikarang Line: Stasiun Jatinegara <-> Stasiun Bekasi
      if (q.includes('jatinegara') && q.includes('bekasi')) {
        const isToBekasi = q.indexOf('jatinegara') < q.indexOf('bekasi');
        if (isToBekasi) {
          onSearchCustomRoute?.('Stn. Jatinegara', 'Stn. Bekasi');
          return (
            `Panduan Rute KRL LANGSUNG / DIRECT (Stasiun Jatinegara → Stasiun Bekasi):\n\n` +
            `1. Naik KRL Commuter Line Cikarang Line (arah Bekasi / Cikarang) LANGSUNG dari Stasiun Jatinegara.\n` +
            `2. Tetap berada di dalam kereta (TANPA TRANSIT), melewati stasiun antara secara berurutan:\n` +
            `   • Stasiun Jatinegara → Klender → Buaran → Klender Baru → Cakung → Kranji → Bekasi.\n` +
            `3. Turun langsung di Stasiun Bekasi dan keluar melalui gate stasiun.\n\n` +
            `• Status Rute: LANGSUNG (Tanpa Transit) | Estimasi Durasi: 24 Menit\n` +
            `• Jalur rute KRL telah difokuskan pada Peta.`
          );
        }
        onSearchCustomRoute?.('Stn. Bekasi', 'Stn. Jatinegara');
        return (
          `Panduan Rute KRL LANGSUNG / DIRECT (Stasiun Bekasi → Stasiun Jatinegara):\n\n` +
          `1. Naik KRL Commuter Line Cikarang Line (arah Jatinegara / Manggarai) LANGSUNG dari Stasiun Bekasi.\n` +
          `2. Tetap di dalam kereta melewati Kranji → Cakung → Klender Baru → Buaran → Klender → Jatinegara.\n` +
          `3. Turun langsung di Stasiun Jatinegara.\n\n` +
          `• Status Rute: LANGSUNG (Tanpa Transit) | Estimasi Durasi: 24 Menit`
        );
      }

      // 2. LRT Jabodebek Lin Cibubur / Bekasi
      if (
        q.includes('harjamukti') ||
        q.includes('cibubur') ||
        q.includes('jatimulya') ||
        q.includes('lrt')
      ) {
        const targetRouteId = q.includes('jatimulya') ? 'LRT-BK' : 'LRT-CB';
        onSelectRouteById?.(targetRouteId);
        return (
          `Panduan Rute LRT Jabodebek (${targetRouteId === 'LRT-BK' ? 'Lin Bekasi' : 'Lin Cibubur'}):\n\n` +
          `1. Naik LRT Jabodebek dari ${targetRouteId === 'LRT-BK' ? 'Stn. LRT Jatimulya' : 'Stn. LRT Harjamukti'} menuju Stn. LRT Dukuh Atas.\n` +
          `2. Melewati simpul Cawang, Pancoran, Kuningan, hingga Rasuna Said bebas kemacetan.\n` +
          `3. Tiba di Stn. LRT Dukuh Atas yang terintegrasi dengan KRL Sudirman, MRT Dukuh Atas BNI, dan TransJakarta.\n\n` +
          `• Estimasi Durasi: 28 Menit | Rute telah difokuskan pada Peta.`
        );
      }

      // 3. Check any "dari [Asal] ke [Tujuan]" on the SAME Line (KRL / MRT / LRT / TJ / JakLingko)
      const pairMatch =
        query.match(/dari\s+(.+?)\s+(?:ke|menuju)\s+(.+?)(\?|$)/i) ||
        query.match(/^(.+?)\s+(?:ke|menuju)\s+(.+?)(\?|$)/i);

      if (pairMatch) {
        const origRaw = pairMatch[1].replace(/^(gimana|bagaimana|rute|jalur)\s+/i, '').trim();
        const destRaw = pairMatch[2].trim();

        const sameLineRoute = tryBuildSameLineDirectRoute(origRaw, destRaw, 'ALL');
        if (sameLineRoute) {
          onSearchCustomRoute?.(origRaw, destRaw);
          const stepLines = sameLineRoute.steps
            .map((s) => `${s.stepNumber}. ${s.instruction} (${s.durationOrDistance})`)
            .join('\n');

          return (
            `Panduan Rute ${sameLineRoute.mode} LANGSUNG (${sameLineRoute.origin} → ${sameLineRoute.destination}):\n\n` +
            `${stepLines}\n\n` +
            `• Jalur: ${sameLineRoute.corridorName}\n` +
            `• Total Durasi: ${sameLineRoute.totalDuration}\n` +
            `• Rute telah ditampilkan pada Peta.`
          );
        }
      }

      // 4. Mikrotrans JakLingko (JAK-106, JAK-105, JAK-102, JAK-34, JAK-43B, JAK-02, JAK-50)
      if (
        q.includes('pahlawan revolusi') ||
        q.includes('pondok bambu') ||
        q.includes('duren sawit') ||
        q.includes('jak-106') ||
        q.includes('jak-105') ||
        q.includes('jak-102') ||
        q.includes('jak-34') ||
        q.includes('jak-43b') ||
        q.includes('jak-02') ||
        q.includes('jak-50') ||
        q.includes('mikrotrans')
      ) {
        let targetId = 'JAK-106';
        if (q.includes('jak-02') || q.includes('duren sawit')) targetId = 'JAK-02';
        else if (q.includes('jak-34') || q.includes('rawamangun')) targetId = 'JAK-34';
        else if (q.includes('jak-105') || q.includes('cipinang muara')) targetId = 'JAK-105';
        else if (q.includes('jak-102') || q.includes('lebak bulus')) targetId = 'JAK-102';
        else if (q.includes('jak-43b') || q.includes('tongtek')) targetId = 'JAK-43B';
        else if (q.includes('jak-50')) targetId = 'JAK-50';
        onSelectRouteById?.(targetId);

        return (
          `Panduan Mikrotrans JakLingko (${targetId}):\n\n` +
          `• JAK-106: Terminal Klender – Stn. Klender – Jl. Pahlawan Revolusi – Stn. Jatinegara – Terminal Kampung Melayu.\n` +
          `• JAK-105: Stn. Tebet – Kampung Melayu – Rusun Cipinang Muara.\n` +
          `• JAK-102: Blok M – Pondok Indah – Lebak Bulus.\n` +
          `• JAK-34: Rawamangun – Klender | JAK-43B: Tongtek – Stn. Tebet.\n` +
          `• JAK-02: Kampung Melayu – Duren Sawit | JAK-50: Kampung Melayu – Cibubur.\n\n` +
          `• Jalur Mikrotrans ${targetId} telah ditampilkan pada Peta.`
        );
      }

      // 5. Direct TransJakarta Corridors (Koridor 1, 5, 5C, 7, 11)
      if (
        q.includes('kampung melayu') &&
        (q.includes('monas') || q.includes('gambir') || q.includes('balai kota'))
      ) {
        onSelectRouteById?.('TJ-5C');
        return (
          `Panduan Rute Langsung Koridor 5C (Halte Kampung Melayu → Halte Monas):\n\n` +
          `1. Naik TransJakarta Koridor 5C langsung dari Halte Kampung Melayu.\n` +
          `2. Melewati Halte Matraman Baru, Salemba Carolus, Pal Putih, Senen Sentral, Kwitang, dan Balai Kota (TANPA TRANSIT).\n` +
          `3. Turun tepat di Halte Monas.\n\n` +
          `• Rute: TJ-5C Langsung | Total Durasi: 20 Menit`
        );
      }

      // 6. Cipinang / Kampung Melayu -> Blok M (Multi-Moda recommendation)
      if (
        (q.includes('cipinang') ||
          q.includes('pulo gebang') ||
          q.includes('kampung melayu')) &&
        q.includes('blok m')
      ) {
        onSearchCustomRoute?.('Halte Flyover Cipinang', 'Blok M');
        return (
          `Opsi Rute Tercepat & Kombinasi Antar-Moda (Halte Flyover Cipinang → Blok M):\n\n` +
          `• Rute Tercepat (32 Menit — JakLingko + KRL + MRT Jakarta):\n` +
          `  1. Dari Halte Flyover Cipinang menuju Stn. Jatinegara (6 mnt).\n` +
          `  2. Naik KRL Cikarang Line turun di Stn. Sudirman / Dukuh Atas (14 mnt).\n` +
          `  3. Pindah ke MRT Jakarta Stn. Dukuh Atas BNI turun langsung di Blok M (12 mnt).\n\n` +
          `• Alternatif Busway (41 Menit — TJ Koridor 11 + KRL/Koridor 1):\n` +
          `  Panel kiri telah menampilkan seluruh opsi lengkap beserta label "Rute Tercepat".`
        );
      }

      // 7. Dynamic "dari [Asal] ke [Tujuan]"
      if (pairMatch) {
        const orig = pairMatch[1].replace(/^(gimana|bagaimana|rute|jalur)\s+/i, '').trim();
        const dest = pairMatch[2].trim();
        onSearchCustomRoute?.(orig, dest);

        const computedRoute = buildCustomRoute(orig, dest, 'ALL');
        const stepLines = computedRoute.steps
          .map((s) => `${s.stepNumber}. ${s.instruction} (${s.durationOrDistance})`)
          .join('\n');

        return (
          `Panduan Transit Antar-Moda (${computedRoute.origin} → ${computedRoute.destination}):\n\n` +
          `${stepLines}\n\n` +
          `• Koridor: ${computedRoute.corridorName}\n` +
          `• Total Durasi: ${computedRoute.totalDuration}\n` +
          `• Opsi kombinasi moda telah ditampilkan di panel kiri.`
        );
      }

      return (
        `Halo! Sebutkan Stasiun/Halte Asal dan Tujuan Anda di Jabodetabek untuk mendapatkan panduan kombinasi moda terbaik (TransJakarta, JakLingko, KRL, LRT Jabodebek, dan MRT Jakarta).\n\n` +
        `Contoh pertanyaan:\n` +
        `1. "Gimana rute dari Stasiun Jatinegara ke Stasiun Tebet?"\n` +
        `2. "Gimana rute dari Halte Kampung Melayu ke Halte Ancol?"\n` +
        `3. "Gimana rute dari Stasiun Jatinegara ke Stasiun Bekasi?"`
      );
    } catch {
      return 'Maaf, terjadi gangguan saat memproses pertanyaan Anda. Silakan ketik ulang stasiun atau halte tujuan Anda.';
    }
  };

  const handleSendMessage = (customQuery?: string) => {
    try {
      const textToSend = (customQuery ?? inputText).trim();
      if (!textToSend) return;

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        sender: 'user',
        text: textToSend,
        timestamp: getCurrentTimeShort(),
      };

      setMessages((prev) => [...prev, userMsg]);
      if (!customQuery) {
        setInputText('');
      }
      setIsTyping(true);

      setTimeout(() => {
        const aiReplyText = generateLogicalTransitResponse(textToSend);
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: aiReplyText,
          timestamp: getCurrentTimeShort(),
        };
        setMessages((prev) => [...prev, aiMsg]);
        setIsTyping(false);
      }, 240);
    } catch {
      setIsTyping(false);
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'ai',
        text: 'Riwayat percakapan telah diatur ulang. Silakan tanyakan rute tujuan Anda di Jabodetabek.',
        timestamp: getCurrentTimeShort(),
        quickActions: QUICK_PROMPTS,
      },
    ]);
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center sm:justify-end sm:items-end sm:p-6 bg-slate-900/45 backdrop-blur-[2px]">
      <div
        className="w-full max-w-[460px] h-[615px] max-h-[92vh] bg-white rounded-xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        role="dialog"
        aria-label="Asisten AI TransAmate"
      >
        {/* Header */}
        <div className="bg-[#0a2540] text-white px-4 py-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#0056b3] border border-blue-400/30 flex items-center justify-center shadow-inner shrink-0">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-sm tracking-tight text-white">
                    Asisten AI TransAmate
                  </h2>
                  <span className="text-[11px] font-medium text-emerald-300">
                    · Aktif
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-mono mt-1 tabular-nums">
                  <CalendarClock className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                  <span>{formatLiveHeaderDateTime(now)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleResetChat}
                className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                title="Reset Percakapan"
                aria-label="Reset Percakapan"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                title="Tutup Asisten AI"
                aria-label="Tutup Asisten AI"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Context Bar (No truncation) */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex items-start justify-between gap-2 text-[11px] text-slate-600 shrink-0">
          <div className="flex items-start gap-1.5 leading-snug">
            <MapPin className="w-3.5 h-3.5 text-[#0056b3] shrink-0 mt-0.5" />
            <span>
              Rute Dipantau:{' '}
              <strong className="text-slate-900 font-mono">{activeRoute.id}</strong>{' '}
              ({activeRoute.origin} → {activeRoute.destination})
            </span>
          </div>
          <div className="flex items-center gap-1 font-mono text-slate-700 shrink-0">
            <Clock className="w-3 h-3 text-emerald-600" />
            <span>{activeRoute.eta}</span>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50 custom-scrollbar">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line shadow-xs ${
                  msg.sender === 'user'
                    ? 'bg-[#0056b3] text-white rounded-br-xs'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs'
                }`}
              >
                {msg.text}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 px-1 font-mono">
                {msg.sender === 'user' ? 'Anda' : 'Asisten AI'} · {msg.timestamp}
              </span>

              {msg.quickActions && msg.quickActions.length > 0 && (
                <div className="mt-2.5 flex flex-col gap-1.5 w-full max-w-[94%]">
                  {msg.quickActions.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(prompt)}
                      className="text-left text-[11px] bg-white hover:bg-blue-50 text-[#0056b3] border border-blue-200 rounded-lg px-3 py-2 font-medium transition-colors cursor-pointer flex items-center gap-2 shadow-2xs"
                    >
                      <Navigation className="w-3 h-3 shrink-0 text-[#ea580c]" />
                      <span>{prompt}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-slate-500 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 w-fit">
              <Sparkles className="w-3.5 h-3.5 text-[#0056b3] animate-spin" />
              <span>Menyusun panduan rute langsung & transit...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ketik rute (misal: Flyover Cipinang ke Blok M)..."
            className="flex-1 text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0056b3] focus:ring-2 focus:ring-[#0056b3]/15 transition-all"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-4 py-2.5 bg-[#0056b3] hover:bg-[#004494] disabled:bg-slate-300 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Kirim</span>
          </button>
        </form>
      </div>
    </div>
  );
};
