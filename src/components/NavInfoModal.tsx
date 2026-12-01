import React from 'react';
import {
  X,
  Train,
  Bus,
  Car,
  ShieldCheck,
  Clock,
  ArrowRight,
  TramFront,
} from 'lucide-react';
import { TransportMode } from '../types/transit';
import { JAKARTA_STATIONS } from '../data/mockTransitData';

export type ActiveNavSection =
  | 'Lacak Rute'
  | 'Beranda'
  | 'Layanan'
  | 'Tentang Kami';

interface NavInfoModalProps {
  section: ActiveNavSection;
  onClose: () => void;
  onSelectModeAndTrack: (mode: TransportMode | 'ALL') => void;
  onOpenChatbot: () => void;
  savedRoutesCount: number;
}

export const NavInfoModal: React.FC<NavInfoModalProps> = ({
  section,
  onClose,
  onSelectModeAndTrack,
  onOpenChatbot,
  savedRoutesCount,
}) => {
  if (section === 'Lacak Rute') return null;

  return (
    <div className="fixed inset-0 z-[950] flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]">
      <div
        className="w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
        role="dialog"
        aria-label={section}
      >
        {/* Modal Header */}
        <div className="bg-[#0a2540] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-blue-300 tracking-wide">
              TransAmate · Lancar. Cepat. Terpercaya.
            </span>
            <h2 className="text-base font-bold text-white mt-0.5">
              {section === 'Beranda' && 'Ringkasan Ekosistem Navigasi TransAmate'}
              {section === 'Layanan' && 'Layanan Integrasi Moda Transportasi Jabodetabek'}
              {section === 'Tentang Kami' && 'Tentang Platform Navigasi TransAmate'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            aria-label="Kembali ke Peta Lacak Rute"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 text-xs text-slate-700 space-y-5 max-h-[78vh] overflow-y-auto custom-scrollbar">
          {section === 'Beranda' && (
            <>
              <p className="text-sm text-slate-600 leading-relaxed">
                Selamat datang di <strong>TransAmate</strong>, pusat navigasi transportasi publik Jabodetabek. Pantau pergerakan armada secara langsung, bandingkan kombinasi antar-moda tercepat, dan ikuti panduan transit terperinci dalam satu layar.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500">Cakupan Moda</div>
                  <div className="text-lg font-bold text-[#0056b3] font-mono mt-1">
                    5 Moda Utama
                  </div>
                  <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
                    TJ · JakLingko · KRL · LRT · MRT
                  </div>
                </div>
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500">Rute Tersedia</div>
                  <div className="text-lg font-bold text-slate-900 font-mono mt-1 tabular-nums">
                    {savedRoutesCount} Rute
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Siap dipantau & disimulasikan
                  </div>
                </div>
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500">Integrasi Simpul</div>
                  <div className="text-lg font-bold text-slate-900 font-mono mt-1 tabular-nums">
                    {JAKARTA_STATIONS.length} Titik
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Halte & Stasiun Jabodetabek
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <button
                  onClick={onOpenChatbot}
                  className="px-4 py-2 rounded-lg border border-[#0056b3] text-[#0056b3] hover:bg-blue-50 font-semibold transition-colors cursor-pointer"
                >
                  Tanya Asisten AI TransAmate
                </button>
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg bg-[#0056b3] hover:bg-[#004494] text-white font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Buka Peta Lacak Rute</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}

          {section === 'Layanan' && (
            <>
              <p className="text-sm text-slate-600 leading-relaxed">
                Pilih salah satu kategori moda transportasi publik Jabodetabek untuk memfilter koridor aktif di peta:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => onSelectModeAndTrack('TransJakarta')}
                  className="text-left p-4 rounded-xl border border-slate-200 hover:border-orange-500 hover:bg-orange-50/40 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Bus className="w-4 h-4 text-orange-600" />
                      TransJakarta (Busway)
                    </span>
                    <span className="font-mono text-[11px] text-orange-700 font-semibold">
                      Koridor 1 · 5 · 7 · 11
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Layanan BRT jalur khusus mencakup Koridor 1 (Blok M–Kota), Koridor 5 (Kp. Melayu–Ancol), Koridor 7 (Kp. Melayu–Kp. Rambutan), dan Koridor 11 (Pulo Gebang–Kp. Melayu).
                  </p>
                </button>

                <button
                  onClick={() => onSelectModeAndTrack('JakLingko')}
                  className="text-left p-4 rounded-xl border border-slate-200 hover:border-teal-600 hover:bg-teal-50/40 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Car className="w-4 h-4 text-teal-600" />
                      JakLingko (Mikrotrans)
                    </span>
                    <span className="font-mono text-[11px] text-teal-700 font-semibold">
                      JAK-106 · JAK-105 · JAK-102
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Jaringan pengumpan Mikrotrans mencakup JAK-106, JAK-105, JAK-102, JAK-34, JAK-43B, JAK-02, dan JAK-50 menuju stasiun & halte utama.
                  </p>
                </button>

                <button
                  onClick={() => onSelectModeAndTrack('KRL')}
                  className="text-left p-4 rounded-xl border border-slate-200 hover:border-rose-500 hover:bg-rose-50/40 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Train className="w-4 h-4 text-rose-600" />
                      KRL Commuter Line
                    </span>
                    <span className="font-mono text-[11px] text-rose-700 font-semibold">
                      Lin Cikarang & Bogor
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Kereta komuter menghubungkan Stn. Manggarai, Jatinegara, Bekasi, Sudirman, hingga Jakarta Kota.
                  </p>
                </button>

                <button
                  onClick={() => onSelectModeAndTrack('LRT')}
                  className="text-left p-4 rounded-xl border border-slate-200 hover:border-purple-500 hover:bg-purple-50/40 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <TramFront className="w-4 h-4 text-purple-600" />
                      LRT Jabodebek
                    </span>
                    <span className="font-mono text-[11px] text-purple-700 font-semibold">
                      Lin Cibubur & Bekasi
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Jalur kereta layang bebas macet dari Harjamukti & Jatimulya via Cawang, Kuningan menuju Dukuh Atas.
                  </p>
                </button>

                <button
                  onClick={() => onSelectModeAndTrack('MRT')}
                  className="text-left p-4 rounded-xl border border-slate-200 hover:border-blue-600 hover:bg-blue-50/40 transition-all cursor-pointer sm:col-span-2"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Train className="w-4 h-4 text-blue-600" />
                      MRT Jakarta (Ratangga)
                    </span>
                    <span className="font-mono text-[11px] text-blue-700 font-semibold">
                      Lebak Bulus – Bundaran HI
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Moda rel cepat bebas hambatan melalui Blok M BCA, Senayan, Bendungan Hilir, Dukuh Atas BNI, hingga Bundaran HI.
                  </p>
                </button>
              </div>
            </>
          )}

          {section === 'Tentang Kami' && (
            <div className="space-y-3 leading-relaxed text-slate-600 text-xs">
              <p>
                <strong className="text-slate-900">TransAmate</strong> adalah platform navigasi transportasi publik Jabodetabek dengan semboyan <em>&ldquo;Lancar. Cepat. Terpercaya.&rdquo;</em> yang membantu pengguna membandingkan kombinasi rute tercepat serta memantau posisi armada secara interaktif.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#0056b3] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-900">Pelacakan Armada & Peringatan Tiba</div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Simulasi pergerakan armada antar-stasiun lengkap dengan notifikasi siap-siap 1 pemberhentian sebelum tiba.
                    </p>
                  </div>
                </div>
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <Clock className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-900">Rekomendasi Rute Tercepat</div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Menyusun opsi kombinasi TransJakarta, JakLingko, KRL, LRT Jabodebek, dan MRT Jakarta untuk setiap perjalanan.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
