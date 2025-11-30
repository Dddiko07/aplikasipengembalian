// src/pages/Settings.jsx
import React, { useEffect, useState } from "react";
import { useTheme } from "../context/ThemeContext";

const Settings = () => {
  // ambil theme + fungsi setTheme dari global context
  const { theme, setTheme } = useTheme();

  // local state untuk preset jasa kirim
  const [courierPreset, setCourierPreset] = useState(
    "JNE,J&T,SiCepat,AnterAja"
  );

  // ambil preset dari localStorage saat halaman dibuka
  useEffect(() => {
    const savedCouriers = localStorage.getItem("ru_couriers");
    if (savedCouriers) setCourierPreset(savedCouriers);
  }, []);

  const handleSave = (e) => {
    e.preventDefault();

    // simpan preset jasa kirim ke localStorage
    localStorage.setItem("ru_couriers", courierPreset);

    alert("Pengaturan berhasil disimpan.");
  };

  return (
    <div className="page">
      <h1 className="page__title">Pengaturan</h1>
      <p className="page__subtitle">
        Sesuaikan preferensi tampilan dan preset jasa kirim.
      </p>

      <form
        onSubmit={handleSave}
        className="form card card--shadow"
        style={{ maxWidth: 450 }}
      >
        {/* THEME SELECT */}
        <label className="form__label">
          Tema
          <select
            className="form__input"
            value={theme}
            onChange={(e) => setTheme(e.target.value)} // langsung ubah tema real-time
          >
            <option value="light">Terang</option>
            <option value="dark">Gelap</option>
          </select>
        </label>

        {/* COURIER PRESETS */}
        <label className="form__label">
          Preset Jasa Kirim (pisahkan dengan koma)
          <input
            className="form__input"
            value={courierPreset}
            onChange={(e) => setCourierPreset(e.target.value)}
          />
        </label>

        <button type="submit" className="btn btn--primary form__submit">
          Simpan Pengaturan
        </button>
      </form>
    </div>
  );
};

export default Settings;
