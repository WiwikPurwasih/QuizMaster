const API_URL = "http://localhost:3000/api/soal";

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
    throw new Error(data.message || "Operasi soal gagal");
  }

  return data;
}

export function ambilSoal(kuisId) {
  const url = kuisId
    ? `${API_URL}?kuis_id=${encodeURIComponent(kuisId)}`
    : API_URL;

  return request(url);
}

export function tambahSoal(data) {
  return request(API_URL, "POST", data);
}

export function ubahSoal(id, data) {
  return request(`${API_URL}/${id}`, "PUT", data);
}

export function hapusSoal(id) {
  return request(`${API_URL}/${id}`, "DELETE");
}