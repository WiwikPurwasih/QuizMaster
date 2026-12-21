
const express = require("express");
const router = express.Router();
const db = require("../config/database");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// LOGIN GURU
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email dan password wajib diisi"
    });
  }

  const sql = "SELECT id, nama, email, password_hash FROM guru WHERE email = ?";

  db.query(sql, [email], async (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Terjadi kesalahan server"
      });
    }

    if (results.length === 0) {
      return res.status(401).json({
        message: "Email atau password salah"
      });
    }

    const guru = results[0];

    try {
      const cocok = await bcrypt.compare(
        password,
        guru.password_hash
      );

      if (!cocok) {
        return res.status(401).json({
          message: "Email atau password salah"
        });
      }

      const token = jwt.sign(
        {
          id: guru.id,
          email: guru.email
        },
        process.env.JWT_SECRET || "ganti_dengan_secret_acak_yang_panjang",
        { expiresIn: "8h" }
      );

      res.json({
        message: "Login berhasil",
        token,
        guru: {
          id: guru.id,
          nama: guru.nama,
          email: guru.email
        }
      });

    } catch (error) {
      res.status(500).json({
        message: "Gagal memproses login"
      });
    }
  });
});


// REGISTRASI GURU
router.post("/register", (req, res) => {
  const { nama, email, password } = req.body;

  if (!nama || !email || !password) {
    return res.status(400).json({
      message: "Nama, email, dan password wajib diisi"
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: "Password minimal 8 karakter"
    });
  }

  db.query(
    "SELECT id FROM guru WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) {
        return res.status(500).json({
          message: "Gagal memeriksa email"
        });
      }

      if (results.length > 0) {
        return res.status(409).json({
          message: "Email sudah terdaftar"
        });
      }

      try {
        const passwordHash = await bcrypt.hash(password, 10);

        db.query(
          "INSERT INTO guru (nama, email, password_hash) VALUES (?, ?, ?)",
          [nama, email, passwordHash],
          (err, result) => {
            if (err) {
              return res.status(500).json({
                message: "Gagal membuat akun guru"
              });
            }

            res.status(201).json({
              message: "Akun guru berhasil dibuat",
              id: result.insertId
            });
          }
        );
      } catch (error) {
        res.status(500).json({
          message: "Terjadi kesalahan saat membuat akun"
        });
      }
    }
  );
});

module.exports = router;
