import { useState, useEffect } from "react";

const API = "http://localhost:3000/api/sesi";

export default function JoinGame() {
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [peserta, setPeserta] = useState(null);
  const [sesi, setSesi] = useState(null);
  const [pesan, setPesan] = useState("");

  useEffect(() => {
    if (!peserta) return;
    const iv = setInterval(async () => {
      try {
        const res = await fetch(`${API}/${kode}`);
        if (res.ok) {
          const data = await res.json();
          setSesi(data.sesi);
        }
      } catch (e) {}
    }, 2000);
    return () => clearInterval(iv);
  }, [peserta, kode]);

  async function gabung(e) {
    e.preventDefault();
    setPesan("");
    const res = await fetch(`${API}/${kode}/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nama_siswa: nama }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPesan(data.message || "Gagal bergabung");
      return;
    }
    setPeserta(data);
    setSesi({ status: "lobby", soal_index: 0 });
  }

  async function jawab(pilihan) {
    // Kirim tambah skor simulasi (100 poin) saat menjawab
    await fetch(`${API}/${kode}/skor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ peserta_id: peserta.peserta_id, tambah: 100 }),
    });
    setPesan(`Jawaban ${pilihan} terkirim!`);
  }

  if (!peserta) {
    return (
      <form onSubmit={gabung} style={{ maxWidth: 360, margin: "60px auto", padding: 24, fontFamily: "sans-serif", textAlign: "center" }}>
        <h2 style={{ color: "#db2777" }}>Gabung Game QuizMaster</h2>
        {pesan && <p style={{ color: "red" }}>{pesan}</p>}
        <input
          placeholder="Kode Room (6 digit)"
          value={kode}
          onChange={(e) => setKode(e.target.value)}
          required
          style={{ width: "100%", padding: 12, fontSize: 18, marginBottom: 12, borderRadius: 8, border: "1px solid #ccc", boxSizing: "border-box" }}
        />
        <input
          placeholder="Nama Kamu"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          required
          style={{ width: "100%", padding: 12, fontSize: 18, marginBottom: 16, borderRadius: 8, border: "1px solid #ccc", boxSizing: "border-box" }}
        />
        <button type="submit" style={{ width: "100%", padding: 14, fontSize: 18, background: "#ec4899", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" }}>
          Gabung
        </button>
      </form>
    );
  }

  if (sesi?.status === "lobby") {
    return (
      <div style={{ padding: 48, textAlign: "center", fontFamily: "sans-serif" }}>
        <h2>Halo, {peserta.nama_siswa}!</h2>
        <p>Kamu sudah masuk ke ruang <strong>{kode}</strong>.</p>
        <p>Tunggu guru menekan tombol <strong>Mulai Game</strong> di layar smartboard...</p>
      </div>
    );
  }

  if (sesi?.status === "selesai") {
    return (
      <div style={{ padding: 48, textAlign: "center", fontFamily: "sans-serif" }}>
        <h2 style={{ color: "#db2777" }}>Permainan Selesai!</h2>
        <p>Lihat podium pemenang di layar smartboard.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 24, fontFamily: "sans-serif", textAlign: "center" }}>
      <h3>Soal ke-{(sesi?.soal_index || 0) + 1}</h3>
      {pesan && <p style={{ color: "#16a34a", fontWeight: "bold" }}>{pesan}</p>}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, maxWidth: 420, margin: "24px auto" }}>
        {["A", "B", "C", "D"].map((op) => (
          <button
            key={op}
            onClick={() => jawab(op)}
            style={{ padding: 32, fontSize: 32, fontWeight: "bold", background: "#fce7f3", border: "2px solid #ec4899", borderRadius: 12, cursor: "pointer" }}
          >
            {op}
          </button>
        ))}
      </div>
    </div>
  );
}