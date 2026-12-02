function StatCard({ ikon, judul, jumlah, warna }) {
  return (
    <div className={`stat-card ${warna}`}>
      <span>{ikon}</span>
      <p>{judul}</p>
      <h2>{jumlah}</h2>
    </div>
  );
}

export default StatCard;