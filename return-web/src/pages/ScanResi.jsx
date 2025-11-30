// src/pages/ScanResi.jsx
import React, { useState, useEffect } from "react";
import api from "../api";
import BarcodeScanner from "react-qr-barcode-scanner";

const todayStr = new Date().toISOString().slice(0, 10);

// Master data jasa kirim
const COURIERS = [
  {
    id: "jnt",
    label: "J&T Express",
    logo: "J&T",
    badgeClass: "courier-badge--jnt",
    prefixes: ["JX", "JT"],
    keywords: ["J&T", "JNT", "J&T EXPRESS"],
  },
  {
    id: "jne",
    label: "JNE",
    logo: "JNE",
    badgeClass: "courier-badge--jne",
    prefixes: ["JP", "JNE"],
    keywords: ["JNE"],
  },
  {
    id: "sicepat",
    label: "SiCepat",
    logo: "SC",
    badgeClass: "courier-badge--default",
    prefixes: ["SC", "SICEPAT"],
    keywords: ["SICEPAT"],
  },
  {
    id: "anteraja",
    label: "AnterAja",
    logo: "AA",
    badgeClass: "courier-badge--default",
    prefixes: ["ANTER", "ADR"],
    keywords: ["ANTERAJA"],
  },
  {
    id: "pos",
    label: "POS Indonesia",
    logo: "POS",
    badgeClass: "courier-badge--default",
    prefixes: ["R", "POS"],
    keywords: ["POS"],
  },
  {
    id: "idexp",
    label: "ID Express",
    logo: "ID",
    badgeClass: "courier-badge--default",
    prefixes: ["ID"],
    keywords: ["ID EXPRESS"],
  },
  {
    id: "spx",
    label: "Shopee Express",
    logo: "SPX",
    badgeClass: "courier-badge--default",
    prefixes: ["SPX", "SHOPEE"],
    keywords: ["SPX", "SHOPEE"],
  },
  {
    id: "lazada",
    label: "Lazada Logistics",
    logo: "LZ",
    badgeClass: "courier-badge--lazada", // orange
    prefixes: ["LXAD", "LZD", "LZX", "LAZADA"],
    keywords: ["LXAD", "LZD", "LZX", "LAZADA"],
  },
  {
    id: "ninja",
    label: "Ninja Xpress",
    logo: "NIN",
    badgeClass: "courier-badge--ninja", // hitam
    prefixes: ["NJVTT", "NJVT", "NINJA", "NV"],
    keywords: ["NINJA", "NJVTT", "NJVT"],
  },
];

// deteksi kurir dari pola awal nomor resi
function detectCourierFromResi(resi) {
  if (!resi) return null;
  const upper = resi.toUpperCase().trim();

  return (
    COURIERS.find((c) =>
      (c.prefixes || []).some((p) => upper.startsWith(p))
    ) || null
  );
}

// cari kurir dari teks di input jasa kirim
function detectCourierFromName(name) {
  if (!name) return null;
  const upper = name.toUpperCase();

  return (
    COURIERS.find((c) => {
      if (upper.includes(c.id.toUpperCase())) return true;
      if (upper.includes(c.label.toUpperCase())) return true;
      if (c.keywords) {
        return c.keywords.some((k) => upper.includes(k));
      }
      return false;
    }) || null
  );
}

