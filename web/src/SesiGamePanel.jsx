import { useState } from "react";

function buatKodeRoom() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export default function SesiGamePanel({ sesiGame, setSesiGame, daftarKuis, kelas }) {
  const [kuisId, setKuisId] = useState("");
  const [kelasId, setKelasId] = useState("");
  const [mode, setMode] = useState("Speed Clash");
  const [jumlahSoal, setJumlahSoal] = useState(5);
  const [editId, setEditId] = useState(null);
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [pesan, setPesan] = useState("");

  function simpanSesi(e) {
    e.preventDefault();
    setPesan("");

    // E2: wajib pilih kuis & kelas
    if (!kuisId || !kelasId) {
      setPesan("Kuis dan kelas wajib dipilih!");
      return;
    }

    const kuis = daftarKuis.find((k) => String(k.id) === String(kuisId));
    const kls = kelas.find((k) => String(k.id) === String(kelasId));
    const maksSoal = kuis?.jumlahSoal ?? 0;

    // E3: tolak kuis 0 soal
    if (maksSoal === 0) {
      setPesan("Kuis belum punya soal!");
      return;
    }

    // E6: jumlah soal tidak boleh melebihi soal di kuis
    if (Number(jumlahSoal) > maksSoal) {
      setPesan(`Jumlah soal maksimal ${maksSoal} sesuai isi kuis.`);
      return;
    }

    if (editId !== null) {
      // E7: edit sesi yang belum dimulai
      setSesiGame(
        sesiGame.map((s) =>
          s.id === editId
            ? { ...s, nama: kuis.nama, kelas: kls.nama, mode, jumlahSoal: Number(jumlahSoal) }
            : s
        )
      );
      setEditId(null);
      setPesan("Sesi berhasil diperbarui!");
    } else {
      // E4 & E5: buat sesi baru dengan kode room 6 digit unik
      let kode = buatKodeRoom();
      while (sesiGame.some((s) => s.kode === kode)) kode = buatKodeRoom();

      setSesiGame([
        ...sesiGame,
        {
          id: Date.now(),
          nama: kuis.nama,
          kategori: kuis.kategori || "-",
          kelas: kls.nama,
          mode,
          jumlahSoal: Number(jumlahSoal),
          pemain: 0,
          status: "Terjadwal",
          kode,
        },
      ]);
      setPesan(`Sesi dibuat! Kode room: ${kode}`);
    }

    setKuisId("");
    setKelasId("");
  }

  function mulaiEdit(s) {
    setEditId(s.id);
    const kuis = daftarKuis.find((k) => k.nama === s.nama);
    const kls = kelas.find((k) => k.nama === s.kelas);
    setKuisId(kuis ? String(kuis.id) : "");
    setKelasId(kls ? String(kls.id) : "");
    setMode(s.mode || "Speed Clash");
    setJumlahSoal(s.jumlahSoal || 5);
  }

  function hapusSesi(id) {
    // E8: konfirmasi hapus sesi
    if (window.confirm("Yakin ingin menghapus sesi ini?")) {
      setSesiGame(sesiGame.filter((s) => s.id !== id));
    }
  }

  // E9: filter sesi berdasarkan status
  const tampil =
    filterStatus === "Semua"
      ? sesiGame
      : sesiGame.filter((s) => s.status === filterStatus);

  return (
    <section>
      <div className="content-card">
        <h3>{editId ? "Edit Sesi Game" : "Buat Sesi Game Baru"}</h3>
        {pesan && <p style={{ color: pesan.includes("!") && !pesan.includes("dibuat") && !pesan.includes("diperbarui") ? "#dc2626" : "#16a34a", fontWeight: "bold" }}>{pesan}</p>}

        <form className="question-form" onSubmit={simpanSesi}>
          <label>Kuis</label>
          <select value={kuisId} onChange={(e) => setKuisId(e.target.value)}>
            <option value="">-- Pilih Kuis --</option>
            {daftarKuis.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nama} ({k.jumlahSoal} soal)
              </option>
            ))}
          </select>

          <label>Kelas</label>
          <select value={kelasId} onChange={(e) => setKelasId(e.target.value)}>
            <option value="">-- Pilih Kelas --</option>
            {kelas.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nama}
              </option>
            ))}
          </select>

          <label>Mode Game</label>
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="Speed Clash">Speed Clash</option>
            <option value="Rebut Sawah">Rebut Sawah</option>
          </select>

          <label>Jumlah Soal</label>
          <input type="number" min="1" value={jumlahSoal} onChange={(e) => setJumlahSoal(e.target.value)} />

          <div className="form-actions">
            <button type="submit">{editId ? "Simpan Perubahan" : "Buat Sesi"}</button>
            {editId && (
              <button type="button" className="cancel-button" onClick={() => setEditId(null)}>
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="content-card">
        <div className="card-heading">
          <h3>Daftar Sesi Game</h3>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="Semua">Semua Status</option>
            <option value="Terjadwal">Terjadwal</option>
            <option value="Berlangsung">Berlangsung</option>
            <option value="Selesai">Selesai</option>
          </select>
        </div>

        {tampil.length === 0 ? (
          <p className="empty-note">Belum ada sesi untuk status ini.</p>
        ) : (
          tampil.map((item) => (
            <div className="activity" key={item.id}>
              <span className="activity-icon">🎯</span>
              <div style={{ flex: 1 }}>
                <strong>{item.nama}</strong>
                <p>
                  Kelas: {item.kelas || "-"} • Mode: {item.mode || "Speed Clash"} • Kode:{" "}
                  <b>{item.kode || "-"}</b>
                </p>
                <small>Status: {item.status}</small>
              </div>
              <div className="form-actions">
                {item.status === "Terjadwal" && (
                  <button type="button" onClick={() => mulaiEdit(item)}>Edit</button>
                )}
                <button type="button" className="cancel-button" onClick={() => hapusSesi(item.id)}>
                  Hapus
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}