import { useState, useEffect } from "react";

const API = "http://localhost:3000/api/sesi";

export default function HostGame({ soalList = [] }) {
  const [kode, setKode] = useState("");
  const [sesi, setSesi] = useState(null);
  const [peserta, setPeserta] = useState([]);
  const [timer, setTimer] = useState(20);

  // Polling tiap 2 detik agar daftar siswa & skor selalu update
  useEffect(() => {
    if (!kode) return;
    const iv = setInterval(async () => {
      try {
        const res = await fetch(`${API}/${kode}`);
        if (res.ok) {
          const data = await res.json();
          setSesi(data.sesi);
          setPeserta(data.peserta || []);
        }
      } catch (e) {}
    }, 2000);
    return () => clearInterval(iv);
  }, [kode]);

  // Hitung mundur timer saat game berjalan
  useEffect(() => {
    if (sesi?.status !== "berjalan" || timer <= 0) return;
    const t = setTimeout(() => setTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [sesi?.status, timer]);

  async function buatSesi() {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kuis_id: 1 }),
    });
    const data = await res.json();
    setKode(data.kode_room);
    setSesi({ kode_room: data.kode_room, status: "lobby", soal_index: 0 });
  }

  async function updateStatus(status, soal_index) {
    await fetch(`${API}/${kode}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, soal_index }),
    });
    setSesi((prev) => ({ ...prev, status, soal_index }));
    if (status === "berjalan") setTimer(20);
  }

  if (!sesi) {
    return (
      <div style={{ padding: 48, textAlign: "center", fontFamily: "sans-serif" }}>
        <h1 style={{ fontSize: 36, color: "#db2777" }}>QuizMaster Smartboard</h1>
        <p>Tekan tombol di bawah untuk membuat ruang game baru.</p>
        <button
          onClick={buatSesi}
          style={{ padding: "16px 32px", fontSize: 22, background: "#ec4899", color: "#fff", border: "none", borderRadius: 12, cursor: "pointer" }}
        >
          Buat Sesi Game
        </button>
      </div>
    );
  }

  if (sesi.status === "lobby") {
    return (
      <div style={{ padding: 48, textAlign: "center", fontFamily: "sans-serif" }}>
        <h2>Kode Room (Siswa Masuk dengan Kode Ini)</h2>
        <div style={{ fontSize: 72, fontWeight: "bold", letterSpacing: 12, color: "#db2777", margin: "20px 0" }}>
          {kode}
        </div>
        <h3>Peserta Bergabung: {peserta.length}</h3>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", margin: "24px 0" }}>
          {peserta.map((p) => (
            <span key={p.id} style={{ padding: "10px 20px", background: "#fce7f3", borderRadius: 20, fontSize: 20 }}>
              {p.nama_siswa}
            </span>
          ))}
        </div>
        <button
          disabled={peserta.length === 0}
          onClick={() => updateStatus("berjalan", 0)}
          style={{ padding: "16px 40px", fontSize: 24, background: peserta.length ? "#16a34a" : "#9ca3af", color: "#fff", border: "none", borderRadius: 12, cursor: "pointer" }}
        >
          Mulai Game
        </button>
      </div>
    );
  }

  if (sesi.status === "berjalan") {
    const idx = sesi.soal_index || 0;
    const soal = soalList[idx] || { pertanyaan: `Soal ke-${idx + 1}`, opsi: ["Opsi A", "Opsi B", "Opsi C", "Opsi D"] };
    return (
      <div style={{ padding: 40, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, fontWeight: "bold" }}>
          <span>Soal {idx + 1}</span>
          <span style={{ color: timer <= 5 ? "#dc2626" : "#db2777" }}>Waktu: {timer}d</span>
        </div>
        <h1 style={{ fontSize: 38, margin: "32px 0" }}>{soal.pertanyaan}</h1>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {(soal.opsi || ["A", "B", "C", "D"]).map((op, i) => (
            <div key={i} style={{ padding: 24, fontSize: 26, background: "#fce7f3", borderRadius: 12 }}>
              <strong>{String.fromCharCode(65 + i)}.</strong> {op}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 32, display: "flex", gap: 16 }}>
          <button onClick={() => updateStatus("berjalan", idx + 1)} style={{ padding: "14px 28px", fontSize: 20, background: "#ec4899", color: "#fff", border: "none", borderRadius: 10 }}>
            Soal Berikutnya
          </button>
          <button onClick={() => updateStatus("selesai", idx)} style={{ padding: "14px 28px", fontSize: 20, background: "#374151", color: "#fff", border: "none", borderRadius: 10 }}>
            Akhiri Sesi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: 48, textAlign: "center", fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: 42, color: "#db2777" }}>Podium Juara 1–3</h1>
      {peserta.slice(0, 3).map((p, i) => (
        <div key={p.id} style={{ fontSize: 28, margin: "16px 0", padding: 16, background: "#fce7f3", borderRadius: 12 }}>
          #{i + 1} — <strong>{p.nama_siswa}</strong> ({p.skor} poin)
        </div>
      ))}
    </div>
  );
}