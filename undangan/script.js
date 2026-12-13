// ===== UBAH DI SINI =====
const ORTU_WANITA = "Bapak ........ & Ibu ........";
const ORTU_PRIA = "Bapak ........ & Ibu ........";
const REKENING = {bank:"Nama Bank", nomor:"", nama:""};
const MUSIK = "lagu.mp3";  // taruh file lagu di sebelah index.html
const DB = "";             // URL Google Apps Script (lihat apps-script.txt)
// ========================
const $ = id => document.getElementById(id);
$("ortuW").textContent = ORTU_WANITA; $("ortuP").textContent = ORTU_PRIA;
const to = new URLSearchParams(location.search).get("to");
if (to) $("guest").textContent = $("nama").value = $("wn").value = to;

const target = new Date("2026-12-29T10:00:00+07:00");
function tick(){
  const l = Math.max(0, target - Date.now());
  $("d").textContent = Math.floor(l/864e5); $("h").textContent = Math.floor(l/36e5)%24;
  $("m").textContent = Math.floor(l/6e4)%60; $("s").textContent = Math.floor(l/1e3)%60;
}
tick(); setInterval(tick,1000);

const load = () => { try { return JSON.parse(localStorage.getItem("ucapan")) || []; } catch(e){ return []; } };
let wishes = load();
function show(){
  $("list").replaceChildren(...wishes.map(w => {
    const d = document.createElement("div"); d.className = "wish";
    d.textContent = w.nama + "\n" + w.pesan; return d;
  }));
}
show();
if (DB) fetch(DB).then(r => r.json()).then(a => { wishes = a; show(); }).catch(()=>{});
async function save(data){
  if (DB) await fetch(DB, {method:"POST", mode:"no-cors", body:JSON.stringify(data)});
  else try { localStorage.setItem("rsvp-"+data.jenis, JSON.stringify(data)); } catch(e){}
}
$("hadir").onchange = () => $("jumlah").hidden = $("hadir").value !== "Hadir";
$("rsvp").onsubmit = async e => {
  e.preventDefault();
  const status = $("hadir").value;
  try {
    await save({jenis:"rsvp", nama:$("nama").value, status, jumlah: status === "Hadir" ? $("jumlah").value : 0});
    $("info").textContent = "Terima kasih, konfirmasi Anda sudah tercatat: " + status + " 🌿";
  } catch(e){ $("info").textContent = "Gagal mengirim, periksa internet lalu coba lagi."; }
};
$("wish").onsubmit = async e => {
  e.preventDefault();
  const w = {jenis:"ucapan", nama:$("wn").value, pesan:$("wt").value};
  try { await save(w); } catch(e){ alert("Gagal mengirim, coba lagi."); return; }
  wishes.unshift(w); show(); $("wt").value = "";
  if (!DB) try { localStorage.setItem("ucapan", JSON.stringify(wishes)); } catch(e){}
};

$("rekBtn").onclick = () => {
  $("rek").hidden = !$("rek").hidden;
  $("bank").textContent = REKENING.bank;
  $("no").textContent = REKENING.nomor || "Nomor rekening belum diisi";
  $("an").textContent = REKENING.nama && "a.n. " + REKENING.nama;
  $("copy").hidden = !REKENING.nomor;
};
$("copy").onclick = () => navigator.clipboard.writeText(REKENING.nomor).then(() => $("copy").textContent = "Tersalin ✓");

// Musik: pakai lagu.mp3, kalau belum ada pakai melodi lembut bawaan
const audio = new Audio(MUSIK); audio.loop = true;
let playing = false, ctx, timer, i = 0;
const nada = [262,330,392,523,392,330,220,262,330,440,330,262,175,220,262,349,262,220,196,247,294,392,294,247];
function melodi(){
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
  clearInterval(timer);
  timer = setInterval(() => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.frequency.value = nada[i++ % nada.length];
    g.gain.setValueAtTime(.1,t); g.gain.exponentialRampToValueAtTime(.001,t+1.4);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+1.5);
  }, 480);
}
function music(on){
  playing = on; $("music").textContent = on ? "❚❚" : "♪";
  if (!on) { audio.pause(); clearInterval(timer); return; }
  audio.play().catch(() => { if (playing) melodi(); });
}
$("music").onclick = () => music(!playing);
$("openBtn").onclick = () => { $("cover").classList.add("open"); document.body.classList.remove("lock"); music(true); };


// Bunga warna-warni di sudut tiap bagian
const warna = ["#d9777f","#e8a15c","#9d86b8","#e3bd4f","#7fa3b5"];
const bunga = (x,y,r,c) => `<g transform="translate(${x} ${y})">${[0,60,120,180,240,300].map(a=>`<ellipse cy="${-r}" rx="${r*.6}" ry="${r}" fill="${c}" opacity=".9" transform="rotate(${a})"/>`).join("")}<circle r="${r*.55}" fill="#f6d77a"/></g>`;
document.querySelectorAll("section").forEach((s,n) => {
  ["top:-18px;left:-22px","bottom:-18px;right:-22px"].forEach((pos,j) => {
    const c = k => warna[(n+j*2+k)%5];
    s.insertAdjacentHTML("beforeend", `<svg class="fl" style="${pos}" viewBox="0 0 120 120" aria-hidden="true"><g fill="#8a9a76"><ellipse cx="75" cy="30" rx="26" ry="9" transform="rotate(-25 75 30)"/><ellipse cx="30" cy="82" rx="9" ry="26" transform="rotate(-20 30 82)"/></g>${bunga(40,42,18,c(0))}${bunga(88,58,11,c(1))}${bunga(58,90,9,c(2))}</svg>`);
  });
});
const io = new IntersectionObserver(a => a.forEach(x => x.isIntersecting && x.target.classList.add("show")), {threshold:.15, rootMargin:"0px 0px -60px 0px"});
document.querySelectorAll(".reveal").forEach(e => io.observe(e));
for (let k=0;k<8;k++){
  const l = document.createElement("span"); l.className = "leaf"; l.textContent = k%2 ? "🌸" : "🍂";
  l.style.cssText = `left:${k*13}%;animation-duration:${11+k%4*3}s;animation-delay:${k*1.7}s`;
  document.body.append(l);
}
