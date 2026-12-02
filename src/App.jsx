
import { useState } from "react";
import "./App.css";

function App() {
  const [menu, setMenu] = useState("Dashboard");
  const [soal, setSoal] = useState([]);
  const [editId, setEditId] = useState(null);

  // DATA KELAS
  const [kelas, setKelas] = useState([
    { id: 1, nama: "X IPA 1", tingkat: "10", kode: "KLS-4M8" },
    { id: 2, nama: "XI IPA 2", tingkat: "11", kode: "KLS-7Q2" },
    { id: 3, nama: "XI IPA 1", tingkat: "11", kode: "KLS-9T5" },
  ]);

  // DATA SISWA
  const [siswa, setSiswa] = useState([
    { id: 1, nama: "Rara Anggraini", nis: "20261040", kelasId: 2 },
    { id: 2, nama: "Dimas Saputra", nis: "20261041", kelasId: 2 },
    { id: 3, nama: "Salsabila Putri", nis: "20261042", kelasId: 2 },
    { id: 4, nama: "Fajar Ramadhan", nis: "20261043", kelasId: 2 },
    { id: 5, nama: "Andi Pratama", nis: "20261044", kelasId: 1 },
  ]);

  const [kelasAktif, setKelasAktif] = useState(2);
  const [formKelas, setFormKelas] = useState({
    nama: "",
    tingkat: "10",
  });
  const [formSiswa, setFormSiswa] = useState({
    nama: "",
    nis: "",
  });

  const [tampilFormKelas, setTampilFormKelas] = useState(false);
  const [tampilFormSiswa, setTampilFormSiswa] = useState(false);
  const [editKelasId, setEditKelasId] = useState(null);
  const [editSiswaId, setEditSiswaId] = useState(null);

  // DATA SESI GAME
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

  // DATA KUIS
  const [daftarKuis, setDaftarKuis] = useState([]);
  const [formKuis, setFormKuis] = useState({
    nama: "",
    kategori: "Informatika",
    durasi: 15,
  });
  const [soalTerpilih, setSoalTerpilih] = useState([]);

  // FORM SOAL
  const [form, setForm] = useState({
    kategori: "Informatika",
    pertanyaan: "",
    a: "",
    b: "",
    c: "",
    d: "",
    benar: "a",
  });

  // MENU UTAMA
  const menuItems = [
    "Dashboard",
    "Bank Soal",
    "Tambah Soal",
    "Kategori",
    "Kelas & Siswa",
    "Sesi Game",
    "Buat Kuis",
  ];

  const ikonMenu = [
    "🏠",
    "📚",
    "➕",
    "📂",
    "👩‍🎓",
    "🎮",
    "📝",
  ];

  const kategori = [
    "Informatika",
    "Matematika",
    "Bahasa Indonesia",
    "Pengetahuan Umum",
  ];

  const kelasDipilih = kelas.find(
    (item) => item.id === kelasAktif
  );

  const siswaKelas = siswa.filter(
    (item) => item.kelasId === kelasAktif
  );

  // FUNGSI SOAL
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
          item.id === editId
            ? { ...form, id: editId }
            : item
        )
      );
      alert("Soal berhasil diperbarui!");
    } else {
      setSoal([
        ...soal,
        { ...form, id: Date.now() },
      ]);
      alert("Soal berhasil disimpan!");
    }

    resetForm();
    setMenu("Bank Soal");
  };

  const mulaiEdit = (item) => {
    setForm({ ...item });
    setEditId(item.id);
    setMenu("Tambah Soal");
  };

  const hapusSoal = (id) => {
    if (window.confirm("Yakin ingin menghapus soal ini?")) {
      setSoal(soal.filter((item) => item.id !== id));
      setSoalTerpilih(
        soalTerpilih.filter((item) => item !== id)
      );
    }
  };

  const tambahSoalBaru = () => {
    resetForm();
    setMenu("Tambah Soal");
  };

  // FUNGSI SESI GAME
  const ubahStatus = (id) => {
    setSesiGame(
      sesiGame.map((sesi) =>
        sesi.id === id
          ? {
              ...sesi,
              status:
                sesi.status === "Berlangsung"
                  ? "Selesai"
                  : "Berlangsung",
            }
          : sesi
      )
    );
  };

  // FUNGSI BUAT KUIS
  const pilihSoal = (id) => {
    if (soalTerpilih.includes(id)) {
      setSoalTerpilih(
        soalTerpilih.filter((item) => item !== id)
      );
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
      setDaftarKuis(
        daftarKuis.filter((kuis) => kuis.id !== id)
      );
    }
  };

  // FUNGSI KELAS
  const simpanKelas = (e) => {
    e.preventDefault();

    if (editKelasId !== null) {
      setKelas(
        kelas.map((item) =>
          item.id === editKelasId
            ? { ...item, ...formKelas }
            : item
        )
      );
      alert("Kelas berhasil diperbarui!");
    } else {
      const kode =
        "KLS-" +
        Math.random()
          .toString(36)
          .substring(2, 5)
          .toUpperCase();

      const dataBaru = {
        id: Date.now(),
        ...formKelas,
        kode,
      };

      setKelas([...kelas, dataBaru]);
      setKelasAktif(dataBaru.id);
      alert("Kelas berhasil ditambahkan!");
    }

    setFormKelas({ nama: "", tingkat: "10" });
    setEditKelasId(null);
    setTampilFormKelas(false);
  };

  const editKelas = (item) => {
    setFormKelas({
      nama: item.nama,
      tingkat: item.tingkat,
    });
    setEditKelasId(item.id);
    setTampilFormKelas(true);
  };

  const hapusKelas = (id) => {
    if (window.confirm("Hapus kelas beserta seluruh data siswanya?")) {
      setKelas(
        kelas.filter((item) => item.id !== id)
      );

      setSiswa(
        siswa.filter((item) => item.kelasId !== id)
      );

      if (kelasAktif === id) {
        const kelasLain = kelas.find(
          (item) => item.id !== id
        );

        setKelasAktif(
          kelasLain ? kelasLain.id : null
        );
      }
    }
  };

  // FUNGSI SISWA
  const simpanSiswa = (e) => {
    e.preventDefault();

    if (kelasAktif === null) {
      alert("Pilih kelas terlebih dahulu!");
      return;
    }

    const nisTerpakai = siswa.some(
      (item) =>
        item.nis === formSiswa.nis &&
        item.id !== editSiswaId
    );

    if (nisTerpakai) {
      alert("NIS sudah digunakan siswa lain!");
      return;
    }

    if (editSiswaId !== null) {
      setSiswa(
        siswa.map((item) =>
          item.id === editSiswaId
            ? { ...item, ...formSiswa }
            : item
        )
      );

      alert("Data siswa berhasil diperbarui!");
    } else {
      setSiswa([
        ...siswa,
        {
          id: Date.now(),
          ...formSiswa,
          kelasId: kelasAktif,
        },
      ]);

      alert("Siswa berhasil ditambahkan!");
    }

    setFormSiswa({ nama: "", nis: "" });
    setEditSiswaId(null);
    setTampilFormSiswa(false);
  };

  const editSiswa = (item) => {
    setFormSiswa({
      nama: item.nama,
      nis: item.nis,
    });

    setEditSiswaId(item.id);
    setTampilFormSiswa(true);
  };

  const hapusSiswa = (id) => {
    if (window.confirm("Yakin ingin menghapus siswa ini?")) {
      setSiswa(
        siswa.filter((item) => item.id !== id)
      );
    }
  };

  // TAMPILAN APLIKASI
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
            className={`menu-item ${
              menu === item ? "active" : ""
            }`}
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
            <h2>
              {menu === "Tambah Soal"
                ? "Bank Soal"
                : menu}
            </h2>
            <p>Selamat datang di QuizMaster! 💗</p>
          </div>

          <div className="admin-profile">
            <span>🔔</span>
            <span>👩🏻‍💻</span>
          </div>
        </header>

        {/* DASHBOARD */}
        {menu === "Dashboard" && (
          <>
            <section className="welcome-card">
              <div>
                <h1>Halo, Quiz Admin! 👋</h1>
                <p>
                  Kelola soal dan buat kegiatan belajar menjadi lebih
                  menyenangkan.
                </p>
                <button onClick={tambahSoalBaru}>
                  + Tambah Soal
                </button>
              </div>

              <div className="welcome-emoji">📚✨</div>
            </section>

            <h3 className="section-title">
              Ringkasan Dashboard
            </h3>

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
                <span>🏫</span>
                <p>Total Kelas</p>
                <h2>{kelas.length}</h2>
              </div>

              <div className="stat-card blue">
                <span>👩‍🎓</span>
                <p>Total Siswa</p>
                <h2>{siswa.length}</h2>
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
                <span className="activity-icon">🏫</span>
                <div>
                  <strong>Kelola kelas dan siswa</strong>
                  <p>
                    Atur kelas dan data siswa QuizMaster.
                  </p>
                </div>
              </div>

              <div className="activity">
                <span className="activity-icon">💡</span>
                <div>
                  <strong>Belajar jadi lebih seru!</strong>
                  <p>
                    Buat kuis menarik untuk para pemain.
                  </p>
                </div>
              </div>

              <div className="activity">
                <span className="activity-icon">🎮</span>
                <div>
                  <strong>Kelola sesi game</strong>
                  <p>
                    Pantau kegiatan permainan kuis.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}

        {/* KELAS DAN SISWA */}
        {menu === "Kelas & Siswa" && (
          <section className="kelas-page">
            <div className="kelas-heading">
              <h1>Kelas & Siswa</h1>
              <p>
                Kelola kelas dan data siswa yang mengikuti kegiatan kuis.
              </p>
            </div>

            <div className="kelas-layout">
              <div className="kelas-list-panel">
                <div className="kelas-panel-heading">
                  <h3>Kelas Saya</h3>

                  <button
                    onClick={() => {
                      setFormKelas({
                        nama: "",
                        tingkat: "10",
                      });
                      setEditKelasId(null);
                      setTampilFormKelas(true);
                    }}
                  >
                    + Kelas
                  </button>
                </div>

                {kelas.map((item) => (
                  <div
                    key={item.id}
                    className={`kelas-item ${
                      kelasAktif === item.id
                        ? "selected"
                        : ""
                    }`}
                    onClick={() => {
                      setKelasAktif(item.id);
                      setTampilFormSiswa(false);
                    }}
                  >
                    <div className="kelas-item-top">
                      <strong>{item.nama}</strong>
                      <span>
                        {
                          siswa.filter(
                            (s) => s.kelasId === item.id
                          ).length
                        }{" "}
                        siswa
                      </span>
                    </div>

                    <p>
                      Kode bergabung: <b>{item.kode}</b>
                    </p>

                    <div className="kelas-item-actions">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          editKelas(item);
                        }}
                      >
                        Edit
                      </button>

                      <button
                        className="hapus-mini"
                        onClick={(e) => {
                          e.stopPropagation();
                          hapusKelas(item.id);
                        }}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}

                {kelas.length === 0 && (
                  <p>
                    Belum ada kelas. Silakan tambahkan kelas.
                  </p>
                )}
              </div>

              <div className="siswa-panel">
                {tampilFormKelas && (
                  <form
                    className="data-form"
                    onSubmit={simpanKelas}
                  >
                    <h3>
                      {editKelasId !== null
                        ? "Edit Kelas"
                        : "Tambah Kelas"}
                    </h3>

                    <label>Nama Kelas</label>
                    <input
                      value={formKelas.nama}
                      onChange={(e) =>
                        setFormKelas({
                          ...formKelas,
                          nama: e.target.value,
                        })
                      }
                      placeholder="Contoh: X IPA 1"
                      required
                    />

                    <label>Tingkat</label>
                    <select
                      value={formKelas.tingkat}
                      onChange={(e) =>
                        setFormKelas({
                          ...formKelas,
                          tingkat: e.target.value,
                        })
                      }
                    >
                      <option value="10">10</option>
                      <option value="11">11</option>
                      <option value="12">12</option>
                    </select>

                    <div className="form-actions">
                      <button
                        type="button"
                        className="cancel-button"
                        onClick={() => {
                          setTampilFormKelas(false);
                          setEditKelasId(null);
                        }}
                      >
                        Batal
                      </button>

                      <button type="submit">
                        Simpan Kelas
                      </button>
                    </div>
                  </form>
                )}

                {kelasDipilih ? (
                  <>
                    <div className="siswa-heading">
                      <div>
                        <h2>{kelasDipilih.nama}</h2>
                        <p>
                          Tingkat {kelasDipilih.tingkat} ·{" "}
                          {siswaKelas.length} siswa · Kode bergabung:{" "}
                          <b>{kelasDipilih.kode}</b>
                        </p>
                      </div>
                    </div>

                    <div className="siswa-actions">
                      <button
                        onClick={() => editKelas(kelasDipilih)}
                      >
                        Edit Kelas
                      </button>

                      <button
                        onClick={() => {
                          setFormSiswa({
                            nama: "",
                            nis: "",
                          });
                          setEditSiswaId(null);
                          setTampilFormSiswa(true);
                        }}
                      >
                        + Tambah Siswa
                      </button>
                    </div>

                    {tampilFormSiswa && (
                      <form
                        className="data-form"
                        onSubmit={simpanSiswa}
                      >
                        <h3>
                          {editSiswaId !== null
                            ? "Edit Siswa"
                            : "Tambah Siswa"}
                        </h3>

                        <label>Nama Siswa</label>
                        <input
                          value={formSiswa.nama}
                          onChange={(e) =>
                            setFormSiswa({
                              ...formSiswa,
                              nama: e.target.value,
                            })
                          }
                          placeholder="Masukkan nama siswa"
                          required
                        />

                        <label>NIS</label>
                        <input
                          value={formSiswa.nis}
                          onChange={(e) =>
                            setFormSiswa({
                              ...formSiswa,
                              nis: e.target.value,
                            })
                          }
                          placeholder="Masukkan NIS"
                          required
                        />

                        <div className="form-actions">
                          <button
                            type="button"
                            className="cancel-button"
                            onClick={() => {
                              setTampilFormSiswa(false);
                              setEditSiswaId(null);
                            }}
                          >
                            Batal
                          </button>

                          <button type="submit">
                            Simpan Siswa
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="table-wrapper">
                      <table className="siswa-table">
                        <thead>
                          <tr>
                            <th>No</th>
                            <th>Nama Siswa</th>
                            <th>NIS</th>
                            <th>Aksi</th>
                          </tr>
                        </thead>

                        <tbody>
                          {siswaKelas.map((item, index) => (
                            <tr key={item.id}>
                              <td>{index + 1}</td>
                              <td>
                                <strong>{item.nama}</strong>
                              </td>
                              <td>{item.nis}</td>
                              <td>
                                <div className="table-actions">
                                  <button
                                    onClick={() => editSiswa(item)}
                                  >
                                    Edit
                                  </button>

                                  <button
                                    className="hapus-mini"
                                    onClick={() =>
                                      hapusSiswa(item.id)
                                    }
                                  >
                                    Hapus
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {siswaKelas.length === 0 && (
                        <p className="empty-data">
                          Belum ada siswa di kelas ini.
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="empty-data">
                    <h3>Belum ada kelas yang dipilih</h3>
                    <p>
                      Silakan pilih atau tambahkan kelas terlebih dahulu.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* TAMBAH SOAL */}
        {menu === "Tambah Soal" && (
          <section className="content-card">
            <h3>
              {editId !== null
                ? "Edit Soal ✏️"
                : "Tambah Soal Baru 🌸"}
            </h3>

            <p>Masukkan pertanyaan dan pilihan jawaban.</p>

            <form
              className="question-form"
              onSubmit={simpanSoal}
            >
              <label>Kategori Pelajaran</label>
              <select
                value={form.kategori}
                onChange={(e) =>
                  setForm({
                    ...form,
                    kategori: e.target.value,
                  })
                }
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
                  setForm({
                    ...form,
                    pertanyaan: e.target.value,
                  })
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
                      setForm({
                        ...form,
                        [huruf]: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              ))}

              <label>Jawaban Benar</label>
              <select
                value={form.benar}
                onChange={(e) =>
                  setForm({
                    ...form,
                    benar: e.target.value,
                  })
                }
              >
                {["a", "b", "c", "d"].map((huruf) => (
                  <option key={huruf} value={huruf}>
                    {huruf.toUpperCase()}
                  </option>
                ))}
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
                  💗{" "}
                  {editId !== null
                    ? "Simpan Perubahan"
                    : "Simpan Soal"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* BANK SOAL */}
        {menu === "Bank Soal" && (
          <section className="content-card">
            <div className="card-heading">
              <div>
                <h3>Bank Soal 📚</h3>
                <p>Daftar pertanyaan yang sudah dibuat.</p>
              </div>

              <button onClick={tambahSoalBaru}>
                + Tambah Soal
              </button>
            </div>

            {soal.length === 0 ? (
              <p>
                Belum ada soal. Silakan tambahkan soal terlebih dahulu.
              </p>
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
                      <p>
                        Jawaban benar: {item.benar.toUpperCase()}
                      </p>
                    </div>

                    <div className="form-actions">
                      <button onClick={() => mulaiEdit(item)}>
                        ✏️ Edit
                      </button>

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

        {/* KATEGORI */}
        {menu === "Kategori" && (
          <section className="content-card">
            <h3>Kategori Pelajaran 📂</h3>
            <p>Daftar kategori soal QuizMaster.</p>

            <div className="category-grid">
              {kategori.map((item, index) => (
                <div className="stat-card pink" key={item}>
                  <span>
                    {["💻", "🔢", "📖", "🌍"][index]}
                  </span>
                  <h3>{item}</h3>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SESI GAME */}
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
                  {
                    sesiGame.filter(
                      (s) => s.status === "Berlangsung"
                    ).length
                  }
                </h2>
              </div>

              <div className="stat-card peach">
                <span>👩‍🎓</span>
                <p>Total Pemain</p>
                <h2>
                  {sesiGame.reduce(
                    (total, s) => total + s.pemain,
                    0
                  )}
                </h2>
              </div>

              <div className="stat-card blue">
                <span>✅</span>
                <p>Selesai</p>
                <h2>
                  {
                    sesiGame.filter(
                      (s) => s.status === "Selesai"
                    ).length
                  }
                </h2>
              </div>
            </section>

            <h3 className="section-title">
              Daftar Sesi Permainan
            </h3>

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

        {/* BUAT KUIS */}
        {menu === "Buat Kuis" && (
          <>
            <section className="content-card">
              <h3>📝 Buat Kuis Baru</h3>
              <p>
                Buat kuis dengan memilih soal yang sudah tersedia.
              </p>

              <form
                className="question-form"
                onSubmit={simpanKuis}
              >
                <label>Nama Kuis</label>
                <input
                  type="text"
                  placeholder="Contoh: Kuis Informatika Seru"
                  value={formKuis.nama}
                  onChange={(e) =>
                    setFormKuis({
                      ...formKuis,
                      nama: e.target.value,
                    })
                  }
                  required
                />

                <label>Kategori Kuis</label>
                <select
                  value={formKuis.kategori}
                  onChange={(e) =>
                    setFormKuis({
                      ...formKuis,
                      kategori: e.target.value,
                    })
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
                    setFormKuis({
                      ...formKuis,
                      durasi: e.target.value,
                    })
                  }
                  required
                />

                <h3 className="section-title">
                  Pilih Soal Kuis
                </h3>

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
                          style={{
                            width: "18px",
                            marginTop: "4px",
                          }}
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
                  Soal dipilih:{" "}
                  <strong>{soalTerpilih.length}</strong>
                </p>

                <div className="form-actions">
                  <button
                    type="submit"
                    disabled={soal.length === 0}
                  >
                    💗 Simpan Kuis
                  </button>
                </div>
              </form>
            </section>

            <section className="content-card">
              <h3>📋 Daftar Kuis</h3>
              <p>Kumpulan kuis yang sudah kamu buat.</p>

              {daftarKuis.length === 0 ? (
                <p style={{ marginTop: "15px" }}>
                  Belum ada kuis yang dibuat.
                </p>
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
