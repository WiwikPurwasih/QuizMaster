const express = require("express");
const router = express.Router();
const db = require("../config/database");
const authGuru = require("../middleware/auth");

// GET: Mengambil kelas milik guru yang login
router.get("/", authGuru, (req, res) => {
  const sql = `
    SELECT k.id, k.nama, k.tahun_ajaran, k.kode_gabung
    FROM guru_kelas gk
    JOIN kelas k ON gk.kelas_id = k.id
    WHERE gk.guru_id = ?
    ORDER BY k.nama ASC
  `;

  db.query(sql, [req.guru.id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil data kelas",
      });
    }

    res.json(results);
  });
});

// POST: Menambahkan kelas baru
router.post("/", authGuru, (req, res) => {
  const { nama, tahun_ajaran } = req.body;

  if (!nama || !nama.trim() || !tahun_ajaran) {
    return res.status(400).json({
      message: "Nama kelas dan tahun ajaran wajib diisi.",
    });
  }

  const guruId = req.guru.id;
  const kode = "KLS-" + Math.random().toString(36).substring(2, 5).toUpperCase();

  const sqlKelas = `
    INSERT INTO kelas (guru_id, nama, tahun_ajaran, kode_gabung)
    VALUES (?, ?, ?, ?)
  `;

  db.query(
    sqlKelas,
    [guruId, nama.trim(), tahun_ajaran, kode],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({
          message: "Gagal menambahkan kelas.",
        });
      }

      const kelasId = result.insertId;

      const sqlRelasi = `
        INSERT INTO guru_kelas (guru_id, kelas_id)
        VALUES (?, ?)
      `;

      db.query(sqlRelasi, [guruId, kelasId], (errRelasi) => {
        if (errRelasi) {
          console.error(errRelasi);
          return res.status(500).json({
            message: "Kelas dibuat, tetapi relasi guru dan kelas gagal disimpan.",
          });
        }

        res.status(201).json({
          message: "Kelas berhasil ditambahkan!",
          kelas: {
            id: kelasId,
            nama: nama.trim(),
            tahun_ajaran,
            kode_gabung: kode,
          },
        });
      });
    },
  );
});

module.exports = router;