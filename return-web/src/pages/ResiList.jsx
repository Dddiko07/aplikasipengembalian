// src/pages/ResiList.jsx
import React, { useEffect, useState } from "react";
import api from "../api";

const ResiList = () => {
  const [resi, setResi] = useState([]);
  const [loading, setLoading] = useState(true);

  // filter
  const [search, setSearch] = useState("");
  const [jasaKirim, setJasaKirim] = useState("");
  const [tanggal, setTanggal] = useState("");

  // import
  const [importing, setImporting] = useState(false);

  // alert
  const [alertMsg, setAlertMsg] = useState(null);
  const [alertType, setAlertType] = useState("success");

  const showAlert = (msg, type = "success") => {
    setAlertMsg(msg);
    setAlertType(type);
    setTimeout(() => setAlertMsg(null), 2500);
  };

  const fetchResi = async (params = {}) => {
    setLoading(true);
    try {
      const res = await api.get("/resi", { params });
      setResi(res.data || []);
    } catch (err) {
      console.error(err);
      showAlert("Gagal mengambil data resi", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResi();
  }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    fetchResi({
      search,
      jasa_kirim: jasaKirim,
      tanggal,
    });
  };

  const handleReset = () => {
    setSearch("");
    setJasaKirim("");
    setTanggal("");
    fetchResi();
  };

  // ========= EXPORT CSV (via backend) =========
  const handleExportCSV = async () => {
    try {
      // kalau mau ikut filter, bisa kirim params di sini:
      // const res = await api.get("/resi/export", {
      //   params: { start: ..., end: ..., jasa: ... },
      //   responseType: "blob",
      // });

      const res = await api.get("/resi/export", {
        responseType: "blob", // PENTING: supaya axios baca sebagai file
      });

      const blob = new Blob([res.data], {
        type: "text/csv;charset=utf-8;",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "resi_export.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      showAlert("Export CSV berhasil.");
    } catch (err) {
      console.error("Export CSV error:", err);
      showAlert(
        err?.response?.data?.message ||
          err?.message ||
          "Gagal export CSV",
        "error"
      );
    }
  };

  // ========= IMPORT CSV (via backend) =========
  const handleImportCSV = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      showAlert("File harus berformat .csv", "error");
      e.target.value = "";
      return;
    }

    if (!window.confirm(`Import data dari file "${file.name}" ?`)) {
      e.target.value = "";
      return;
    }

    try {
      setImporting(true);

      const formData = new FormData();
      // nama field HARUS sama dengan di backend: upload.single("file")
      formData.append("file", file);

      const res = await api.post("/resi/import", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      showAlert(
        `Import selesai. Berhasil: ${res.data.inserted}, duplikat: ${res.data.skipped}.`
      );

      // refresh tabel
      fetchResi();
    } catch (err) {
      console.error("Import CSV error:", err);
      showAlert(
        err?.response?.data?.message ||
          err?.message ||
          "Gagal import CSV",
        "error"
      );
    } finally {
      setImporting(false);
      e.target.value = ""; // reset input file
    }
  };

  // ========= HAPUS RESI =========
  const handleDelete = async (id, nomor_resi) => {
    const tanya = window.confirm(
      `Hapus resi?\nNomor Resi: ${nomor_resi}`
    );
    if (!tanya) return;

    try {
      await api.delete(`/resi/${id}`);

      setResi((prev) => prev.filter((r) => r.id !== id));

      showAlert("Resi berhasil dihapus", "success");
    } catch (err) {
      console.error(err);
      showAlert("Gagal menghapus resi", "error");
    }
  };

  return (
    <div className="page">
      {/* ALERT */}
      {alertMsg && (
        <div
          className={`alert ${
            alertType === "error" ? "alert--error" : "alert--success"
          }`}
        >
          {alertMsg}
        </div>
      )}

      {/* HEADER ATAS */}
      <div className="page-header">
        <div>
          <h1 className="page__title">Daftar Resi</h1>
          <p className="page__subtitle">
            Lihat, filter, hapus, import, dan ekspor semua riwayat resi.
          </p>
        </div>

        <div className="page-header__stats">
          <span className="badge badge--primary">
            Total Resi: <strong>{resi.length}</strong>
          </span>
        </div>
      </div>

      {/* FILTER + AKSI */}
      <div className="card card--shadow card--spaced">
        <div className="card__header">
          <h2 className="card__title">Filter & Aksi</h2>
          <p className="card__subtitle">
            Saring data berdasarkan kata kunci, jasa kirim, atau tanggal.
          </p>
        </div>

        <form className="filter-grid" onSubmit={handleFilter}>
          <div className="filter-grid__item filter-grid__item--wide">
            <label className="form__label">
              Pencarian
              <input
                className="form__input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="No. resi / nama barang / nama toko"
              />
            </label>
          </div>

          <div className="filter-grid__item">
            <label className="form__label">
              Jasa Kirim
              <input
                className="form__input"
                value={jasaKirim}
                onChange={(e) => setJasaKirim(e.target.value)}
                placeholder="JNE / J&T / SiCepat / dll"
              />
            </label>
          </div>

          <div className="filter-grid__item">
            <label className="form__label">
              Tanggal
              <input
                type="date"
                className="form__input"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
              />
            </label>
          </div>

          <div className="filter-grid__item filter-grid__item--actions">
            <div className="filter-actions">
              <button type="submit" className="btn btn--primary">
                Terapkan Filter
              </button>
              <button
                type="button"
                className="btn btn--reset"
                onClick={handleReset}
              >
                Reset
              </button>
            </div>

            <div className="filter-actions filter-actions--right">
              <button
                type="button"
                className="btn btn--outline"
                onClick={handleExportCSV}
              >
                ⬇︎ Export CSV
              </button>

              <label className="btn btn--outline">
                {importing ? "Import..." : "⬆︎ Import CSV"}
                <input
                  type="file"
                  accept=".csv"
                  style={{ display: "none" }}
                  onChange={handleImportCSV}
                  disabled={importing}
                />
              </label>
            </div>
          </div>
        </form>
      </div>

      {/* TABEL RESI */}
      <div className="card card--shadow card--spaced">
        <div className="card__header card__header--tight">
          <h2 className="card__title">Tabel Resi</h2>
        </div>

        {loading ? (
          <div className="table-empty">
            <span className="loader" />
            <p>Sedang memuat data resi...</p>
          </div>
        ) : resi.length === 0 ? (
          <div className="table-empty">
            <p>Belum ada data resi yang tersimpan.</p>
            <span className="table-empty__hint">
              Tambahkan resi dari menu <strong>Tambah Resi</strong> atau{" "}
              <strong>Scan Resi</strong>.
            </span>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nomor Resi</th>
                  <th>Nama Barang</th>
                  <th>Nama Toko</th>
                  <th>Jasa Kirim</th>
                  <th>Tanggal</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {resi.map((r, idx) => (
                  <tr key={r.id || r._id || idx}>
                    <td>{idx + 1}</td>
                    <td className="table__resi">{r.nomor_resi}</td>
                    <td>{r.nama_barang}</td>
                    <td>{r.nama_toko}</td>
                    <td>{r.jasa_kirim}</td>
                    <td>
                      {r.tanggal
                        ? new Date(r.tanggal).toLocaleDateString("id-ID")
                        : "-"}
                    </td>
                    <td>
                      <button
                        onClick={() => handleDelete(r.id, r.nomor_resi)}
                        className="btn btn--danger"
                        style={{ padding: "6px 12px", fontSize: 12 }}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResiList;