const ScanResi = () => {
  const [nomorResi, setNomorResi] = useState("");
  const [namaBarang, setNamaBarang] = useState("");
  const [namaToko, setNamaToko] = useState("");
  const [jasaKirim, setJasaKirim] = useState("");
  const [tanggal, setTanggal] = useState(todayStr);

  const [loading, setLoading] = useState(false);
  const [alertState, setAlertState] = useState(null);

  const [showScanner, setShowScanner] = useState(false);

  // setiap nomor resi berubah → coba deteksi kurir kalau jasaKirim masih kosong
  useEffect(() => {
    if (!nomorResi) return;

    const detected = detectCourierFromResi(nomorResi);
    if (detected && !jasaKirim) {
      setJasaKirim(detected.label);
    }
  }, [nomorResi, jasaKirim]);

  const currentCourier =
    detectCourierFromName(jasaKirim) || detectCourierFromResi(nomorResi);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nomorResi.trim()) {
      setAlertState({ type: "error", msg: "Nomor resi wajib diisi." });
      return;
    }

    setLoading(true);
    setAlertState(null);

    try {
      await api.post("/resi", {
        nomor_resi: nomorResi.trim(),
        nama_barang: namaBarang,
        nama_toko: namaToko,
        jasa_kirim: jasaKirim || currentCourier?.label || "",
        tanggal,
      });

      setAlertState({ type: "success", msg: "Resi berhasil disimpan ✨" });
      setNamaBarang("");
      setNamaToko("");
      setJasaKirim("");
      setNomorResi("");
      setTanggal(todayStr);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Gagal menyimpan resi";
      setAlertState({ type: "error", msg });
    } finally {
      setLoading(false);
    }
  };

  const handleScanCamera = () => {
    setShowScanner(true);
  };

  const handleCloseScanner = () => {
    setShowScanner(false);
  };

  const handleScannerUpdate = (err, result) => {
    if (result) {
      const text = result.text || result.getText?.() || "";
      if (text) {
        setNomorResi(text);

        const detected = detectCourierFromResi(text);
        if (detected) {
          setJasaKirim(detected.label);
        }

        setShowScanner(false);
        setAlertState({
          type: "success",
          msg: "Nomor resi berhasil terbaca dari kamera ✅",
        });
      }
    }
  };

  return (
    <div className="page">
      <h1 className="page__title">Scan Resi</h1>
      <p className="page__subtitle">
        Arahkan kursor ke kolom <strong>Nomor Resi</strong> lalu scan dengan
        barcode scanner (fisik) atau gunakan kamera. Setelah itu lengkapi data
        dan simpan.
      </p>

      {alertState && (
        <div
          className={`alert ${
            alertState.type === "error" ? "alert--error" : "alert--success"
          }`}
        >
          {alertState.msg}
        </div>
      )}

      <div className="card card--shadow scan-card">
        {/* panel kiri: info & tips */}
        <div className="scan-card__left">
          <div className="scan-chip">Step 1</div>
          <h2 className="scan-heading">Fokus ke kolom Nomor Resi</h2>
          <p className="scan-hint">
            Gunakan <span className="scan-pill">barcode scanner</span> atau
            kamera untuk mengisi kolom Nomor Resi secara otomatis. Setelah itu
            isi detail barang di sebelah kanan.
          </p>

          <ul className="scan-list">
            <li>Pastikan kursor sudah berada di kolom Nomor Resi.</li>
            <li>Cek kembali nomor resi sebelum menekan tombol Simpan.</li>
            <li>
              Gunakan filter di halaman <strong>Daftar Resi</strong> untuk
              mencari data yang sudah tersimpan.
            </li>
          </ul>

          <div className="scan-kbd-hint">
            <span className="scan-kbd">Tab</span> untuk pindah kolom lebih cepat
          </div>
        </div>

        {/* panel kanan: form input */}
        <div className="scan-card__right">
          <form onSubmit={handleSubmit} className="scan-form">
            {/* baris nomor resi + tombol kamera */}
            <div className="scan-resi-row">
              <label className="form__label scan-resi-label">
                Nomor Resi (scan di sini)
                <input
                  className="form__input form__input--large scan-resi-input"
                  value={nomorResi}
                  onChange={(e) => setNomorResi(e.target.value)}
                  placeholder="Fokus di sini, lalu scan barcode…"
                  autoFocus
                />
              </label>
              <button
                type="button"
                className="btn btn--camera"
                onClick={handleScanCamera}
              >
                📷 Scan pakai Kamera
              </button>
            </div>

            {/* grid detail */}
            <div className="scan-grid">
              <div className="scan-grid__details">
                <label className="form__label">
                  Nama Barang
                  <input
                    className="form__input"
                    value={namaBarang}
                    onChange={(e) => setNamaBarang(e.target.value)}
                    placeholder="Nama barang"
                  />
                </label>

                <label className="form__label">
                  Nama Toko
                  <input
                    className="form__input"
                    value={namaToko}
                    onChange={(e) => setNamaToko(e.target.value)}
                    placeholder="Nama toko / marketplace"
                  />
                </label>
              </div>

              <div className="scan-grid__details">
                <label className="form__label">
                  Jasa Kirim
                  <input
                    className="form__input"
                    list="courier-list"
                    value={jasaKirim}
                    onChange={(e) => setJasaKirim(e.target.value)}
                    placeholder="JNE / J&T / SiCepat / AnterAja / dll"
                  />
                  {/* auto-complete options */}
                  <datalist id="courier-list">
                    {COURIERS.map((c) => (
                      <option key={c.id} value={c.label} />
                    ))}
                  </datalist>

                  {currentCourier && (
                    <div className="courier-meta">
                      <div
                        className={`courier-badge ${
                          currentCourier.badgeClass || "courier-badge--default"
                        }`}
                      >
                        <span className="courier-badge__logo">
                          {currentCourier.logo}
                        </span>
                        <span>{currentCourier.label}</span>
                      </div>
                      <span className="courier-meta__hint">
                        Terdeteksi sebagai kurir ini dari nomor resi / input.
                      </span>
                    </div>
                  )}
                </label>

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
            </div>

            <div className="scan-actions">
              <button
                type="submit"
                className="btn btn--primary scan-actions__submit"
                disabled={loading}
              >
                {loading ? "Menyimpan..." : "Simpan Resi"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* MODAL KAMERA */}
      {showScanner && (
        <div className="scan-modal">
          <div className="scan-modal__backdrop" onClick={handleCloseScanner} />
          <div className="scan-modal__content">
            <h3>Scan Barcode / QR</h3>
            <p style={{ marginBottom: "8px" }}>
              Arahkan barcode / QR ke dalam kotak kamera. Setelah terbaca, Nomor
              Resi dan Jasa Kirim akan terisi otomatis.
            </p>

            <div className="scan-modal__camera">
              <BarcodeScanner
                width={400}
                height={300}
                onUpdate={handleScannerUpdate}
              />
            </div>

            <button
              type="button"
              className="btn scan-modal__close-btn"
              onClick={handleCloseScanner}
            >
              Tutup Kamera
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScanResi;
