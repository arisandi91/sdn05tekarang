export const menu = {
  ringkasan: 'Ringkasan',
  standar: 'Standar Pelayanan',
  maklumat: 'Maklumat Pelayanan',
  buku_tamu: 'Buku Tamu Umum',
  btk: 'Buku Tamu Kedinasan',
  btkp: 'Buku Tamu Kepala Sekolah',
  pengaduan: 'Pengaduan',
  skm: 'Rekap IKM',
  qr: 'Cetak QR',
};
export function render({ f, field, row, tabel }) {
  return tabel === 'pengaduan'
    ? [
        field(f, 'Status', 'status', ['Diterima', 'Diproses', 'Selesai'], row.status),
        field(f, 'Tanggapan', 'tanggapan', 'textarea', row.tanggapan),
      ]
    : [field(f, 'Catatan petugas (opsional)', 'keterangan', 'textarea', row.keterangan)];
}
