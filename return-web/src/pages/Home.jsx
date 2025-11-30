// src/pages/Home.jsx
import React, { useEffect, useState } from "react";
import api from "../api";

// dipakai hanya untuk label di kartu "Resi Hari Ini"
const todayStr = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"

const Home = () => {
  const [stats, setStats] = useState({
    total: 0,
    today: 0,
    week: 0,
    month: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStats = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await api.get("/resi");
      // backend kita kirim langsung array => res.data
      const list = Array.isArray(res.data) ? res.data : res.data.data || [];

      // tanggal "hari ini" dalam bentuk Date dan string YYYY-MM-DD
      const todayDate = new Date(todayStr + "T00:00:00"); // paksa jam 00:00 lokal

      let total = list.length;
      let todayCount = 0;
      let weekCount = 0;
      let monthCount = 0;

      list.forEach((item) => {
        // ambil field tanggal (kalau namanya beda bisa disesuaikan)
        const raw = item.tanggal || item.tgl || item.created_at;
        if (!raw) return;

        // potong jadi "YYYY-MM-DD", supaya aman meskipun ada jam / timezone
        const tglStr = raw.toString().slice(0, 10);
        const d = new Date(tglStr + "T00:00:00"); // jadikan Date di jam 00:00 lokal

        // 1) Resi hari ini (bandingkan string tanggal)
        if (tglStr === todayStr) {
          todayCount += 1;
        }

        // 2) 7 hari terakhir
        const diffMs = todayDate - d;
        const diffDays = diffMs / (1000 * 60 * 60 * 24);
        if (diffDays >= 0 && diffDays < 7) {
          weekCount += 1;
        }

        // 3) Bulan ini
        if (
          d.getFullYear() === todayDate.getFullYear() &&
          d.getMonth() === todayDate.getMonth()
        ) {
          monthCount += 1;
        }
      });

      setStats({
        total,
        today: todayCount,
        week: weekCount,
        month: monthCount,
      });
    } catch (err) {
      console.error(err);
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Gagal memuat data dashboard";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <div className="page">
      <h1 className="page__title">Dashboard</h1>
      <p className="page__subtitle">
        Ringkasan aktivitas resi. Data diambil langsung dari daftar resi yang
        sudah tersimpan di sistem.
      </p>

      {error && (
        <div className="alert alert--error">
          {error}{" "}
          <button
            type="button"
            className="btn btn--ghost"
            style={{ padding: "4px 10px", fontSize: 12 }}
            onClick={loadStats}
          >
            Coba lagi
          </button>
        </div>
      )}

      {loading ? (
        <p style={{ color: "#6b7280", fontSize: 14 }}>Memuat data…</p>
      ) : (
        <div className="cards-grid">
          {/* Total Resi */}
          <div className="card card--shadow">
            <p className="card__label">Total Resi</p>
            <p className="card__value">{stats.total}</p>
            <p className="card__desc">
              Semua resi yang pernah tersimpan di sistem ReturnUkhti.
            </p>
          </div>

          {/* Resi Hari Ini */}
          <div className="card card--shadow">
            <p className="card__label">
              Resi Hari Ini{" "}
              <span style={{ fontWeight: 500 }}>({todayStr})</span>
            </p>
            <p className="card__value">{stats.today}</p>
            <p className="card__desc">
              Resi yang ditambahkan pada tanggal hari ini.
            </p>
          </div>

          {/* 7 Hari Terakhir */}
          <div className="card card--shadow">
            <p className="card__label">7 Hari Terakhir</p>
            <p className="card__value">{stats.week}</p>
            <p className="card__desc">
              Total resi yang masuk dalam 7 hari terakhir.
            </p>
          </div>

          {/* Bulan Ini */}
          <div className="card card--shadow">
            <p className="card__label">Bulan Ini</p>
            <p className="card__value">{stats.month}</p>
            <p className="card__desc">
              Total resi yang tercatat pada bulan berjalan.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
