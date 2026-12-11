const API_URL = "http://localhost:3000/api/kuis";

async function request(url, method = "GET", body) {
  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    ...(body !== undefined && {
      body: JSON.stringify(body),
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Operasi kuis gagal");
  }

  return data;
}

export function ambilKuis() {
  return request(API_URL);
}

export function tambahKuis(data) {
  return request(API_URL, "POST", data);
}

export function ubahKuis(id, data) {
  return request(`${API_URL}/${id}`, "PUT", data);
}

export function hapusKuis(id) {
  return request(`${API_URL}/${id}`, "DELETE");
}