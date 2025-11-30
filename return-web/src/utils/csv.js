// src/utils/csv.js
export function convertResiToCSV(data) {
  if (!data || !data.length) return "";

  const header = [
    "nomor_resi",
    "nama_barang",
    "nama_toko",
    "jasa_kirim",
    "tanggal",
  ];

  const rows = data.map((item) => [
    item.nomor_resi || "",
    item.nama_barang || "",
    item.nama_toko || "",
    item.jasa_kirim || "",
    item.tanggal || "",
  ]);

  const csvContent = [header, ...rows]
    .map((row) =>
      row
        .map((cell) =>
          `"${String(cell).replace(/"/g, '""')}"` // escape "
        )
        .join(",")
    )
    .join("\n");

  return csvContent;
}
