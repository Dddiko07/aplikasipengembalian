// src/pages/ResiForm.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const ResiForm = () => {
  const [nomorResi, setNomorResi] = useState("");
  const [namaBarang, setNamaBarang] = useState("");
  const [namaToko, setNamaToko] = useState("");
  const [jasaKirim, setJasaKirim] = useState("");
  const [tanggal, setTanggal] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        nomor_resi: nomorResi,
        nama_barang: namaBarang,
        nama_toko: namaToko,
        jasa_kirim: jasaKirim,
        tanggal,
      };

      await api.post("/resi", payload);
      alert("Resi berhasil disimpan");
      navigate("/resi");
    } catch (err) {
      console.error(err);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Gagal menyimpan resi";
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h1 className="page__title">Tambah Resi</h1>
      <p className="page__subtitle">
        Input manual resi baru setelah barang diterima/retur.
      </p>

      <form onSubmit={handleSubmit} className="form card card--shadow">
        <label className="form__label">
          Nomor Resi
          <input
            className="form__input"
            value={nomorResi}
            onChange={(e) => setNomorResi(e.target.value)}
            required
          />
        </label>

        <label className="form__label">
          Nama Barang
          <input
            className="form__input"
            value={namaBarang}
            onChange={(e) => setNamaBarang(e.target.value)}
            required
          />
        </label>

        <label className="form__label">
          Nama Toko
          <input
            className="form__input"
            value={namaToko}
            onChange={(e) => setNamaToko(e.target.value)}
            required
          />
        </label>

        <label className="form__label">
          Jasa Kirim
          <input
            className="form__input"
            value={jasaKirim}
            onChange={(e) => setJasaKirim(e.target.value)}
            placeholder="JNE / J&T / SiCepat / dll"
            required
          />
        </label>

        <label className="form__label">
          Tanggal
          <input
            type="date"
            className="form__input"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            required
          />
        </label>

        <button
          type="submit"
          className="btn btn--primary form__submit"
          disabled={loading}
        >
          {loading ? "Menyimpan..." : "Simpan Resi"}
        </button>
      </form>
    </div>
  );
};

export default ResiForm;
