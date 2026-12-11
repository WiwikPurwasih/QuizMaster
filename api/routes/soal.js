
const express = require("express");
const router = express.Router();
const db = require("../config/database");

// Menggunakan koneksi MySQL berbasis Promise
const conn = db.promise();

// Validasi pilihan jawaban
function validasiOpsi(opsi) {
  if (!Array.isArray(opsi) || opsi.length < 2 || opsi.length > 4) {
    return "Pilihan jawaban harus berjumlah 2 sampai 4.";
  }

  if (opsi.some((item) => !item.teks || !item.teks.trim())) {
    return "Semua pilihan jawaban harus diisi.";
  }

  if (opsi.filter((item) => item.is_kunci === true).length !== 1) {
    return "Harus ada tepat satu jawaban benar.";
  }

  return null;
}

// GET: Menampilkan semua soal berdasarkan kuis
router.get("/", async (req, res) => {
  try {
    let sql = `
      SELECT
        soal.id,
        soal.kuis_id,
        soal.teks,
        soal.tipe,
        soal.tingkat_kesulitan,
        soal.durasi_detik,
        opsi.id AS opsi_id,
        opsi.huruf,
        opsi.teks AS teks_opsi,
        opsi.is_kunci
      FROM soal
      LEFT JOIN opsi ON soal.id = opsi.soal_id
    `;

    const params = [];

    if (req.query.kuis_id) {
      sql += " WHERE soal.kuis_id = ?";
      params.push(req.query.kuis_id);
    }

    sql += " ORDER BY soal.id DESC, opsi.id ASC";

    const [rows] = await conn.query(sql, params);

    const data = {};

    rows.forEach((row) => {
      if (!data[row.id]) {
        data[row.id] = {
          id: row.id,
          kuis_id: row.kuis_id,
          teks: row.teks,
          tipe: row.tipe,
          tingkat_kesulitan: row.tingkat_kesulitan,
          durasi_detik: row.durasi_detik,
          opsi: []
        };
      }

      if (row.opsi_id) {
        data[row.id].opsi.push({
          id: row.opsi_id,
          huruf: row.huruf,
          teks: row.teks_opsi,
          is_kunci: Boolean(row.is_kunci)
        });
      }
    });

    res.json(Object.values(data));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Menambahkan soal dan pilihan jawaban
router.post("/", async (req, res) => {
  const {
    kuis_id,
    teks,
    tipe,
    tingkat_kesulitan,
    durasi_detik,
    opsi
  } = req.body;

  if (!kuis_id || !teks || !teks.trim()) {
    return res.status(400).json({
      message: "Kuis dan pertanyaan wajib diisi."
    });
  }

  if (tipe && tipe !== "pilihan_ganda") {
    return res.status(400).json({
      message: "Saat ini API ini menerima soal pilihan ganda."
    });
  }

  const errorOpsi = validasiOpsi(opsi);

  if (errorOpsi) {
    return res.status(400).json({ message: errorOpsi });
  }

  let transaction;

  try {
    await conn.beginTransaction();
    transaction = true;

    const [result] = await conn.execute(
      `INSERT INTO soal
       (kuis_id, tipe, teks, tingkat_kesulitan, durasi_detik)
       VALUES (?, 'pilihan_ganda', ?, ?, ?)`,
      [
        kuis_id,
        teks.trim(),
        tingkat_kesulitan || "sedang",
        durasi_detik || 30
      ]
    );

    const soalId = result.insertId;

    for (let i = 0; i < opsi.length; i++) {
      await conn.execute(
        `INSERT INTO opsi (soal_id, huruf, teks, is_kunci)
         VALUES (?, ?, ?, ?)`,
        [
          soalId,
          ["A", "B", "C", "D"][i],
          opsi[i].teks.trim(),
          opsi[i].is_kunci
        ]
      );
    }

    await conn.commit();

    res.status(201).json({
      message: "Soal berhasil ditambahkan.",
      id: soalId
    });
  } catch (error) {
    if (transaction) await conn.rollback();

    res.status(500).json({ message: error.message });
  }
});

// PUT: Mengubah soal dan pilihan jawaban
router.put("/:id", async (req, res) => {
  const {
    teks,
    tingkat_kesulitan,
    durasi_detik,
    opsi
  } = req.body;

  if (!teks || !teks.trim()) {
    return res.status(400).json({
      message: "Pertanyaan wajib diisi."
    });
  }

  const errorOpsi = validasiOpsi(opsi);

  if (errorOpsi) {
    return res.status(400).json({ message: errorOpsi });
  }

  let transaction;

  try {
    await conn.beginTransaction();
    transaction = true;

    const [result] = await conn.execute(
      `UPDATE soal
       SET teks = ?, tingkat_kesulitan = ?, durasi_detik = ?
       WHERE id = ?`,
      [
        teks.trim(),
        tingkat_kesulitan || "sedang",
        durasi_detik || 30,
        req.params.id
      ]
    );

    if (result.affectedRows === 0) {
      await conn.rollback();
      return res.status(404).json({
        message: "Soal tidak ditemukan."
      });
    }

    await conn.execute(
      "DELETE FROM opsi WHERE soal_id = ?",
      [req.params.id]
    );

    for (let i = 0; i < opsi.length; i++) {
      await conn.execute(
        `INSERT INTO opsi (soal_id, huruf, teks, is_kunci)
         VALUES (?, ?, ?, ?)`,
        [
          req.params.id,
          ["A", "B", "C", "D"][i],
          opsi[i].teks.trim(),
          opsi[i].is_kunci
        ]
      );
    }

    await conn.commit();

    res.json({ message: "Soal berhasil diubah." });
  } catch (error) {
    if (transaction) await conn.rollback();

    res.status(500).json({ message: error.message });
  }
});

// DELETE: Menghapus soal
router.delete("/:id", async (req, res) => {
  let transaction;

  try {
    await conn.beginTransaction();
    transaction = true;

    const [result] = await conn.execute(
      "DELETE FROM opsi WHERE soal_id = ?",
      [req.params.id]
    );

    const [soal] = await conn.execute(
      "DELETE FROM soal WHERE id = ?",
      [req.params.id]
    );

    if (soal.affectedRows === 0) {
      await conn.rollback();
      return res.status(404).json({
        message: "Soal tidak ditemukan."
      });
    }

    await conn.commit();

    res.json({ message: "Soal berhasil dihapus." });
  } catch (error) {
    if (transaction) await conn.rollback();

    res.status(500).json({
      message: "Soal tidak dapat dihapus. Mungkin sudah digunakan dalam jawaban peserta.",
      error: error.message
    });
  }
});

module.exports = router;
