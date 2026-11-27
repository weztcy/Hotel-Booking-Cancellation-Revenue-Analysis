"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col items-center justify-center p-6 gap-4">
      <div className="max-w-md rounded-2xl border border-rose-500/30 bg-[#0e1525] p-6 text-center flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-white">Gagal Memuat Dasbor</h2>
        <p className="text-xs text-slate-400">
          {error.message || "Terjadi kendala saat mengambil data analisis hotel."}
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mx-auto rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500"
        >
          Coba Lagi
        </button>
      </div>
    </div>
  );
}
