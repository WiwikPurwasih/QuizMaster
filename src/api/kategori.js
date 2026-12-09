const API_URL = "http://localhost:3000/api/kategori";

// Mengambil semua kategori
export async function ambilKategori() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("Gagal mengambil kategori");
  }

  return response.json();
}

// Menambahkan kategori
export async function tambahKategori(nama) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ nama }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Gagal menambahkan kategori");
  }

  return data;
}

// Mengubah kategori
export async function ubahKategori(id, nama) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ nama }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Gagal mengubah kategori");
  }

  return data;
}

// Menghapus kategori
export async function hapusKategori(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Gagal menghapus kategori");
  }

  return data;
}
