// ID numerik tidak berubah agar respons SKM historis tetap terbaca.
export const layananNama=['Legalisasi ijazah','Surat keterangan','Dapodik','Mutasi siswa','Pengambilan rapor','SPMB','Informasi dan konsultasi pendidikan','Penggantian dokumen pendidikan','Administrasi bantuan pendidikan/PIP','Pengaduan, kritik dan saran'];
const sk='400.3.11/09/SDN.05/2026';
const awal=[
['Hari kerja 07.30–15.30 WIB (jam pelayanan)','Pemilik ijazah atau penerima kuasa membawa identitas, ijazah asli, formulir dan paling banyak 10 lembar fotokopi.','Petugas memeriksa persyaratan, memproses pengesahan dan menyerahkan hasil.','Fotokopi ijazah yang disahkan.'],
['Hari kerja 07.30–15.30 WIB (jam pelayanan)','Rapor asli serta fotokopi KK dan akta kelahiran untuk surat keterangan siswa aktif.','Sampaikan permohonan; petugas memeriksa kelengkapan dan menyiapkan surat.','Surat keterangan.'],
['1 × 24 jam','Permohonan kepada operator dan dokumen pendukung.','Operator memeriksa, memvalidasi, memperbarui dan menyinkronkan data.','Data Dapodik yang diperbarui.'],
['30 menit','Surat permohonan orang tua/wali, surat diterima dari sekolah tujuan dan dokumen siswa.','Petugas memeriksa data, menyiapkan rekomendasi dan menyerahkan dokumen.','Surat keterangan atau rekomendasi pindah.'],
['60 menit','Undangan pengambilan rapor.','Datang sesuai jadwal, verifikasi data dan terima rapor dari wali kelas.','Rapor hasil belajar.'],
['Mengikuti jadwal SPMB','Ikuti informasi penerimaan dan dokumen sesuai ketentuan tahun berjalan.','Hubungi panitia; ikuti pendaftaran, verifikasi dan pengumuman resmi.','Informasi dan fasilitasi pendaftaran.'],
['Dikonfirmasi petugas','Sampaikan kebutuhan informasi atau konsultasi.','Petugas menerima pertanyaan, memberi informasi atau mengarahkan kepada pihak berwenang.','Informasi atau konsultasi pendidikan.'],
['Dikonfirmasi petugas','Bawa bukti identitas dan informasi dokumen yang hilang atau rusak.','Petugas memeriksa arsip dan kewenangan; mengarahkan prosedur yang berlaku.','Fasilitasi penggantian dokumen sesuai kewenangan.'],
['Mengikuti ketentuan program','Sampaikan kebutuhan administrasi bantuan dan dokumen pendukung kepada petugas.','Petugas memeriksa data dan memfasilitasi administrasi sesuai ketentuan program.','Fasilitasi administrasi; bukan jaminan memperoleh bantuan.'],
['Tanggapan paling lambat 3 hari kerja menurut SK 2026','Sampaikan pengaduan, kritik atau saran melalui kanal resmi.','Petugas menerima, mencatat, memeriksa dan menindaklanjuti; pantau melalui nomor tiket.','Tanggapan atau tindak lanjut pengaduan.']
];
export const defaultKatalog=()=>awal.map(([waktu,persyaratan,alur,produk],id)=>({id,nama:layananNama[id],waktu,persyaratan,alur,produk,biaya:id<5?'Gratis':'Konfirmasi kepada sekolah',disahkan:id<5,nomor:id<5?sk:'',tanggal:id<5?'2026-01-05':'',versi:0}));
export const defaultMaklumat=()=>({isi:'',nomor:'',tanggal:'',disahkan:false,versi:0});
export function validDokumen(x,maklumat=false){
 if(!x||typeof x!=='object'||typeof x.disahkan!=='boolean')throw Error('Data dokumen tidak valid.');
 const keys=maklumat?['isi','nomor','tanggal']:['waktu','persyaratan','alur','produk','biaya','nomor','tanggal'];
 const hasil={disahkan:x.disahkan};
 for(const k of keys){if(typeof x[k]!=='string'||x[k].length>(k==='isi'?6000:2000))throw Error('Isian tidak valid: '+k);hasil[k]=x[k].trim();}
 const wajib=maklumat?['isi']:['waktu','persyaratan','alur','produk','biaya'];
 if(wajib.some(k=>!hasil[k]))throw Error('Lengkapi isi dokumen.');
 if(hasil.disahkan&&(!hasil.nomor||!/^\d{4}-\d\d-\d\d$/.test(hasil.tanggal)||!Number.isFinite(Date.parse(hasil.tanggal))||new Date(hasil.tanggal).toISOString().slice(0,10)!==hasil.tanggal))throw Error('Nomor dan tanggal dokumen pengesahan wajib diisi.');
 return hasil;
}
