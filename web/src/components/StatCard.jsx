function StatCard({ ikon, judul, jumlah, warna, tampilStatus = false }) {
  return (
    <div className={`stat-card ${warna}`}>
      <span>{ikon}</span>
      <p>{judul}</p>
      <h2>{jumlah}</h2>

      {tampilStatus && (
        <small>
          {jumlah > 0 ? "Data tersedia" : "Belum ada data"}
        </small>
      )}
    </div>
  );
}

export default StatCard;