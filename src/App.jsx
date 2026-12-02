import { useState } from "react";
import "./App.css";

function App() {
  const [menu, setMenu] = useState("Dashboard");
  const [soal, setSoal] = useState([]);
  const [editId, setEditId] = useState(null);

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

  const [daftarKuis, setDaftarKuis] = useState([]);
  const [formKuis, setFormKuis] = useState({
    nama: "",
    kategori: "Informatika",
    durasi: 15,
  });
  const [soalTerpilih, setSoalTerpilih] = useState([]);

  const [form, setForm] = useState({
    kategori: "Informatika",
    pertanyaan: "",
    a: "",
    b: "",
    c: "",
    d: "",
    benar: "a",
  });

  const menuItems = [
    "Dashboard",
    "Bank Soal",
    "Kategori",
    "Sesi Game",
    "Buat Kuis",
  ];

  const kategori = [
    "Informatika",
    "Matematika",
    "Bahasa Indonesia",
    "Pengetahuan Umum",
  ];

  const ikonMenu = ["🏠", "📚", "📂", "🎮", "📝"];

  const resetForm = () => {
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
  };

  const simpanSoal = (e) => {
    e.preventDefault();

    if (editId !== null) {
      setSoal(
        soal.map((item) =>
          item.id === editId ? { ...form, id: editId } : item,
        ),
      );
      alert("Soal berhasil diperbarui! 💗");
    } else {
      setSoal([...soal, { ...form, id: Date.now() }]);
      alert("Soal berhasil disimpan! 💗");
    }

    resetForm();
    setMenu("Bank Soal");
  };

  const mulaiEdit = (item) => {
    setForm({
      kategori: item.kategori,
      pertanyaan: item.pertanyaan,
      a: item.a,
      b: item.b,
      c: item.c,
      d: item.d,
      benar: item.benar,
    });
    setEditId(item.id);
    setMenu("Tambah Soal");
  };

  const hapusSoal = (id) => {
    if (window.confirm("Yakin ingin menghapus soal ini?")) {
      setSoal(soal.filter((item) => item.id !== id));
      setSoalTerpilih(soalTerpilih.filter((item) => item !== id));
    }
  };

  const ubahStatus = (id) => {
    setSesiGame(
      sesiGame.map((sesi) =>
        sesi.id === id
          ? {
              ...sesi,
              status: sesi.status === "Berlangsung" ? "Selesai" : "Berlangsung",
            }
          : sesi,
      ),
    );
  };

  const tambahSoalBaru = () => {
    resetForm();
    setMenu("Tambah Soal");
  };

  const pilihSoal = (id) => {
    if (soalTerpilih.includes(id)) {
      setSoalTerpilih(soalTerpilih.filter((item) => item !== id));
    } else {
      setSoalTerpilih([...soalTerpilih, id]);
    }
  };

  const simpanKuis = (e) => {
    e.preventDefault();

    if (soalTerpilih.length === 0) {
      alert("Pilih minimal satu soal untuk membuat kuis!");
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

    setFormKuis({
      nama: "",
      kategori: "Informatika",
      durasi: 15,
    });
    setSoalTerpilih([]);

    alert("Kuis berhasil dibuat! 💗");
  };

  const hapusKuis = (id) => {
    if (window.confirm("Yakin ingin menghapus kuis ini?")) {
      setDaftarKuis(daftarKuis.filter((kuis) => kuis.id !== id));
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">🌸</span>
          <h2>QuizMaster</h2>
        </div>

        <p className="menu-title">MENU UTAMA</p>

        {menuItems.map((item, index) => (
          <button
            key={item}
            className={`menu-item ${menu === item ? "active" : ""}`}
            onClick={() => {
              resetForm();
              setMenu(item);
            }}
          >
            {ikonMenu[index]}
            <span>{item}</span>
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="user-avatar">W</div>
          <div>
            <strong>Quiz Admin</strong>
            <small>Administrator</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>{menu === "Tambah Soal" ? "Bank Soal" : menu}</h2>
            <p>Selamat datang di QuizMaster! 💗</p>
          </div>

          <div className="admin-profile">
            <span>🔔</span>
            <span>👩🏻‍💻</span>
          </div>
        </header>

        {menu === "Dashboard" && (
          <>
            <section className="welcome-card">
              <div>
                <h1>Halo, Quiz Admin! 👋</h1>
                <p>
                  Kelola soal dan buat kegiatan belajar menjadi lebih
                  menyenangkan.
                </p>
                <button onClick={tambahSoalBaru}>+ Tambah Soal</button>
              </div>
              <div className="welcome-emoji">📚✨</div>
            </section>

            <h3 className="section-title">Ringkasan Dashboard</h3>

            <section className="stats">
              <div className="stat-card pink">
                <span>📚</span>
                <p>Total Soal</p>
                <h2>{soal.length}</h2>
              </div>

              <div className="stat-card purple">
                <span>📂</span>
                <p>Total Kategori</p>
                <h2>{kategori.length}</h2>
              </div>

              <div className="stat-card peach">
                <span>🎮</span>
                <p>Total Sesi Game</p>
                <h2>{sesiGame.length}</h2>
              </div>

              <div className="stat-card blue">
                <span>👩‍🎓</span>
                <p>Total Pemain</p>
                <h2>
                  {sesiGame.reduce((total, sesi) => total + sesi.pemain, 0)}
                </h2>
              </div>
            </section>

            <section className="content-card">
              <div className="card-heading">
                <div>
                  <h3>Aktivitas Terbaru</h3>
                  <p>Informasi aktivitas QuizMaster</p>
                </div>
                <span>🌷</span>
              </div>

              <div className="activity">
                <span className="activity-icon">➕</span>
                <div>
                  <strong>Selamat datang di QuizMaster</strong>
                  <p>Mulai tambahkan soal pertamamu.</p>
                </div>
              </div>

              <div className="activity">
                <span className="activity-icon">💡</span>
                <div>
                  <strong>Belajar jadi lebih seru!</strong>
                  <p>Buat kuis menarik untuk para pemain.</p>
                </div>
              </div>
            </section>
          </>
        )}

        {menu === "Tambah Soal" && (
          <section className="content-card">
            <h3>{editId !== null ? "Edit Soal ✏️" : "Tambah Soal Baru 🌸"}</h3>
            <p>Masukkan pertanyaan dan pilihan jawaban.</p>

            <form className="question-form" onSubmit={simpanSoal}>
              <label>Kategori Pelajaran</label>
              <select
                value={form.kategori}
                onChange={(e) => setForm({ ...form, kategori: e.target.value })}
              >
                {kategori.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>

              <label>Pertanyaan</label>
              <textarea
                placeholder="Masukkan pertanyaan..."
                value={form.pertanyaan}
                onChange={(e) =>
                  setForm({ ...form, pertanyaan: e.target.value })
                }
                required
              />

              <label>Pilihan Jawaban</label>
              {["a", "b", "c", "d"].map((huruf) => (
                <div className="answer-input" key={huruf}>
                  <span>{huruf.toUpperCase()}</span>
                  <input
                    placeholder={`Jawaban ${huruf.toUpperCase()}`}
                    value={form[huruf]}
                    onChange={(e) =>
                      setForm({ ...form, [huruf]: e.target.value })
                    }
                    required
                  />
                </div>
              ))}

              <label>Jawaban Benar</label>
              <select
                value={form.benar}
                onChange={(e) => setForm({ ...form, benar: e.target.value })}
              >
                <option value="a">A</option>
                <option value="b">B</option>
                <option value="c">C</option>
                <option value="d">D</option>
              </select>

              <div className="form-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => {
                    resetForm();
                    setMenu("Bank Soal");
                  }}
                >
                  Batal
                </button>

                <button type="submit">
                  💗 {editId !== null ? "Simpan Perubahan" : "Simpan Soal"}
                </button>
              </div>
            </form>
          </section>
        )}

        {menu === "Bank Soal" && (
          <section className="content-card">
            <div className="card-heading">
              <div>
                <h3>Bank Soal 📚</h3>
                <p>Daftar pertanyaan yang sudah dibuat.</p>
              </div>

              <button onClick={tambahSoalBaru}>+ Tambah Soal</button>
            </div>

            {soal.length === 0 ? (
              <p>Belum ada soal. Silakan tambahkan soal terlebih dahulu.</p>
            ) : (
              <div className="question-list">
                {soal.map((item, index) => (
                  <div className="question-item" key={item.id}>
                    <div>
                      <strong>
                        {index + 1}. {item.pertanyaan}
                      </strong>
                      <p>Kategori: {item.kategori}</p>
                      <p>A. {item.a}</p>
                      <p>B. {item.b}</p>
                      <p>C. {item.c}</p>
                      <p>D. {item.d}</p>
                      <p>Jawaban benar: {item.benar.toUpperCase()}</p>
                    </div>

                    <div className="form-actions">
                      <button onClick={() => mulaiEdit(item)}>✏️ Edit</button>
                      <button
                        className="cancel-button"
                        onClick={() => hapusSoal(item.id)}
                      >
                        🗑️ Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {menu === "Kategori" && (
          <section className="content-card">
            <h3>Kategori Pelajaran 📂</h3>
            <p>Daftar kategori soal QuizMaster.</p>

            <div className="category-grid">
              {kategori.map((item, index) => (
                <div className="stat-card pink" key={item}>
                  <span>{["💻", "🔢", "📖", "🌍"][index]}</span>
                  <h3>{item}</h3>
                </div>
              ))}
            </div>
          </section>
        )}

        {menu === "Sesi Game" && (
          <section className="content-card">
            <div className="card-heading">
              <div>
                <h3>🎮 Sesi Game</h3>
                <p>Kelola dan pantau sesi permainan kuis.</p>
              </div>
              <span>🌸</span>
            </div>

            <section className="stats">
              <div className="stat-card pink">
                <span>🎮</span>
                <p>Total Sesi</p>
                <h2>{sesiGame.length}</h2>
              </div>

              <div className="stat-card purple">
                <span>▶️</span>
                <p>Berlangsung</p>
                <h2>
                  {sesiGame.filter((s) => s.status === "Berlangsung").length}
                </h2>
              </div>

              <div className="stat-card peach">
                <span>👩‍🎓</span>
                <p>Total Pemain</p>
                <h2>{sesiGame.reduce((total, s) => total + s.pemain, 0)}</h2>
              </div>

              <div className="stat-card blue">
                <span>✅</span>
                <p>Selesai</p>
                <h2>{sesiGame.filter((s) => s.status === "Selesai").length}</h2>
              </div>
            </section>

            <h3 className="section-title">Daftar Sesi Permainan</h3>

            <div className="question-list">
              {sesiGame.map((sesi) => (
                <div className="question-item" key={sesi.id}>
                  <div>
                    <strong>{sesi.nama}</strong>
                    <p>Kategori: {sesi.kategori}</p>
                    <p>Jumlah pemain: {sesi.pemain} orang</p>
                    <p>Status: {sesi.status}</p>
                  </div>

                  <div className="form-actions">
                    <button
                      onClick={() => ubahStatus(sesi.id)}
                      disabled={sesi.status === "Selesai"}
                    >
                      {sesi.status === "Selesai"
                        ? "Sudah Selesai"
                        : sesi.status === "Berlangsung"
                          ? "Selesaikan"
                          : "Mulai Game"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {menu === "Buat Kuis" && (
          <>
            <section className="content-card">
              <h3>📝 Buat Kuis Baru</h3>
              <p>Buat kuis dengan memilih soal yang sudah tersedia.</p>

              <form className="question-form" onSubmit={simpanKuis}>
                <label>Nama Kuis</label>
                <input
                  type="text"
                  placeholder="Contoh: Kuis Informatika Seru"
                  value={formKuis.nama}
                  onChange={(e) =>
                    setFormKuis({ ...formKuis, nama: e.target.value })
                  }
                  required
                />

                <label>Kategori Kuis</label>
                <select
                  value={formKuis.kategori}
                  onChange={(e) =>
                    setFormKuis({ ...formKuis, kategori: e.target.value })
                  }
                >
                  {kategori.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>

                <label>Durasi Kuis (menit)</label>
                <input
                  type="number"
                  min="1"
                  value={formKuis.durasi}
                  onChange={(e) =>
                    setFormKuis({ ...formKuis, durasi: e.target.value })
                  }
                  required
                />

                <h3 className="section-title">Pilih Soal Kuis</h3>

                {soal.length === 0 ? (
                  <p>
                    Belum ada soal di Bank Soal. Tambahkan soal terlebih dahulu.
                  </p>
                ) : (
                  <div className="question-list">
                    {soal.map((item, index) => (
                      <label
                        key={item.id}
                        className="question-item"
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: "12px",
                          cursor: "pointer",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={soalTerpilih.includes(item.id)}
                          onChange={() => pilihSoal(item.id)}
                          style={{ width: "18px", marginTop: "4px" }}
                        />
                        <span>
                          <strong>
                            {index + 1}. {item.pertanyaan}
                          </strong>
                          <p>Kategori: {item.kategori}</p>
                        </span>
                      </label>
                    ))}
                  </div>
                )}

                <p style={{ marginTop: "15px" }}>
                  Soal dipilih: <strong>{soalTerpilih.length}</strong>
                </p>

                <div className="form-actions">
                  <button type="submit" disabled={soal.length === 0}>
                    💗 Simpan Kuis
                  </button>
                </div>
              </form>
            </section>

            <section className="content-card">
              <h3>📋 Daftar Kuis</h3>
              <p>Kumpulan kuis yang sudah kamu buat.</p>

              {daftarKuis.length === 0 ? (
                <p style={{ marginTop: "15px" }}>Belum ada kuis yang dibuat.</p>
              ) : (
                <div className="question-list">
                  {daftarKuis.map((kuis) => (
                    <div className="question-item" key={kuis.id}>
                      <div>
                        <strong>{kuis.nama}</strong>
                        <p>Kategori: {kuis.kategori}</p>
                        <p>Durasi: {kuis.durasi} menit</p>
                        <p>Jumlah soal: {kuis.jumlahSoal}</p>
                      </div>

                      <div className="form-actions">
                        <button
                          type="button"
                          className="cancel-button"
                          onClick={() => hapusKuis(kuis.id)}
                        >
                          🗑️ Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
