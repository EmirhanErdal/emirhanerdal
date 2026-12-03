import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import Matter from "matter-js";

// Kapalı bir kutuda fizik: içindeki öğeler (hap ya da kare) yerçekimiyle düşer, çarpışır, duvarlara ve birbirine
// yaslanır. Masaüstünde fareyle tutulup fırlatılır; dokunmatikte dokunulan öğe zıplar (sayfa kaydırması bozulmasın).
// Öğelerin boyu DOM'dan ölçülür, çizim DOM'la yapılır (keskin, stillenebilir). Dışarıdan ref ile: zıplat(),
// yercekimiCevir(), sifirla(). Görünmezken durur; hareket azaltma tercihinde öğeler altta sıralı ve hareketsizdir.
const { Engine, Runner, Bodies, Body, Composite, Mouse, MouseConstraint, Events, Query, Sleeping } = Matter;

const FizikKutu = forwardRef(({ ogeler, className = "", tavan = true, gecikme = 0, onTut }, disRef) => {
  const alanRef = useRef(null);
  const elRef = useRef([]);
  const api = useRef({});
  useImperativeHandle(disRef, () => ({
    zipla: () => api.current.zipla?.(),
    yercekimiCevir: () => api.current.cevir?.(),
    sifirla: () => api.current.sifirla?.(),
  }), []);

  useEffect(() => {
    const alan = alanRef.current;
    if (!alan) return undefined;
    const els = elRef.current.slice(0, ogeler.length).filter(Boolean);
    let r = alan.getBoundingClientRect();
    const boy = els.map((el) => ({ w: el.offsetWidth, h: el.offsetHeight }));
    const azalt = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dokunmatik = window.matchMedia("(pointer: coarse)").matches;

    if (azalt) {
      // hareketsiz: alttan yukarı satır satır diz
      let x = 12, y = r.height - 12;
      let satirBoy = 0;
      els.forEach((el, i) => {
        const b = boy[i];
        if (x + b.w > r.width - 12) { x = 12; y -= satirBoy + 8; satirBoy = 0; }
        el.style.transform = `translate(${x}px, ${y - b.h}px)`;
        x += b.w + 8; satirBoy = Math.max(satirBoy, b.h);
      });
      return undefined;
    }

    const motor = Engine.create({ gravity: { x: 0, y: 1 }, enableSleeping: true });
    const dunya = motor.world;
    const kosucu = Runner.create();
    let duvarlar = [];
    const duvarKur = () => {
      if (duvarlar.length) Composite.remove(dunya, duvarlar);
      const K = 400;
      duvarlar = [
        Bodies.rectangle(r.width / 2, r.height + K / 2, r.width + K * 2, K, { isStatic: true }),
        Bodies.rectangle(-K / 2, r.height / 2, K, r.height * 4, { isStatic: true }),
        Bodies.rectangle(r.width + K / 2, r.height / 2, K, r.height * 4, { isStatic: true }),
      ];
      if (tavan) duvarlar.push(Bodies.rectangle(r.width / 2, -K / 2, r.width + K * 2, K, { isStatic: true }));
      Composite.add(dunya, duvarlar);
    };
    const baslangic = (i) => ({ x: 30 + Math.random() * Math.max(10, r.width - 60), y: tavan ? 20 + Math.random() * r.height * 0.35 : -60 - i * 40 });
    const govdeler = els.map((el, i) => {
      const { w, h } = boy[i];
      const p = baslangic(i);
      const kare = Math.abs(w - h) < 4;
      const b = Bodies.rectangle(p.x, p.y, w, h, {
        chamfer: { radius: kare ? w * 0.24 : h / 2 - 0.5 }, restitution: 0.35, friction: 0.3, frictionAir: 0.014, density: 0.0018, angle: (Math.random() - 0.5) * 0.8,
      });
      b.el = el; b.w = w; b.h = h;
      return b;
    });
    duvarKur();
    // ilk düşüş biraz gecikmeli başlasın (sayfa açılış animasyonuyla çakışmasın)
    govdeler.forEach((b) => { b.el.style.transform = `translate3d(${b.position.x - b.w / 2}px, ${b.position.y - b.h / 2}px, 0) rotate(${b.angle}rad)`; });
    const baslat = setTimeout(() => { Composite.add(dunya, govdeler); Runner.run(kosucu, motor); }, gecikme);

    let fare = null, kisit = null;
    if (!dokunmatik) {
      fare = Mouse.create(alan);
      fare.pixelRatio = 1;
      fare.element.removeEventListener("wheel", fare.mousewheel);
      fare.element.removeEventListener("mousewheel", fare.mousewheel);
      fare.element.removeEventListener("DOMMouseScroll", fare.mousewheel);
      kisit = MouseConstraint.create(motor, { mouse: fare, constraint: { stiffness: 0.2, damping: 0.1, render: { visible: false } } });
      Composite.add(dunya, kisit);
      Events.on(kisit, "startdrag", (e) => { alan.classList.add("tutuyor"); e.body?.el?.classList.add("tutulan"); onTut?.(); });
      Events.on(kisit, "enddrag", (e) => { alan.classList.remove("tutuyor"); e.body?.el?.classList.remove("tutulan"); });
    }
    // fare kutudan çıkınca tutulan öğe bırakılsın (kenarda takılı kalmasın)
    const cik = () => { if (fare) { fare.button = -1; } alan.classList.remove("tutuyor", "ikon-ustu"); };
    const hareket = (e) => {
      const q = alan.getBoundingClientRect();
      alan.classList.toggle("ikon-ustu", Query.point(govdeler, { x: e.clientX - q.left, y: e.clientY - q.top }).length > 0);
    };
    const dokun = (e) => {
      const q = alan.getBoundingClientRect();
      Query.point(govdeler, { x: e.clientX - q.left, y: e.clientY - q.top }).forEach((b) => {
        Sleeping.set(b, false); Body.setVelocity(b, { x: (Math.random() - 0.5) * 12, y: -16 * Math.sign(motor.gravity.y || 1) }); Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.3);
      });
    };
    alan.addEventListener("pointermove", hareket);
    alan.addEventListener("pointerleave", cik);
    if (dokunmatik) alan.addEventListener("pointerdown", dokun);

    Events.on(motor, "afterUpdate", () => {
      for (const b of govdeler) {
        b.el.style.transform = `translate3d(${b.position.x - b.w / 2}px, ${b.position.y - b.h / 2}px, 0) rotate(${b.angle}rad)`;
        if (b.position.y > r.height + 300 || b.position.y < -900 || b.position.x < -300 || b.position.x > r.width + 300) {
          Body.setPosition(b, baslangic(0)); Body.setVelocity(b, { x: 0, y: 0 });
        }
      }
    });

    api.current = {
      zipla: () => govdeler.forEach((b) => { Sleeping.set(b, false); Body.setVelocity(b, { x: (Math.random() - 0.5) * 16, y: -(10 + Math.random() * 12) * Math.sign(motor.gravity.y || 1) }); Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.4); }),
      cevir: () => { motor.gravity.y *= -1; govdeler.forEach((b) => Sleeping.set(b, false)); return motor.gravity.y; },
      sifirla: () => { motor.gravity.y = 1; govdeler.forEach((b, i) => { Sleeping.set(b, false); Body.setPosition(b, baslangic(i)); Body.setVelocity(b, { x: 0, y: 0 }); Body.setAngle(b, (Math.random() - 0.5) * 0.8); }); },
    };

    let zam = 0;
    const ro = new ResizeObserver(() => { clearTimeout(zam); zam = setTimeout(() => { r = alan.getBoundingClientRect(); duvarKur(); govdeler.forEach((b) => Sleeping.set(b, false)); }, 120); });
    ro.observe(alan);
    const io = new IntersectionObserver(([e]) => { kosucu.enabled = e.isIntersecting; });
    io.observe(alan);
    return () => {
      clearTimeout(baslat); clearTimeout(zam);
      Runner.stop(kosucu); Engine.clear(motor); Composite.clear(dunya, false);
      if (fare) Mouse.clearSourceEvents?.(fare);
      alan.removeEventListener("pointermove", hareket); alan.removeEventListener("pointerleave", cik); alan.removeEventListener("pointerdown", dokun);
      ro.disconnect(); io.disconnect(); api.current = {};
    };
  }, [ogeler, tavan, gecikme, onTut]);

  return (
    <div ref={alanRef} className={`fk ${className}`}>
      {ogeler.map((o, i) => (
        <span key={o.anahtar} ref={(el) => { elRef.current[i] = el; }} className={`fk-oge ${o.sinif || ""}`} style={o.stil}>{o.icerik}</span>
      ))}
    </div>
  );
});

export default FizikKutu;
