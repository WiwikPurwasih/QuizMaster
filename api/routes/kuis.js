const express = require("express");
const router = express.Router();
const db = require("../config/database");

// Menampilkan semua kuis beserta nama kategori
router.get("/", (req, res) => {
  const sql = `
    SELECT kuis.*, kategori.nama AS nama_kategori
    FROM kuis
    LEFT JOIN kategori ON kuis.kategori_id = kategori.id
    ORDER BY kuis.id DESC
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(results);
  });
});

// Menambahkan kuis
router.post("/", (req, res) => {
  const { guru_id, kategori_id, judul, deskripsi, status } = req.body;

  if (!guru_id || !judul || !judul.trim()) {
    return res.status(400).json({
      message: "Guru dan judul kuis wajib diisi"
    });
  }

  const sql = `
    INSERT INTO kuis (guru_id, kategori_id, judul, deskripsi, status)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      guru_id,
      kategori_id || null,
      judul.trim(),
      deskripsi || "",
      status || "draf"
    ],
    (err, result) => {
      if (err) return res.status(500).json({ message: err.message });

      res.status(201).json({
        message: "Kuis berhasil ditambahkan",
        id: result.insertId
      });
    }
  );
});

// Mengubah kuis
router.put("/:id", (req, res) => {
  const { kategori_id, judul, deskripsi, status } = req.body;

  if (!judul || !judul.trim()) {
    return res.status(400).json({ message: "Judul wajib diisi" });
  }

  const sql = `
    UPDATE kuis
    SET kategori_id = ?, judul = ?, deskripsi = ?, status = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [kategori_id || null, judul.trim(), deskripsi || "", status || "draf", req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ message: err.message });

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Kuis tidak ditemukan" });
      }

      res.json({ message: "Kuis berhasil diubah" });
    }
  );
});

// Menghapus kuis
router.delete("/:id", (req, res) => {
  db.query(
    "DELETE FROM kuis WHERE id = ?",
    [req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ message: err.message });

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Kuis tidak ditemukan" });
      }

      res.json({ message: "Kuis berhasil dihapus" });
    }
  );
});

module.exports = router;