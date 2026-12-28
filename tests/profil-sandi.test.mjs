import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, pbkdf2Sync } from 'node:crypto';
import { sekolah } from './d1.mjs';
import { adminOrigin } from '../worker/kendali.mjs';

const digest=s=>createHash('sha256').update(s).digest('hex');
const sandiBaru='Sandi-baru-fixture-2027';
function gagalkanAudit(sql){
  sql.exec("CREATE TRIGGER fixture_gagal_audit BEFORE INSERT ON audit_log WHEN NEW.aksi='ubah_sandi' BEGIN SELECT RAISE(ABORT,'fixture'); END");
}
test('perubahan sandi admin memeriksa sesi saat tulis dan mencabut sesi secara atomik',async t=>{
  const {call,env,verify,sql}=await sekolah(t);
  const lama=env.ADMIN_KEY=crypto.randomUUID();
  const login=async()=>{
    verify('belutmetik','admin_login');
    const r=await call({action:'admin_login',password:lama,turnstile:'uji'},adminOrigin);
    assert.equal(r.ok,true,r.error);
    return r.token;
  };
  const pin=await login(),lain=await login();
  const hashAwal=sql.prepare("SELECT v FROM setelan WHERE k='pw'").get().v;
  const b={action:'akun_sandi',scope:'admin',pin,password_lama:lama,password_baru:sandiBaru,konfirmasi:sandiBaru};
  const profile=pin=>call({action:'akun_profil',scope:'admin',pin});
  const prepare=env.DB.prepare.bind(env.DB);
  let revoke=true;
  t.mock.method(env.DB,'prepare',query=>{
    if(revoke&&query.startsWith('INSERT OR REPLACE INTO setelan(k,v) SELECT')){
      revoke=false;
      sql.prepare('DELETE FROM admin_sessions WHERE token=?').run(digest(pin));
    }
    return prepare(query);
  });
  assert.equal((await call(b,adminOrigin)).ok,false);
  assert.equal(revoke,false);
  assert.equal(sql.prepare("SELECT v FROM setelan WHERE k='pw'").get().v,hashAwal);
  assert.equal((await profile(lain)).ok,true);
  gagalkanAudit(sql);
  assert.equal((await call({...b,pin:lain},adminOrigin)).ok,false);
  assert.equal(sql.prepare("SELECT v FROM setelan WHERE k='pw'").get().v,hashAwal);
  assert.equal((await profile(lain)).ok,true);
  sql.exec('DROP TRIGGER fixture_gagal_audit');
  assert.equal((await call({...b,pin:lain},adminOrigin)).ok,true);
  assert.equal((await profile(lain)).ok,false);
  assert.equal(sql.prepare('SELECT count(*) n FROM admin_sessions').get().n,0);
  assert.equal(sql.prepare("SELECT count(*) n FROM audit_log WHERE aksi='ubah_sandi'").get().n,1);
  verify('belutmetik','admin_login');
  assert.equal((await call({action:'admin_login',password:sandiBaru,turnstile:'uji'},adminOrigin)).ok,true);
});
test('perubahan sandi pegawai menolak sesi dicabut dan rollback jika audit gagal',async t=>{
  const {call,env,verify,sql}=await sekolah(t);
  const lama='Sandi-lama-fixture-2027',salt='fixture';
  const hashAwal='pbkdf2:'+salt+':'+pbkdf2Sync(lama,salt,100000,32,'sha256').toString('hex');
  sql.prepare("UPDATE akun_pegawai SET hash=? WHERE id='p'").run(hashAwal);
  const login=async(pin=lama)=>{
    verify('humas','humas_login');
    const r=await call({action:'humas_login',username:'contoh',pin,turnstile:'uji'});
    assert.equal(r.ok,true,r.error);
    return r.token;
  };
  const pin=await login(),lain=await login();
  const b={action:'akun_sandi',scope:'humas',pin,password_lama:lama,password_baru:sandiBaru,konfirmasi:sandiBaru};
  const profile=pin=>call({action:'akun_profil',scope:'humas',pin});
  const prepare=env.DB.prepare.bind(env.DB);
  let revoke=true;
  t.mock.method(env.DB,'prepare',query=>{
    if(revoke&&query.startsWith('UPDATE akun_pegawai SET hash=?,versi=?')){
      revoke=false;
      sql.prepare('DELETE FROM akun_sesi WHERE token=?').run(digest('pegawai:humas:'+pin));
    }
    return prepare(query);
  });
  assert.equal((await call(b)).ok,false);
  assert.equal(revoke,false);
  assert.equal(sql.prepare("SELECT hash FROM akun_pegawai WHERE id='p'").get().hash,hashAwal);
  assert.equal((await profile(lain)).ok,true);
  gagalkanAudit(sql);
  assert.equal((await call({...b,pin:lain})).ok,false);
  assert.equal(sql.prepare("SELECT hash FROM akun_pegawai WHERE id='p'").get().hash,hashAwal);
  assert.equal((await profile(lain)).ok,true);
  sql.exec('DROP TRIGGER fixture_gagal_audit');
  assert.equal((await call({...b,pin:lain})).ok,true);
  assert.equal((await profile(lain)).ok,false);
  assert.equal(sql.prepare('SELECT count(*) n FROM akun_sesi').get().n,0);
  assert.equal(sql.prepare("SELECT count(*) n FROM audit_log WHERE aksi='ubah_sandi'").get().n,1);
  assert.ok(await login(sandiBaru));
});
