// Pengiriman satu tujuan terverifikasi, tidak memuat data pelapor atau nomor tiket.
export async function notifPengaduan(env){
 const to=env.NOTIF_EMAIL_TO,from=env.NOTIF_EMAIL_FROM;
 if(!env.NOTIF_EMAIL?.send||!to||!from)return false;
 try{
  await env.NOTIF_EMAIL.send({to,from,subject:'[SDN 05 Tekarang] Pengaduan baru',
   text:'Terdapat pengaduan baru yang perlu ditindaklanjuti.\nMasuk ke Pelayanan Publik: https://layanan.sdn05tekarang.sch.id/petugas.html\nIsi pengaduan tersedia hanya bagi petugas berwenang.'});
  return true;
 }catch{console.warn('Notifikasi pengaduan gagal dikirim. Pengaduan tetap tersimpan.');return false;}
}
