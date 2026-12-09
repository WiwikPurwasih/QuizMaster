const express = require("express");
const cors = require("cors");
const db = require("./config/database");
const kategoriRoutes = require("./routes/kategori");

const app = express();

app.use(cors());
app.use(express.json());

// Halaman utama
app.get("/", (req, res) => {
  res.send("Backend QuizMaster berhasil berjalan!");
});

// Tes database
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

// API kategori
app.use("/api/kategori", kategoriRoutes);

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server QuizMaster berjalan di http://localhost:${PORT}`);
});
