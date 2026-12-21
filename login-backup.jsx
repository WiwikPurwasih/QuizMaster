import { useMemo, useState, useEffect } from "react";
import "./App.css";

import {
  ambilKategori,
  tambahKategori as simpanKategoriAPI,
  hapusKategori as hapusKategoriAPI,
} from "./api/kategori";

const API_URL = "http://localhost:3000";

// =========================
// HALAMAN LOGIN
// =========================
function HalamanLogin({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Email atau password salah.");
      }

      if (!data.token || !data.guru) {
        throw new Error("Data login tidak lengkap.");
      }

      onLogin(data);
    } catch (error) {
      alert(error.message || "Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">≡ƒî╕</div>
        <h1>QuizMaster</h1>
        <p>Selamat datang! Silakan login menggunakan akun guru.</p>

        <form className="question-form" onSubmit={handleSubmit}>
          <label>Email</label>
          <input
            type="email"
            placeholder="Masukkan email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Masukkan password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Memproses..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

// =========================
// APLIKASI UTAMA
// =========================
function App() {
  // AUTENTIKASI
  const [token, setToken] = useState(
    () => localStorage.getItem("quizmaster_token") || "",
  );

  const [guru, setGuru] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("quizmaster_guru") || "null");
    } catch {
      return null;
    }
  });

  const [loadingKelas, setLoadingKelas] = useState(false);
  const [errorKelas, setErrorKelas] = useState("");

  const handleLogin = (data) => {
    localStorage.setItem("quizmaster_token", data.token);
    localStorage.setItem("quizmaster_guru", JSON.stringify(data.guru));

    setToken(data.token);
    setGuru(data.guru);
  };

  const handleLogout = () => {
    if (!window.confirm("Yakin ingin keluar dari QuizMaster?")) return;

    localStorage.removeItem("quizmaster_token");
    localStorage.removeItem("quizmaster_guru");

    setToken("");
    setGuru(null);
    setKelas([]);
    setKelasAktif(null);
    setHalaman("dashboard");
  };

  // MENU
  const [halaman, setHalaman] = useState("dashboard");

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "≡ƒÅá" },
    { id: "bank", label: "Bank Soal", icon: "≡ƒôÜ" },
    { id: "kategori", label: "Kategori", icon: "≡ƒôé" },
    { id: "kelas", label: "Kelas & Siswa", icon: "≡ƒæ⌐ΓÇì≡ƒÄô" },
    { id: "sesi", label: "Sesi Game", icon: "≡ƒÄ«" },
    { id: "buat", label: "Buat Kuis", icon: "≡ƒô¥" },
    { id: "laporan", label: "Laporan", icon: "≡ƒôè" },
    { id: "pengaturan", label: "Pengaturan", icon: "ΓÜÖ∩╕Å" },
  ];

  // BANK SOAL
  const [soal, setSoal] = useState([]);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    kategori: "Informatika",
    pertanyaan: "",
    a: "",
    b: "",
    c: "",
    d: "",
    benar: "a",
  });

  // KATEGORI
  const [kategori, setKategori] = useState([]);

  useEffect(() => {
    if (!token) return;

    const muatKategori = async () => {
      try {
        const data = await ambilKategori();
        setKategori(data);
      } catch (error) {
        console.error("Gagal memuat kategori:", error);
      }
    };

    muatKategori();
  }, [token]);

  // KELAS DAN SISWA
  const [kelas, setKelas] = useState([]);
  const [siswa, setSiswa] = useState([]);
  const [kelasAktif, setKelasAktif] = useState(null);

  useEffect(() => {
    if (!token) return;

    let masihAktif = true;

    const muatKelas = async () => {
      setLoadingKelas(true);
      setErrorKelas("");

      try {
        const response = await fetch(`${API_URL}/api/kelas`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("quizmaster_token");
          localStorage.removeItem("quizmaster_guru");

          if (masihAktif) {
            setToken("");
            setGuru(null);
            setKelas([]);
            setKelasAktif(null);
          }

          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Gagal memuat kelas.");
        }

        const kelasDatabase = data.map((item) => ({
          id: item.id,
          nama: item.nama,
          tingkat: item.tahun_ajaran || "-",
          kode: item.kode_gabung || "-",
        }));

        if (masihAktif) {
          setKelas(kelasDatabase);
          setKelasAktif(kelasDatabase[0]?.id ?? null);
        }
      } catch (error) {
        if (masihAktif) {
          setErrorKelas(error.message);
        }
      } finally {
        if (masihAktif) {
          setLoadingKelas(false);
        }
      }
    };

    muatKelas();

    return () => {
      masihAktif = false;
    };
  }, [token]);

  // SESI GAME
  const [sesiGame, setSesiGame] = useState([
    {
      id: 1,
      nama: "Kuis Informatika Seru",
      kategori: "Informatika",
      pemain: 12,
      status: "Berlangsung",
    },
    {
      id: 2,
      nama: "Tantangan Matematika",
      kategori: "Matematika",
      pemain: 20,
      status: "Selesai",
    },
    {
      id: 3,
      nama: "Kuis Pengetahuan Umum",
      kategori: "Pengetahuan Umum",
      pemain: 0,
      status: "Terjadwal",
    },
  ]);

  // BUAT KUIS
  const [daftarKuis, setDaftarKuis] = useState([]);
  const [soalTerpilih, setSoalTerpilih] = useState([]);

  const [formKuis, setFormKuis] = useState({
    nama: "",
    kategori: "Informatika",
    durasi: 15,
  });

  // PENGATURAN
  const [pengaturan, setPengaturan] = useState({
    namaAdmin: "Quiz Admin",
    emailAdmin: "admin@quizmaster.id",
    namaSekolah: "SMA Negeri 1 Indonesia",
    durasiDefault: 15,
    kkm: 75,
    acakSoal: true,
    tampilkanKunci: true,
  });

  // DATA CONTOH LAPORAN
  const [hasilKuis] = useState([
    {
      id: 1,
      nama: "Rara Anggraini",
      kelas: "XI IPA 2",
      kuis: "Kuis Informatika Seru",
      nilai: 90,
      benar: 9,
      total: 10,
      tanggal: "2026-12-01",
    },
    {
      id: 2,
      nama: "Dimas Saputra",
      kelas: "XI IPA 2",
      kuis: "Kuis Informatika Seru",
      nilai: 80,
      benar: 8,
      total: 10,
      tanggal: "2026-12-01",
    },
    {
      id: 3,
      nama: "Salsabila Putri",
      kelas: "XI IPA 2",
      kuis: "Tantangan Matematika",
      nilai: 70,
      benar: 7,
      total: 10,
      tanggal: "2026-12-01",
    },
    {
      id: 4,
      nama: "Fajar Ramadhan",
      kelas: "XI IPA 2",
      kuis: "Kuis Informatika Seru",
      nilai: 60,
      benar: 6,
      total: 10,
      tanggal: "2026-12-02",
    },
    {
      id: 5,
      nama: "Andi Pratama",
      kelas: "X IPA 1",
      kuis: "Tantangan Matematika",
      nilai: 100,
      benar: 10,
      total: 10,
      tanggal: "2026-12-02",
    },
  ]);

  const [filterKelas, setFilterKelas] = useState("Semua Kelas");
  const [filterKuis, setFilterKuis] = useState("Semua Kuis");

  // PERHITUNGAN DATA
  const kelasDipilih = kelas.find((item) => item.id === kelasAktif);

  const siswaKelas = siswa.filter(
    (item) => item.kelasId === kelasAktif,
  );

  const laporanTampil = useMemo(() => {
    return hasilKuis.filter(
      (item) =>
        (filterKelas === "Semua Kelas" || item.kelas === filterKelas) &&
        (filterKuis === "Semua Kuis" || item.kuis === filterKuis),
    );
  }, [hasilKuis, filterKelas, filterKuis]);

  const rataRata = laporanTampil.length
    ? Math.round(
        laporanTampil.reduce((total, item) => total + item.nilai, 0) /
          laporanTampil.length,
      )
    : 0;

  const nilaiTertinggi = laporanTampil.length
    ? Math.max(...laporanTampil.map((item) => item.nilai))
    : 0;

  const jumlahLulus = laporanTampil.filter(
    (item) => item.nilai >= pengaturan.kkm,
  ).length;

  const jumlahTidakLulus = laporanTampil.length - jumlahLulus;

  const judulHalaman =
    menuItems.find((item) => item.id === halaman)?.label || "Dashboard";

  const inisialAdmin = (guru?.nama || "Guru")
    .split(" ")
    .map((kata) => kata[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  // =========================
  // FUNGSI BANK SOAL
  // =========================
  const simpanSoal = (e) => {
    e.preventDefault();

    if (editId !== null) {
      setSoal(
        soal.map((item) =>
          item.id === editId ? { ...form, id: editId } : item,
        ),
      );
      alert("Soal berhasil diperbarui!");
    } else {
      setSoal([...soal, { ...form, id: Date.now() }]);
      alert("Soal berhasil ditambahkan!");
    }

    setForm({
      kategori: "Informatika",
      pertanyaan: "",
      a: "",
      b: "",
      c: "",
      d: "",
      benar: "a",
    });

    setEditId(null);
    setHalaman("bank");
  };

  const editSoal = (item) => {
    setForm({ ...item });
    setEditId(item.id);
    setHalaman("tambah");
  };

  const hapusSoal = (id) => {
    if (window.confirm("Yakin ingin menghapus soal ini?")) {
      setSoal(soal.filter((item) => item.id !== id));
      setSoalTerpilih(soalTerpilih.filter((item) => item !== id));
    }
  };

  // =========================
  // FUNGSI KATEGORI
  // =========================
  const tambahKategori = async () => {
    const nama = window.prompt("Masukkan nama kategori baru:");

    if (!nama || !nama.trim()) return;

    if (
      kategori.some(
        (item) => item.nama.toLowerCase() === nama.trim().toLowerCase(),
      )
    ) {
      alert("Kategori sudah tersedia!");
      return;
    }

    try {
      await simpanKategoriAPI(nama.trim());
      const data = await ambilKategori();
      setKategori(data);
      alert("Kategori berhasil ditambahkan!");
    } catch (error) {
      alert(error.message);
    }
  };

  const hapusKategori = async (item) => {
    if (!window.confirm(`Hapus kategori ${item.nama}?`)) return;

    try {
      await hapusKategoriAPI(item.id);
      setKategori(kategori.filter((data) => data.id !== item.id));
      alert("Kategori berhasil dihapus!");
    } catch (error) {
      alert(error.message);
    }
  };

 
  // =========================
  // FUNGSI KELAS DAN SISWA
  // =========================

  const tambahKelas = async () => {
    const nama = window.prompt("Masukkan nama kelas:");
    if (!nama || !nama.trim()) return;

    const tahunAjaran = window.prompt(
      "Masukkan tahun ajaran (contoh: 2026/2027):"
    );
    if (!tahunAjaran || !tahunAjaran.trim()) return;

    try {
      const response = await fetch(`${API_URL}/api/kelas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nama: nama.trim(),
          tahun_ajaran: tahunAjaran.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal menambahkan kelas.");
      }

      const responseKelas = await fetch(`${API_URL}/api/kelas`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const dataKelas = await responseKelas.json();

      if (!responseKelas.ok) {
        throw new Error("Gagal memuat ulang daftar kelas.");
      }

      const kelasDatabase = dataKelas.map((item) => ({
        id: item.id,
        nama: item.nama,
        tingkat: item.tahun_ajaran || "-",
        kode: item.kode_gabung || "-",
      }));

      setKelas(kelasDatabase);
      setKelasAktif(data.kelas.id);

      alert("Kelas berhasil ditambahkan!");
    } catch (error) {
      alert(error.message);
    }
  };

  const hapusKelas = async () => {
    if (!kelasAktif) {
      alert("Pilih kelas terlebih dahulu!");
      return;
    }

    if (!window.confirm("Yakin ingin menghapus kelas ini?")) return;

    alert("API hapus kelas belum dibuat. Data kelas belum dihapus.");
  };

  const tambahSiswa = () => {
    if (!kelasAktif) {
      alert("Pilih kelas terlebih dahulu!");
      return;
    }

    const nama = window.prompt("Masukkan nama siswa:");
    if (!nama || !nama.trim()) return;

    const nis = window.prompt("Masukkan NIS siswa:");
    if (!nis || !nis.trim()) return;

    if (siswa.some((item) => item.nis === nis.trim())) {
      alert("NIS sudah digunakan!");
      return;
    }

    setSiswa((sebelumnya) => [
      ...sebelumnya,
      {
        id: Date.now(),
        nama: nama.trim(),
        nis: nis.trim(),
        kelasId: kelasAktif,
      },
    ]);

    alert("Siswa berhasil ditambahkan!");
  };

  const hapusSiswa = (id) => {
    if (window.confirm("Yakin ingin menghapus siswa ini?")) {
      setSiswa((sebelumnya) =>
        sebelumnya.filter((item) => item.id !== id)
      );
    }
  };


  // =========================
  // FUNGSI SESI GAME
  // =========================
  const ubahStatus = (id) => {
    setSesiGame(
      sesiGame.map((item) =>
        item.id === id
          ? {
              ...item,
              status:
                item.status === "Berlangsung" ? "Selesai" : "Berlangsung",
            }
          : item,
      ),
    );
  };

  // =========================
  // FUNGSI BUAT KUIS
  // =========================
  const pilihSoal = (id) => {
    setSoalTerpilih((sebelumnya) =>
      sebelumnya.includes(id)
        ? sebelumnya.filter((item) => item !== id)
        : [...sebelumnya, id],
    );
  };

  const simpanKuis = (e) => {
    e.preventDefault();

    if (soalTerpilih.length === 0) {
      alert("Pilih minimal satu soal!");
      return;
    }

    const kuisBaru = {
      id: Date.now(),
      nama: formKuis.nama,
      kategori: formKuis.kategori,
      durasi: formKuis.durasi,
      jumlahSoal: soalTerpilih.length,
      soal: [...soalTerpilih],
    };

    setDaftarKuis([...daftarKuis, kuisBaru]);

    setSesiGame([
      ...sesiGame,
      {
        id: Date.now() + 1,
        nama: formKuis.nama,
        kategori: formKuis.kategori,
        pemain: 0,
        status: "Terjadwal",
      },
    ]);

    setFormKuis({
      nama: "",
      kategori: "Informatika",
      durasi: pengaturan.durasiDefault,
    });

    setSoalTerpilih([]);
    alert("Kuis berhasil dibuat!");
  };

  const hapusKuis = (id) => {
    if (window.confirm("Yakin ingin menghapus kuis ini?")) {
      setDaftarKuis(daftarKuis.filter((item) => item.id !== id));
    }
  };

  // =========================
  // FUNGSI LAPORAN
  // =========================
  const eksporCSV = () => {
    const header = [
      "Nama Siswa",
      "Kelas",
      "Nama Kuis",
      "Nilai",
      "Jawaban Benar",
      "Total Soal",
      "Tanggal",
    ];

    const rows = laporanTampil.map((item) => [
      item.nama,
      item.kelas,
      item.kuis,
      item.nilai,
      item.benar,
      item.total,
      item.tanggal,
    ]);

    const csv = [header, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "laporan-quizmaster.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  // =========================
  // FUNGSI PENGATURAN
  // =========================
  const simpanPengaturan = (e) => {
    e.preventDefault();

    setFormKuis({
      ...formKuis,
      durasi: pengaturan.durasiDefault,
    });

    alert("Pengaturan berhasil disimpan! ≡ƒÆù");
  };

  const resetPengaturan = () => {
    if (window.confirm("Kembalikan pengaturan ke setelan awal?")) {
      const defaultData = {
        namaAdmin: "Quiz Admin",
        emailAdmin: "admin@quizmaster.id",
        namaSekolah: "SMA Negeri 1 Indonesia",
        durasiDefault: 15,
        kkm: 75,
        acakSoal: true,
        tampilkanKunci: true,
      };

      setPengaturan(defaultData);

      setFormKuis({
        ...formKuis,
        durasi: defaultData.durasiDefault,
      });
    }
  };

  // BELUM LOGIN: TAMPILKAN LOGIN
  if (!token || !guru) {
    return <HalamanLogin onLogin={handleLogin} />;
  }

  // =========================
  // TAMPILAN UTAMA
  // =========================
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">≡ƒî╕</span>
          <h2>QuizMaster</h2>
        </div>

        <p className="menu-title">MENU UTAMA</p>

        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`menu-item ${halaman === item.id ? "active" : ""}`}
            onClick={() => setHalaman(item.id)}
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="user-avatar">{inisialAdmin}</div>
          <div>
            <strong>{guru.nama}</strong>
            <small>Guru</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>{judulHalaman}</h2>
            <p>Selamat datang kembali di QuizMaster!</p>
          </div>

          <div className="admin-profile">
            <span>≡ƒî╖</span>
            <strong>{guru.nama}</strong>
            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        {/* DASHBOARD */}
        {halaman === "dashboard" && (
          <section>
            <div className="welcome-card">
              <div>
                <h1>Halo, {guru.nama}! ≡ƒæï</h1>
                <p>
                  Kelola kuis pendidikan dan pantau aktivitas belajar dengan
                  mudah.
                </p>
                <button onClick={() => setHalaman("buat")}>
                  Mulai Buat Kuis
                </button>
              </div>
              <span className="welcome-emoji">≡ƒôÜ</span>
            </div>

            <h3 className="section-title">Ringkasan Dashboard</h3>

            <section className="stats">
              <div className="stat-card pink">
                <span>≡ƒôÜ</span>
                <p>Total Soal</p>
                <h2>{soal.length}</h2>
              </div>

              <div className="stat-card purple">
                <span>≡ƒôé</span>
                <p>Total Kategori</p>
                <h2>{kategori.length}</h2>
              </div>

              <div className="stat-card peach">
                <span>≡ƒÄ«</span>
                <p>Total Sesi Game</p>
                <h2>{sesiGame.length}</h2>
              </div>

              <div className="stat-card blue">
                <span>≡ƒæ⌐ΓÇì≡ƒÄô</span>
                <p>Total Pemain</p>
                <h2>
                  {sesiGame.reduce((total, sesi) => total + sesi.pemain, 0)}
                </h2>
              </div>
            </section>

            <div className="content-card">
              <div className="card-heading">
                <div>
                  <h3>Aktivitas Terbaru</h3>
                  <p>Informasi aktivitas di QuizMaster.</p>
                </div>
                <span>Γ£¿</span>
              </div>

              <div className="activity">
                <span className="activity-icon">≡ƒôÜ</span>
                <div>
                  <strong>Bank Soal</strong>
                  <p>{soal.length} soal tersedia saat ini.</p>
                </div>
              </div>

              <div className="activity">
                <span className="activity-icon">≡ƒÄ«</span>
                <div>
                  <strong>Sesi Game</strong>
                  <p>{sesiGame.length} sesi game tercatat.</p>
                </div>
              </div>

              <div className="activity">
                <span className="activity-icon">≡ƒæ⌐ΓÇì≡ƒÄô</span>
                <div>
                  <strong>Data Siswa</strong>
                  <p>{siswa.length} siswa terdaftar.</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAMBAH SOAL */}
        {halaman === "tambah" && (
          <section>
            <div className="content-card">
              <div className="card-heading">
                <div>
                  <h3>{editId ? "Edit Soal" : "Tambah Soal Baru"}</h3>
                  <p>Lengkapi pertanyaan dan pilihan jawaban.</p>
                </div>
                <span>≡ƒô¥</span>
              </div>

              <form className="question-form" onSubmit={simpanSoal}>
                <label>Kategori</label>
                <select
                  value={form.kategori}
                  onChange={(e) =>
                    setForm({ ...form, kategori: e.target.value })
                  }
                  required
                >
                  {kategori.map((item) => (
                    <option key={item.id} value={item.nama}>
                      {item.nama}
                    </option>
                  ))}
                </select>

                <label>Pertanyaan</label>
                <textarea
                  value={form.pertanyaan}
                  onChange={(e) =>
                    setForm({ ...form, pertanyaan: e.target.value })
                  }
                  placeholder="Masukkan pertanyaan..."
                  required
                />

                {["a", "b", "c", "d"].map((opsi) => (
                  <div key={opsi}>
                    <label>Pilihan {opsi.toUpperCase()}</label>
                    <input
                      value={form[opsi]}
                      onChange={(e) =>
                        setForm({ ...form, [opsi]: e.target.value })
                      }
                      placeholder={`Masukkan pilihan ${opsi.toUpperCase()}`}
                      required
                    />
                  </div>
                ))}

                <label>Jawaban Benar</label>
                <select
                  value={form.benar}
                  onChange={(e) => setForm({ ...form, benar: e.target.value })}
                >
                  {["a", "b", "c", "d"].map((opsi) => (
                    <option key={opsi} value={opsi}>
                      {opsi.toUpperCase()}
                    </option>
                  ))}
                </select>

                <div className="form-actions">
                  <button type="submit">
                    {editId ? "Simpan Perubahan" : "Simpan Soal"}
                  </button>

                  <button
                    type="button"
                    className="cancel-button"
                    onClick={() => {
                      setEditId(null);
                      setForm({
                        kategori: "Informatika",
                        pertanyaan: "",
                        a: "",
                        b: "",
                        c: "",
                        d: "",
                        benar: "a",
                      });
                      setHalaman("bank");
                    }}
                  >
                    Batal
                  </button>
                </div>
              </form>
            </div>
          </section>
        )}

        {/* BANK SOAL */}
        {halaman === "bank" && (
          <section>
            <div className="content-card">
              <div className="card-heading">
                <div>
                  <h3>Bank Soal</h3>
                  <p>Daftar pertanyaan yang sudah dibuat.</p>
                </div>
                <button onClick={() => setHalaman("tambah")}>
                  + Tambah Soal
                </button>
              </div>

              {soal.length === 0 ? (
                <p className="empty-note">
                  Belum ada soal. Silakan tambah soal.
                </p>
              ) : (
                <div className="question-list">
                  {soal.map((item, index) => (
                    <div className="question-item" key={item.id}>
                      <div>
                        <span className="question-number">
                          Soal {index + 1}
                        </span>
                        <h3>{item.pertanyaan}</h3>
                        <small>Kategori: {item.kategori}</small>
                        <p>A. {item.a}</p>
                        <p>B. {item.b}</p>
                        <p>C. {item.c}</p>
                        <p>D. {item.d}</p>
                        <strong>Jawaban: {item.benar.toUpperCase()}</strong>
                      </div>

                      <div className="form-actions">
                        <button onClick={() => editSoal(item)}>Edit</button>
                        <button
                          className="cancel-button"
                          onClick={() => hapusSoal(item.id)}
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* KATEGORI */}
        {halaman === "kategori" && (
          <section>
            <div className="content-card">
              <div className="card-heading">
                <div>
                  <h3>Kategori Soal</h3>
                  <p>Kelola kategori pertanyaan kuis.</p>
                </div>
                <button onClick={tambahKategori}>+ Tambah Kategori</button>
              </div>

              <div className="category-grid">
                {kategori.map((item) => (
                  <div className="content-card" key={item.id}>
                    <span>≡ƒôÜ</span>
                    <h3>{item.nama}</h3>
                    <button
                      className="cancel-button"
                      onClick={() => hapusKategori(item)}
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* KELAS DAN SISWA */}
        {halaman === "kelas" && (
          <section className="class-page">
            <div className="class-page-heading">
              <h1>Kelas & Siswa</h1>
              <p>Kelola data kelas dan siswa QuizMaster.</p>
            </div>

            <div className="class-layout">
              <div className="class-list-panel">
                <div className="class-list-heading">
                  <h2>Daftar Kelas</h2>
                  <button onClick={tambahKelas}>+ Tambah</button>
                </div>

                {loadingKelas && <p>Memuat data kelas...</p>}

                {errorKelas && (
                  <p style={{ color: "red" }}>{errorKelas}</p>
                )}

                {!loadingKelas && kelas.length === 0 && (
                  <p className="empty-note">Belum ada kelas untuk akun ini.</p>
                )}

                {kelas.map((item) => (
                  <button
                    key={item.id}
                    className={`class-choice ${
                      kelasAktif === item.id ? "selected" : ""
                    }`}
                    onClick={() => setKelasAktif(item.id)}
                  >
                    <div className="class-choice-top">
                      <strong>{item.nama}</strong>
                      <small>
                        {siswa.filter((s) => s.kelasId === item.id).length}{" "}
                        siswa
                      </small>
                    </div>

                    <span className="class-code">
                      Kode: <b>{item.kode}</b>
                    </span>
                  </button>
                ))}
              </div>

              <div className="class-detail-panel">
                {kelasDipilih ? (
                  <>
                    <div className="class-detail-heading">
                      <h2>{kelasDipilih.nama}</h2>
                      <p>
                        Tahun ajaran:{" "}
                        <strong>{kelasDipilih.tingkat}</strong>
                      </p>
                    </div>

                    <div className="class-actions">
                      <button onClick={tambahSiswa}>+ Tambah Siswa</button>
                      <button
                        className="delete-class-button"
                        onClick={hapusKelas}
                      >
                        Hapus Kelas
                      </button>
                    </div>

                    <div className="student-table-wrap">
                      <table className="student-table">
                        <thead>
                          <tr>
                            <th>No</th>
                            <th>Nama Siswa</th>
                            <th>NIS</th>
                            <th>Aksi</th>
                          </tr>
                        </thead>

                        <tbody>
                          {siswaKelas.length === 0 ? (
                            <tr>
                              <td colSpan="4" className="table-empty">
                                Belum ada siswa di kelas ini.
                              </td>
                            </tr>
                          ) : (
                            siswaKelas.map((item, index) => (
                              <tr key={item.id}>
                                <td>{index + 1}</td>
                                <td className="student-name">{item.nama}</td>
                                <td>{item.nis}</td>
                                <td>
                                  <button
                                    className="student-delete-button"
                                    onClick={() => hapusSiswa(item.id)}
                                  >
                                    Hapus
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    <p className="class-footnote">
                      Jumlah siswa: {siswaKelas.length}
                    </p>
                  </>
                ) : (
                  <p>
                    Belum ada kelas. Silakan tambahkan kelas terlebih dahulu.
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* SESI GAME */}
        {halaman === "sesi" && (
          <section>
            <div className="content-card">
              <div className="card-heading">
                <div>
                  <h3>Sesi Game</h3>
                  <p>Daftar aktivitas permainan kuis.</p>
                </div>
                <span>≡ƒÄ«</span>
              </div>

              {sesiGame.map((item) => (
                <div className="activity" key={item.id}>
                  <span className="activity-icon">≡ƒÄ»</span>

                  <div style={{ flex: 1 }}>
                    <strong>{item.nama}</strong>
                    <p>
                      {item.kategori} ΓÇó {item.pemain} pemain
                    </p>
                    <small>Status: {item.status}</small>
                  </div>

                  <button onClick={() => ubahStatus(item.id)}>
                    {item.status === "Berlangsung" ? "Akhiri" : "Mulai"}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* BUAT KUIS */}
        {halaman === "buat" && (
          <section>
            <div className="content-card">
              <div className="card-heading">
                <div>
                  <h3>Buat Kuis Baru</h3>
                  <p>Tentukan nama kuis dan pilih soal.</p>
                </div>
                <span>≡ƒô¥</span>
              </div>

              <form className="question-form" onSubmit={simpanKuis}>
                <label>Nama Kuis</label>
                <input
                  value={formKuis.nama}
                  onChange={(e) =>
                    setFormKuis({ ...formKuis, nama: e.target.value })
                  }
                  placeholder="Masukkan nama kuis"
                  required
                />

                <label>Kategori</label>
                <select
                  value={formKuis.kategori}
                  onChange={(e) =>
                    setFormKuis({ ...formKuis, kategori: e.target.value })
                  }
                >
                  {kategori.map((item) => (
                    <option key={item.id} value={item.nama}>
                      {item.nama}
                    </option>
                  ))}
                </select>

                <label>Durasi (menit)</label>
                <input
                  type="number"
                  min="1"
                  value={formKuis.durasi}
                  onChange={(e) =>
                    setFormKuis({ ...formKuis, durasi: e.target.value })
                  }
                  required
                />

                <h3>Pilih Soal</h3>

                {soal.length === 0 ? (
                  <p className="empty-note">
                    Belum ada soal. Tambahkan soal terlebih dahulu.
                  </p>
                ) : (
                  soal.map((item) => (
                    <label
                      className="question-item quiz-select-item"
                      key={item.id}
                    >
                      <input
                        type="checkbox"
                        checked={soalTerpilih.includes(item.id)}
                        onChange={() => pilihSoal(item.id)}
                      />
                      <span>{item.pertanyaan}</span>
                    </label>
                  ))
                )}

                <p className="selected-count">
                  {soalTerpilih.length} soal dipilih
                </p>

                <button type="submit" disabled={soal.length === 0}>
                  Simpan Kuis
                </button>
              </form>
            </div>

            <div className="content-card">
              <h3>Kuis yang Dibuat</h3>

              {daftarKuis.length === 0 ? (
                <p className="empty-note">Belum ada kuis yang dibuat.</p>
              ) : (
                daftarKuis.map((item) => (
                  <div className="activity" key={item.id}>
                    <span className="activity-icon">≡ƒô¥</span>

                    <div style={{ flex: 1 }}>
                      <strong>{item.nama}</strong>
                      <p>
                        {item.kategori} ΓÇó {item.jumlahSoal} soal ΓÇó{" "}
                        {item.durasi} menit
                      </p>
                    </div>

                    <button
                      className="cancel-button"
                      onClick={() => hapusKuis(item.id)}
                    >
                      Hapus
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* LAPORAN */}
        {halaman === "laporan" && (
          <section className="report-page">
            <div className="report-header">
              <div>
                <h1>Laporan Hasil Kuis</h1>
                <p>Ringkasan nilai dan hasil pengerjaan kuis siswa.</p>
                <span className="report-demo-note">
                  Data contoh untuk tampilan laporan.
                </span>
              </div>

              <div className="report-export">
                <button className="report-excel" onClick={eksporCSV}>
                  Γåô Export CSV
                </button>

                <button className="report-pdf" onClick={() => window.print()}>
                  ≡ƒû¿ Cetak
                </button>
              </div>
            </div>

            <div className="report-filters">
              <label>
                Filter Kelas
                <select
                  value={filterKelas}
                  onChange={(e) => setFilterKelas(e.target.value)}
                >
                  <option value="Semua Kelas">Semua Kelas</option>
                  {[...new Set(hasilKuis.map((item) => item.kelas))].map(
                    (item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ),
                  )}
                </select>
              </label>

              <label>
                Filter Kuis
                <select
                  value={filterKuis}
                  onChange={(e) => setFilterKuis(e.target.value)}
                >
                  <option value="Semua Kuis">Semua Kuis</option>
                  {[...new Set(hasilKuis.map((item) => item.kuis))].map(
                    (item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ),
                  )}
                </select>
              </label>
            </div>

            <div className="report-stats">
              <article>
                <span>Total Peserta</span>
                <strong>{laporanTampil.length}</strong>
                <small>Peserta kuis</small>
              </article>

              <article>
                <span>Rata-rata Nilai</span>
                <strong>{rataRata}</strong>
                <small>Nilai rata-rata</small>
              </article>

              <article>
                <span>Nilai Tertinggi</span>
                <strong>{nilaiTertinggi}</strong>
                <small>Nilai terbaik</small>
              </article>

              <article>
                <span>Jumlah Lulus</span>
                <strong>{jumlahLulus}</strong>
                <small className="report-good">
                  Nilai minimal {pengaturan.kkm}
                </small>
              </article>
            </div>

            <div className="report-content-grid">
              <div className="report-panel">
                <h2>Grafik Nilai Siswa</h2>
                <p>Perbandingan nilai setiap peserta kuis.</p>

                {laporanTampil.length === 0 ? (
                  <p>Tidak ada data laporan.</p>
                ) : (
                  <div className="bloom-chart">
                    {laporanTampil.map((item) => (
                      <div className="bloom-column" key={item.id}>
                        <strong>{item.nilai}</strong>

                        <div
                          className={`bloom-bar ${
                            item.nilai < pengaturan.kkm ? "low" : ""
                          }`}
                          style={{ height: `${item.nilai}%` }}
                        />

                        <span>{item.nama.split(" ")[0]}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="report-recommendation">
                  <strong>Ringkasan:</strong> {jumlahLulus} siswa lulus dan{" "}
                  {jumlahTidakLulus} siswa belum lulus.
                </div>
              </div>

              <div className="report-panel attention-panel">
                <h2>Ringkasan Kelulusan</h2>
                <p>Hasil berdasarkan nilai minimal {pengaturan.kkm}.</p>

                <div className="attention-student">
                  <div className="attention-avatar">Γ£ô</div>
                  <div>
                    <strong>Siswa Lulus</strong>
                    <p>Nilai {pengaturan.kkm} sampai 100</p>
                  </div>
                  <b>{jumlahLulus}</b>
                </div>

                <div className="attention-student">
                  <div className="attention-avatar">!</div>
                  <div>
                    <strong>Belum Lulus</strong>
                    <p>Nilai di bawah {pengaturan.kkm}</p>
                  </div>
                  <b>{jumlahTidakLulus}</b>
                </div>
              </div>
            </div>

            <div className="report-panel" style={{ marginTop: "22px" }}>
              <h2>Detail Hasil Kuis</h2>

              <div className="student-table-wrap">
                <table className="student-table">
                  <thead>
                    <tr>
                      <th>No</th>
                      <th>Nama Siswa</th>
                      <th>Kelas</th>
                      <th>Nama Kuis</th>
                      <th>Nilai</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {laporanTampil.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="table-empty">
                          Tidak ada data laporan.
                        </td>
                      </tr>
                    ) : (
                      laporanTampil.map((item, index) => (
                        <tr key={item.id}>
                          <td>{index + 1}</td>
                          <td className="student-name">{item.nama}</td>
                          <td>{item.kelas}</td>
                          <td>{item.kuis}</td>
                          <td>{item.nilai}</td>
                          <td>
                            <span
                              className={
                                item.nilai >= pengaturan.kkm
                                  ? "account-active"
                                  : "account-pending"
                              }
                            >
                              {item.nilai >= pengaturan.kkm
                                ? "Lulus"
                                : "Belum Lulus"}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* PENGATURAN */}
        {halaman === "pengaturan" && (
          <section>
            <div className="content-card">
              <div className="card-heading">
                <div>
                  <h3>Profil Administrator</h3>
                  <p>Atur identitas akun pengelola QuizMaster.</p>
                </div>
                <span>≡ƒæ⌐≡ƒÅ╗ΓÇì≡ƒÆ╗</span>
              </div>

              <form className="question-form" onSubmit={simpanPengaturan}>
                <label>Nama Admin</label>
                <input
                  type="text"
                  value={pengaturan.namaAdmin}
                  onChange={(e) =>
                    setPengaturan({
                      ...pengaturan,
                      namaAdmin: e.target.value,
                    })
                  }
                  placeholder="Masukkan nama admin"
                  required
                />

                <label>Email Admin</label>
                <input
                  type="email"
                  value={pengaturan.emailAdmin}
                  onChange={(e) =>
                    setPengaturan({
                      ...pengaturan,
                      emailAdmin: e.target.value,
                    })
                  }
                  placeholder="Masukkan email admin"
                  required
                />

                <label>Nama Sekolah / Instansi</label>
                <input
                  type="text"
                  value={pengaturan.namaSekolah}
                  onChange={(e) =>
                    setPengaturan({
                      ...pengaturan,
                      namaSekolah: e.target.value,
                    })
                  }
                  placeholder="Masukkan nama sekolah"
                  required
                />

                <h3 className="section-title">
                  Konfigurasi Kuis & Kelulusan
                </h3>

                <label>Durasi Default Kuis (menit)</label>
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={pengaturan.durasiDefault}
                  onChange={(e) =>
                    setPengaturan({
                      ...pengaturan,
                      durasiDefault: Number(e.target.value),
                    })
                  }
                  required
                />

                <label>Batas Nilai Minimum Kelulusan / KKM (0 - 100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={pengaturan.kkm}
                  onChange={(e) =>
                    setPengaturan({
                      ...pengaturan,
                      kkm: Number(e.target.value),
                    })
                  }
                  required
                />

                <h3 className="section-title">Preferensi Permainan</h3>

                <label className="question-item quiz-select-item">
                  <input
                    type="checkbox"
                    checked={pengaturan.acakSoal}
                    onChange={(e) =>
                      setPengaturan({
                        ...pengaturan,
                        acakSoal: e.target.checked,
                      })
                    }
                  />
                  <span>
                    Acak urutan soal otomatis saat sesi game dimulai
                  </span>
                </label>

                <label className="question-item quiz-select-item">
                  <input
                    type="checkbox"
                    checked={pengaturan.tampilkanKunci}
                    onChange={(e) =>
                      setPengaturan({
                        ...pengaturan,
                        tampilkanKunci: e.target.checked,
                      })
                    }
                  />
                  <span>
                    Tampilkan kunci jawaban setelah siswa menyelesaikan kuis
                  </span>
                </label>

                <div className="form-actions">
                  <button type="submit">Simpan Pengaturan</button>

                  <button
                    type="button"
                    className="cancel-button"
                    onClick={resetPengaturan}
                  >
                    Reset Default
                  </button>
                </div>
              </form>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
