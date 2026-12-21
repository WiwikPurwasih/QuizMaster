
const express = require("express");
const cors = require("cors");
const db = require("./config/database");

// Import routes
const kategoriRoutes = require("./routes/kategori");
const kuisRoutes = require("./routes/kuis");
const soalRoutes = require("./routes/soal");
const authRoutes = require("./routes/auth");
const kelasRoutes = require("./routes/kelas");

const app = express();
const PORT = 3000;

// ================================
// MIDDLEWARE
// ================================
app.use(cors());
app.use(express.json());

// ================================
// HALAMAN UTAMA
// ================================
app.get("/", (req, res) => {
  res.send("Backend QuizMaster berhasil berjalan!");
});

// ================================
// TES KONEKSI DATABASE
// ================================
app.get("/api/test-db", (req, res) => {
  db.query("SHOW TABLES", (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil tabel database",
        error: err.message,
      });
    }

    res.json({
      message: "Database QuizMaster terhubung!",
      tabel: results,
    });
  });
});

// ================================
// API ROUTES
// ================================
app.use("/api/kategori", kategoriRoutes);
app.use("/api/kuis", kuisRoutes);
app.use("/api/soal", soalRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/kelas", kelasRoutes);
// ================================
// MENJALANKAN SERVER
// ================================
app.listen(PORT, () => {
  console.log(`Server QuizMaster berjalan di http://localhost:${PORT}`);
});
