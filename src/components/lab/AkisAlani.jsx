import React, { useEffect, useRef, useState } from "react";
import { sahneKur, konum } from "./ortak";
import { perlin } from "./gurultu";
import { Kaydirici } from "./Kontroller";

// 21 · Akış alanı: her noktanın yönünü Perlin gürültüsü belirler; parçacıklar bu alanda yürürken arkalarında ince
// mürekkep izi bırakır. Çizim birikir ve yaklaşık on saniyede tamamlanır, sonra döngü durur. Mürekkep hep siyah
// çizilir; koyu temada tuval CSS ile tersine çevrilir, böylece biriken çizim de temaya uyar. İmleç yakınında alan
// girdap gibi döner.

const SURE = 10;

const AkisAlani = ({ m }) => {
  const tuvalRef = useRef(null);
  const api = useRef(null);
  const [ayar, setAyar] = useState({ olcek: 3, kivrim: 2 });
  const ayarRef = useRef(ayar);
  // fixed first seed keeps the prerendered page and hydration identical; "new seed" randomises
  const [tohum, setTohum] = useState(2026);
  const tohumRef = useRef(tohum);

  useEffect(() => {
    const tuval = tuvalRef.current;
    let n = 0, X = new Float32Array(0), Y = new Float32Array(0), O = new Float32Array(0), gurultu = perlin(tohumRef.current), z = 0, gecen = 0, imlec = null, sh = null;
    let gorunur = false, bekleyen = 0;

    const dogur = (i, W, H) => { X[i] = Math.random() * W; Y[i] = Math.random() * H; O[i] = 40 + Math.random() * 160; };
    const bastan = (s) => {
      n = s.W < 600 ? 700 : 1400;
      X = new Float32Array(n); Y = new Float32Array(n); O = new Float32Array(n);
      for (let i = 0; i < n; i++) dogur(i, s.W, s.H);
      gurultu = perlin(tohumRef.current); z = 0; gecen = 0;
      s.c.clearRect(0, 0, s.W, s.H);
    };

    const adim = (dt, s) => {
      const { c, W, H } = s, A = ayarRef.current, k = A.olcek / 1000, kv = A.kivrim * Math.PI;
      gecen += dt; z += dt * 0.08;
      c.strokeStyle = "rgba(0,0,0,0.07)"; c.lineWidth = 0.8; c.beginPath();
      for (let i = 0; i < n; i++) {
        let a = gurultu(X[i] * k, Y[i] * k, z) * kv;
        if (imlec) {
          const dx = X[i] - imlec.x, dy = Y[i] - imlec.y, d = Math.hypot(dx, dy);
          if (d < 140) a = a * (d / 140) + (Math.atan2(dy, dx) + Math.PI / 2) * (1 - d / 140);
        }
        const nx = X[i] + Math.cos(a) * 1.4, ny = Y[i] + Math.sin(a) * 1.4;
        c.moveTo(X[i], Y[i]); c.lineTo(nx, ny);
        X[i] = nx; Y[i] = ny; O[i]--;
        if (O[i] <= 0 || nx < 0 || ny < 0 || nx > W || ny > H) dogur(i, W, H);
      }
      c.stroke();
      return gecen < SURE || !!imlec;
    };
    // Hareket azaltmada çizim canlandırılmaz: aynı on saniyelik birikim tek seferde, hazır görüntü olarak çizilir
    const hemen = (s) => { for (let i = 0; i < SURE * 60; i++) adim(1 / 60, s); };
    const basla = (s) => { if (s.az) { if (gorunur) hemen(s); } else s.uyandir(); };

    sh = sahneKur(tuval, {
      otomatik: false,
      gorunurluk: (v) => { gorunur = v; if (v && gecen === 0) basla(sh); },
      boyut: (s) => { bastan(s); basla(s); },
      adim,
    });

    const hareket = (e) => { if (e.pointerType === "mouse" && !e.buttons) return; imlec = konum(e, tuval); sh.uyandir(); };
    const cik = () => { imlec = null; };
    tuval.addEventListener("pointerdown", hareket);
    tuval.addEventListener("pointermove", hareket);
    tuval.addEventListener("pointerup", cik);
    tuval.addEventListener("pointerleave", cik);
    tuval.addEventListener("pointercancel", cik);
    api.current = {
      yeni: () => {
        bastan(sh);
        // kaydırıcı sürüklenirken hazır görüntü her olayda baştan hesaplanmasın
        if (sh.az) { clearTimeout(bekleyen); bekleyen = setTimeout(() => hemen(sh), 120); } else sh.uyandir();
      },
    };
    return () => {
      clearTimeout(bekleyen); sh.yok();
      tuval.removeEventListener("pointerdown", hareket); tuval.removeEventListener("pointermove", hareket);
      tuval.removeEventListener("pointerup", cik); tuval.removeEventListener("pointerleave", cik); tuval.removeEventListener("pointercancel", cik);
    };
  }, []);

  const yeniTohum = () => { const t = 1 + Math.floor(Math.random() * 9999); tohumRef.current = t; setTohum(t); api.current?.yeni(); };
  const degistir = (k, v) => { const y = { ...ayarRef.current, [k]: v }; ayarRef.current = y; setAyar(y); api.current?.yeni(); };

  return (
    <>
      <div className="lbd-sahne lbd-akis">
        <canvas ref={tuvalRef} className="lbd-tuval lbd-dokun" aria-hidden="true" />
        <p className="lbd-not">{m.tohum} {tohum}</p>
      </div>
      <div className="lbd-kaylar">
        <Kaydirici ad={m.olcek} min={1} max={8} adim={0.5} deger={ayar.olcek} onChange={(v) => degistir("olcek", v)} goster={(v) => v.toFixed(1)} />
        <Kaydirici ad={m.kivrim} min={1} max={6} adim={0.5} deger={ayar.kivrim} onChange={(v) => degistir("kivrim", v)} goster={(v) => v.toFixed(1)} />
      </div>
      <div className="lbd-dugmeler">
        <button type="button" className="lbd-dugme ana" onClick={yeniTohum}>{m.yeni}</button>
      </div>
    </>
  );
};

export default AkisAlani;
