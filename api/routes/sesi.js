const express = require("express");
const router = express.Router();
const db = require("../config/database");

function generateKode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// 1. Buat sesi game baru (Host/Guru)
router.post("/", (req, res) => {
  const { kuis_id } = req.body;
  const kode = generateKode();

  db.query(
    "INSERT INTO sesi_game (kuis_id, kode_room, status, soal_index) VALUES (?, ?, 'lobby', 0)",
    [kuis_id || 1, kode],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Gagal membuat sesi" });
      res.status(201).json({ id: result.insertId, kode_room: kode, status: "lobby" });
    }
  );
});

// 2. Ambil info sesi + daftar peserta (untuk polling tiap 2 detik)
router.get("/:kode", (req, res) => {
  const { kode } = req.params;

  db.query("SELECT * FROM sesi_game WHERE kode_room = ?", [kode], (err, rows) => {
    if (err || rows.length === 0) {
      return res.status(404).json({ message: "Sesi tidak ditemukan" });
    }
    const sesi = rows[0];

    db.query(
      "SELECT id, nama_siswa, skor FROM peserta_sesi WHERE sesi_id = ? ORDER BY skor DESC",
      [sesi.id],
      (err2, peserta) => {
        if (err2) return res.status(500).json({ message: "Gagal memuat peserta" });
        res.json({ sesi, peserta });
      }
    );
  });
});

// 3. Siswa bergabung pakai kode room & nama
router.post("/:kode/join", (req, res) => {
  const { kode } = req.params;
  const { nama_siswa } = req.body;
  if (!nama_siswa) return res.status(400).json({ message: "Nama wajib diisi" });

  db.query("SELECT * FROM sesi_game WHERE kode_room = ?", [kode], (err, rows) => {
    if (err || rows.length === 0) {
      return res.status(404).json({ message: "Kode room tidak ditemukan" });
    }
    const sesi = rows[0];
    if (sesi.status === "selesai") {
      return res.status(400).json({ message: "Sesi sudah berakhir" });
    }

    db.query(
      "INSERT INTO peserta_sesi (sesi_id, nama_siswa, skor) VALUES (?, ?, 0)",
      [sesi.id, nama_siswa],
      (err2, result) => {
        if (err2) return res.status(500).json({ message: "Gagal bergabung" });
        res.status(201).json({ peserta_id: result.insertId, sesi_id: sesi.id, nama_siswa });
      }
    );
  });
});

// 4. Tambah skor siswa (kalau jawaban benar)
router.post("/:kode/skor", (req, res) => {
  const { peserta_id, tambah } = req.body;
  if (!peserta_id) return res.status(400).json({ message: "peserta_id wajib diisi" });

  db.query(
    "UPDATE peserta_sesi SET skor = skor + ? WHERE id = ?",
    [tambah || 100, peserta_id],
    (err) => {
      if (err) return res.status(500).json({ message: "Gagal update skor" });
      res.json({ message: "Skor ditambahkan" });
    }
  );
});

// 5. Ubah status sesi / pindah soal berikutnya
router.patch("/:kode/status", (req, res) => {
  const { kode } = req.params;
  const { status, soal_index } = req.body;

  db.query(
    "UPDATE sesi_game SET status = COALESCE(?, status), soal_index = COALESCE(?, soal_index) WHERE kode_room = ?",
    [status || null, soal_index !== undefined ? soal_index : null, kode],
    (err) => {
      if (err) return res.status(500).json({ message: "Gagal update sesi" });
      res.json({ message: "Sesi diperbarui" });
    }
  );
});

module.exports = router;