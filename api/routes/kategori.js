const express = require("express");
const router = express.Router();
const db = require("../config/database");

// Menampilkan semua kategori
router.get("/", (req, res) => {
  db.query("SELECT * FROM kategori ORDER BY id DESC", (err, results) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }

    res.json(results);
  });
});

// Menambahkan kategori
router.post("/", (req, res) => {
  const { nama } = req.body;

  if (!nama || !nama.trim()) {
    return res.status(400).json({
      message: "Nama kategori wajib diisi",
    });
  }

  db.query(
    "INSERT INTO kategori (nama) VALUES (?)",
    [nama.trim()],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: err.message });
      }

      res.status(201).json({
        message: "Kategori berhasil ditambahkan",
        id: result.insertId,
      });
    },
  );
});

// Mengubah kategori
router.put("/:id", (req, res) => {
  const { nama } = req.body;
  const { id } = req.params;

  if (!nama || !nama.trim()) {
    return res.status(400).json({
      message: "Nama kategori wajib diisi",
    });
  }

  db.query(
    "UPDATE kategori SET nama = ? WHERE id = ?",
    [nama.trim(), id],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Kategori tidak ditemukan",
        });
      }

      res.json({ message: "Kategori berhasil diubah" });
    },
  );
});

// Menghapus kategori
router.delete("/:id", (req, res) => {
  db.query(
    "DELETE FROM kategori WHERE id = ?",
    [req.params.id],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Kategori tidak ditemukan",
        });
      }

      res.json({ message: "Kategori berhasil dihapus" });
    },
  );
});

module.exports = router;
