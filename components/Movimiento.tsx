"use client";
/* =========================================================
   Movimiento de la dirección de arte «Órbita»
   GSAP 3.13.0 (ScrollTrigger, SplitText) + Lenis 1.3.11
   Firma: «Del plano a tu empaque». El plano de la caja se dibuja
   con luz, un haz lo escanea y aparece la caja real; los productos
   entran en órbita y una estela lleva la mirada al botón principal.
   No pinta nada: solo anima lo que ya existe. Sin JavaScript o con
   «Reducir movimiento», la página se ve completa y quieta.
   ========================================================= */
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

/* Valores de movimiento de esta marca */
const M = {
  ease: "expo.out",
  easeIO: "power4.inOut",
  pop: "back.out(1.7)",
  dur: 1.1,
  stagger: 0.07,
  dist: 44,
  lerp: 0.085,
  flota: 4.6,
};
const DESPLAZAMIENTO_ANCLA = -96;

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) =>
  r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) =>
  Array.from(r.querySelectorAll<T>(s));

function safe<T>(nombre: string, fn: () => T): T | undefined {
  try {
    return fn();
  } catch (e) {
    console.warn(`[movimiento] ${nombre}`, e);
    return undefined;
  }
}

/* Deja un trazo SVG listo para dibujarse: oculto con el largo de su línea. */
function preparar(el: SVGGeometryElement) {
  const L = el.getTotalLength() + 2;
  el.style.strokeDasharray = `${L} ${L}`;
  el.style.strokeDashoffset = `${L}`;
  return L;
}

export function Movimiento() {
  useEffect(() => {
    const html = document.documentElement;
    const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const FINE = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    html.classList.add("mov");

    const limpiar: (() => void)[] = [];
    const escuchar = (
      obj: EventTarget,
      ev: string,
      fn: EventListener,
      opts?: AddEventListenerOptions,
    ) => {
      obj.addEventListener(ev, fn, opts);
      limpiar.push(() => obj.removeEventListener(ev, fn, opts));
    };
    const cadaCuadro = (fn: (tiempo: number) => void) => {
      gsap.ticker.add(fn);
      limpiar.push(() => gsap.ticker.remove(fn));
    };
    let lenis: Lenis | null = null;

    /* Todo lo que se crea aquí (y con ctx.add) se deshace al desmontar. */
    const ctx = gsap.context(() => {});
    const enCtx = (fn: () => void) => ctx.add(fn);

    ctx.add(() => {
      /* ---------- Menú: fondo más sólido al bajar ---------- */
      safe("menú", () => {
        const nav = $("[data-nav]");
        if (!nav) return;
        const marcar = () => nav.toggleAttribute("data-fondo", window.scrollY > 40);
        marcar();
        escuchar(window, "scroll", marcar, { passive: true });
      });

      /* ---------- Lenis conectado a ScrollTrigger ---------- */
      if (!RM)
        safe("lenis", () => {
          const l = new Lenis({
            lerp: M.lerp,
            smoothWheel: true,
            anchors: { offset: DESPLAZAMIENTO_ANCLA },
          });
          l.on("scroll", ScrollTrigger.update);
          cadaCuadro((t) => l.raf(t * 1000));
          gsap.ticker.lagSmoothing(0);
          limpiar.push(() => l.destroy());
          lenis = l;
        });

      /* Con una ventana abierta, la página de atrás se queda quieta: no se desplaza
         y se pausa todo el movimiento de fondo (ahorra batería y el desenfoque del fondo). */
      safe("ventana", () => {
        const dialogo = document.getElementById("modal");
        if (!dialogo) return;
        const revisar = () => {
          const abierta = dialogo.hasAttribute("open");
          html.classList.toggle("con-ventana", abierta);
          if (abierta) {
            lenis?.stop();
            gsap.globalTimeline.pause();
          } else {
            lenis?.start();
            gsap.globalTimeline.resume();
          }
        };
        const mo = new MutationObserver(revisar);
        mo.observe(dialogo, { attributes: true, attributeFilter: ["open"] });
        limpiar.push(() => {
          mo.disconnect();
          html.classList.remove("con-ventana");
          gsap.globalTimeline.resume();
        });
      });

      /* =========================================================
         Portada: animación firma
         ========================================================= */
      const portada = $("[data-portada]");
      if (portada) firmaDePortada(portada);

      /* =========================================================
         Secciones: un gesto protagonista por sección
         ========================================================= */
      /* Corre `fn` una sola vez: al llegar a `trigger`, o de inmediato si la
         página ya se cargó más abajo (por ejemplo, al recargar a media página). */
      const alLlegar = (trigger: Element, start: string, fn: () => void) => {
        let hecho = false;
        const una = () =>
          enCtx(() => {
            if (hecho) return;
            hecho = true;
            fn();
          });
        ScrollTrigger.create({
          trigger,
          start,
          end: "bottom top",
          once: true,
          onEnter: una,
          onEnterBack: una,
          onLeave: una,
        });
      };

      /* Catálogo: las tarjetas entran una sola vez, al llegar a la sección.
         Después, al filtrar u ordenar, aparecen sin desplazarse. */
      safe("catálogo", () => {
        const cat = $(".catalog");
        if (!cat) return;
        if (RM) {
          cat.dataset.visto = "1";
          return;
        }
        /* La tarjeta aparece con un fundido y la foto del empaque sube dentro de ella:
           los botones no se desplazan, así se pueden tocar desde el primer momento. */
        alLlegar(cat, "top 85%", () => {
          const cards = $$(".product-card", cat);
          gsap.fromTo(
            cards,
            { opacity: 0 },
            { opacity: 1, duration: 0.6, stagger: 0.06, ease: "power1.out", clearProps: "opacity" },
          );
          gsap.fromTo(
            cards.map((c) => c.querySelector(".product-image img")),
            { yPercent: 18, scale: 0.88 },
            { yPercent: 0, scale: 1, duration: 1, stagger: 0.06, ease: M.ease, clearProps: "transform" },
          );
          cat.dataset.visto = "1";
        });
      });

      if (!RM) {
        /* Titulares: líneas que suben desde una máscara */
        safe("titulares", () => {
          $$("[data-dividir]").forEach((el) => {
            SplitText.create(el, {
              type: "lines",
              mask: "lines",
              linesClass: "linea-split",
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.lines, {
                  yPercent: 115,
                  duration: M.dur,
                  stagger: 0.09,
                  ease: M.ease,
                  scrollTrigger: { trigger: el, start: "top 86%", once: true },
                }),
            });
          });
        });

        /* Categorías: las piezas se elevan en cascada */
        safe("categorías", () => {
          const cats = $$(".cat");
          if (!cats.length) return;
          gsap.set(cats, { opacity: 0, y: M.dist, scale: 0.96 });
          const elevar = (b: Element[]) =>
            enCtx(() => {
              gsap.to(b, {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: M.dur,
                stagger: M.stagger,
                ease: M.ease,
                clearProps: "transform",
              });
            });
          ScrollTrigger.batch(cats, {
            start: "top 92%",
            once: true,
            onEnter: elevar,
            onEnterBack: elevar,
            onLeave: elevar,
          });
        });

        /* Beneficios: se encienden los íconos uno tras otro */
        safe("beneficios", () => {
          const items = $$(".beneficio");
          if (items.length) {
            gsap.set(items, { opacity: 0, y: 30 });
            gsap.set($$(".beneficio__ico"), { scale: 0.4, opacity: 0 });
            const encender = (b: Element[]) =>
              enCtx(() => {
                gsap.to(b, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: M.ease });
                gsap.to(
                  b.map((x) => x.querySelector(".beneficio__ico")),
                  { scale: 1, opacity: 1, duration: 0.8, stagger: 0.1, delay: 0.2, ease: M.pop },
                );
              });
            ScrollTrigger.batch(items, {
              start: "top 88%",
              once: true,
              onEnter: encender,
              onEnterBack: encender,
              onLeave: encender,
            });
          }
          /* La bolsa flota y el cometa gira solo mientras la sección se ve. */
          const seccion = $(".beneficios");
          const bolsa = $("[data-flota]");
          if (seccion && bolsa) {
            const flota = gsap.to(bolsa, {
              y: -14,
              rotate: 2,
              duration: M.flota,
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
              paused: true,
            });
            ScrollTrigger.create({
              trigger: seccion,
              start: "top bottom",
              end: "bottom top",
              onToggle: (s) => {
                seccion.classList.toggle("quieta", !s.isActive);
                if (s.isActive) flota.play();
                else flota.pause();
              },
            });
          }
        });

        /* Cotizador: el panel se arma por partes */
        safe("cotizador", () => {
          const panel = $("[data-cotizador]");
          if (!panel) return;
          const partes = $$(
            ".quick-quote__cabeza, .quick-quote__producto, .qq-grupo, .qq-subir, .qq-total",
            panel,
          );
          gsap.set(panel, { opacity: 0, y: 50, rotateX: 8, transformPerspective: 1000 });
          gsap.set(partes, { opacity: 0, y: 18 });
          alLlegar(panel, "top 82%", () => {
            gsap
              .timeline()
              .to(panel, { opacity: 1, y: 0, rotateX: 0, duration: 1.1, ease: M.ease, clearProps: "transform" })
              .to(partes, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: M.ease, clearProps: "transform" }, 0.25);
          });
        });

        /* Únete: los hilos de luz se trazan */
        safe("únete", () => {
          const marco = $(".join__marco");
          const hilos = $$<SVGPathElement>(".join [data-trazo]");
          if (!marco || !hilos.length) return;
          hilos.forEach(preparar);
          alLlegar(marco, "top 75%", () => {
            gsap.to(hilos, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut", stagger: 0.2 });
          });
        });

        /* Pie: un brillo recorre el logo grande */
        safe("pie", () => {
          const stop = $(".pie__brillo");
          const pie = $(".pie");
          if (!stop || !pie) return;
          const brillo = gsap.fromTo(
            stop,
            { attr: { offset: 0.05 } },
            { attr: { offset: 0.95 }, duration: 3.6, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true },
          );
          ScrollTrigger.create({
            trigger: pie,
            start: "top bottom",
            end: "bottom top",
            onToggle: (s) => (s.isActive ? brillo.play() : brillo.pause()),
          });
        });
      }

      /* Cómo funciona: la línea de luz avanza con el scroll y enciende cada paso */
      safe("pasos", () => {
        const pista = $("[data-pista]");
        if (!pista) return;
        const svg = $<SVGSVGElement>(".pasos__linea", pista);
        const base = $<SVGPathElement>(".pasos__base", pista);
        const luz = $<SVGPathElement>(".pasos__luz", pista);
        const pasos = $$(".paso", pista);
        const nodos = $$(".paso__nodo", pista);
        if (!svg || !base || !luz || nodos.length < 2) return;
        let Lp = 0;
        const trazar = () => {
          const r = pista.getBoundingClientRect();
          svg.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`);
          const c = nodos.map((n) => {
            const b = n.getBoundingClientRect();
            return [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2];
          });
          const a = c[0];
          const z = c[c.length - 1];
          const d = `M${a[0]} ${a[1]}L${z[0]} ${z[1]}`;
          base.setAttribute("d", d);
          luz.setAttribute("d", d);
          Lp = luz.getTotalLength() + 2;
          luz.style.strokeDasharray = `${Lp} ${Lp}`;
        };
        trazar();
        if (RM) {
          luz.style.strokeDashoffset = "0";
          pasos.forEach((p) => p.classList.add("activo"));
          escuchar(window, "resize", trazar);
          return;
        }
        luz.style.strokeDashoffset = `${Lp}`;
        ScrollTrigger.create({
          trigger: pista,
          start: "top 72%",
          end: "bottom 62%",
          scrub: 0.6,
          onUpdate: (s) => {
            luz.style.strokeDashoffset = `${Lp * (1 - s.progress)}`;
            pasos.forEach((p, i) =>
              p.classList.toggle("activo", s.progress >= i / (pasos.length - 1) - 0.02),
            );
          },
          onRefresh: (s) => {
            trazar();
            luz.style.strokeDashoffset = `${Lp * (1 - s.progress)}`;
          },
        });
      });

      /* Si la página cambia de alto (filtros del catálogo), se recalculan los disparadores. */
      safe("recalcular", () => {
        const main = $("main");
        if (!main || !("ResizeObserver" in window)) return;
        let espera = 0;
        let alto = main.offsetHeight;
        const ro = new ResizeObserver(() => {
          if (Math.abs(main.offsetHeight - alto) < 2) return;
          alto = main.offsetHeight;
          window.clearTimeout(espera);
          espera = window.setTimeout(() => ScrollTrigger.refresh(), 180);
        });
        ro.observe(main);
        limpiar.push(() => {
          ro.disconnect();
          window.clearTimeout(espera);
        });
      });
      escuchar(window, "load", () => ScrollTrigger.refresh());
    });

    /* ---------- La firma de la portada ---------- */
    function firmaDePortada(portada: HTMLElement) {
      const P = {
        f: $$("[data-f]", portada),
        lineas: $$(".titular .linea-in", portada),
        lineasTodas: $$(".titular .linea", portada),
        banda: $(".titular .banda", portada),
        bandaTxt: $(".titular .banda-txt", portada),
        nucleo: $(".escena__nucleo", portada),
        orbitas: $(".escena__orbitas", portada),
        suelo: $(".escena__suelo", portada),
        troquel: $(".escena__troquel", portada),
        cortes: $$<SVGPathElement>(".escena__troquel .troquel__corte", portada),
        mascara: $<SVGPathElement>(".escena__troquel .troquel__mascara", portada),
        extras: $$(".escena__troquel .troquel__logo, .escena__troquel .troquel__area", portada),
        haz: $(".escena__haz", portada),
        estrella: $(".escena__estrella", portada),
        sats: $$(".satelite", portada),
        chips: $$(".chip-flota", portada),
        cta: $("[data-cta]", portada),
        estela: $(".estela", portada),
        guia: $<SVGPathElement>(".estela__guia", portada),
        mascaraE: $<SVGPathElement>(".estela__mascara", portada),
        cometa: $<SVGPathElement>(".estela__cometa", portada),
        halo: $<SVGPathElement>(".estela__halo", portada),
      };
      const {
        nucleo, cta, estela, guia, mascaraE, cometa, halo, mascara, estrella,
      } = P;
      if (!nucleo || !cta || !estela || !guia || !mascaraE || !cometa || !halo || !mascara || !estrella)
        return;

      let tlFirma: gsap.core.Timeline | null = null;
      const flotes: gsap.core.Tween[] = [];

      function trazarEstela() {
        const pr = portada.getBoundingClientRect();
        const nr = nucleo!.getBoundingClientRect();
        const br = cta!.getBoundingClientRect();
        estela!.setAttribute("viewBox", `0 0 ${pr.width} ${pr.height}`);
        let d: string;
        if (window.innerWidth >= 1000) {
          const sx = nr.left - pr.left + nr.width * 0.1;
          const sy = nr.top - pr.top + nr.height * 0.7;
          const ex = br.right - pr.left + 16;
          const ey = br.top - pr.top + br.height / 2;
          const dx = sx - ex;
          d = `M${sx} ${sy}C${sx - dx * 0.5} ${sy + 30},${ex + dx * 0.3} ${ey},${ex} ${ey}`;
        } else {
          const gx = pr.width + 14;
          const sx = nr.right - pr.left - nr.width * 0.12;
          const sy = nr.bottom - pr.top - nr.height * 0.18;
          const ex = br.right - pr.left - 30;
          const ey = br.top - pr.top - 3;
          d = `M${sx} ${sy}C${gx} ${sy + 40},${gx} ${ey - 70},${ex} ${ey}`;
        }
        [guia, mascaraE, cometa, halo].forEach((p) => p!.setAttribute("d", d));
        return cometa!.getTotalLength();
      }

      function ajustarEstela() {
        if (tlFirma && tlFirma.isActive()) return;
        trazarEstela();
        if (RM || tlFirma) gsap.set(mascaraE, { strokeDasharray: "none", strokeDashoffset: 0 });
      }

      function encender() {
        cta!.classList.remove("encendido");
        void cta!.offsetWidth;
        cta!.classList.add("encendido");
      }

      /* Estado final, quieto (menos movimiento o al saltar) */
      function estadoFinal() {
        gsap.set([P.f, nucleo, P.orbitas, estrella, P.sats, P.chips], {
          opacity: 1,
          clearProps: "transform,clipPath",
        });
        gsap.set(P.suelo, { opacity: 0.6 });
        gsap.set(P.lineas, { y: 0, yPercent: 0 });
        gsap.set(P.banda, { scaleX: 1 });
        gsap.set(P.bandaTxt, { color: "#0E0906" });
        gsap.set([P.troquel, P.haz, cometa, halo], { opacity: 0 });
        if (mascaraE!.getAttribute("d"))
          gsap.set(mascaraE, { strokeDasharray: "none", strokeDashoffset: 0 });
      }

      function firmaCompleta() {
        const L = trazarEstela();
        const seg = Math.min(140, L * 0.25);
        P.cortes.forEach(preparar);
        preparar(mascara!);
        preparar(mascaraE!);
        gsap.set(P.f, { opacity: 0, y: 18 });
        gsap.set(P.lineas, { y: 0, yPercent: 108 });
        gsap.set(P.banda, { scaleX: 0 });
        gsap.set(P.bandaTxt, { color: "#FEE0B0" });
        gsap.set(nucleo, { opacity: 0, scale: 0.35 });
        gsap.set(P.orbitas, { opacity: 0, scale: 0.72, rotate: -10, transformOrigin: "50% 50%" });
        gsap.set(P.suelo, { opacity: 0 });
        gsap.set(P.troquel, { opacity: 1 });
        gsap.set(P.cortes, { fillOpacity: 0 });
        gsap.set(P.extras, { opacity: 0 });
        gsap.set(estrella, { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" });
        gsap.set(P.haz, { opacity: 0, y: 0 });
        gsap.set(P.sats, { opacity: 0, scale: 0.4, rotate: (i: number) => [-14, 10, -8][i] ?? 0 });
        gsap.set(P.chips, { opacity: 0, y: 16, scale: 0.94 });
        gsap.set([cometa, halo], { opacity: 0, strokeDasharray: `${seg} ${L + seg}`, strokeDashoffset: seg });
        html.classList.add("listo");

        return gsap
          .timeline({ defaults: { ease: M.ease } })
          .to(nucleo, { opacity: 1, scale: 1, duration: 1.5 }, 0)
          .to(P.suelo, { opacity: 0.6, duration: 1.2, ease: "power2.out" }, 0.1)
          .to(P.orbitas, { opacity: 1, scale: 1, rotate: 0, duration: 1.8 }, 0.15)
          .to(P.cortes, { strokeDashoffset: 0, duration: 1.05, ease: "power2.inOut", stagger: 0.1 }, 0.25)
          .to(mascara, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" }, 0.7)
          .to(P.cortes, { fillOpacity: 1, duration: 0.4 }, 1.0)
          .to(P.extras, { opacity: 1, duration: 0.35 }, 1.0)
          /* el haz escanea y aparece la caja real */
          .set(P.haz, { opacity: 1 }, 1.35)
          .set(estrella, { opacity: 1 }, 1.35)
          .to(P.haz, { y: () => estrella!.offsetHeight, duration: 0.95, ease: "power2.inOut" }, 1.35)
          .to(estrella, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.95, ease: "power2.inOut" }, 1.35)
          .to(P.troquel, { opacity: 0, duration: 0.7, ease: "power1.in" }, 1.5)
          .to(P.haz, { opacity: 0, duration: 0.25 }, 2.2)
          .set(estrella, { clearProps: "clipPath" }, 2.35)
          /* entran los productos en órbita */
          .to(P.sats, { opacity: 1, scale: 1, rotate: 0, duration: 1.1, ease: M.pop, stagger: 0.12 }, 1.95)
          .to(P.chips, { opacity: 1, y: 0, scale: 1, duration: 0.9, stagger: 0.1 }, 2.25)
          /* el texto, en paralelo */
          .to(P.f[0] ?? [], { opacity: 1, y: 0, duration: 0.8 }, 0.2)
          .to(P.lineas, { yPercent: 0, duration: 1.1, stagger: 0.09 }, 0.35)
          .to(P.banda, { scaleX: 1, duration: 0.75, ease: M.easeIO }, 1.0)
          .to(P.bandaTxt, { color: "#0E0906", duration: 0.3, ease: "none" }, 1.3)
          .to(P.f.slice(1), { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 }, 1.05)
          /* la estela lleva la mirada al botón */
          .to(mascaraE, { strokeDashoffset: 0, duration: 1.0, ease: "power2.inOut" }, 2.55)
          .set(cometa, { opacity: 1 }, 2.55)
          .set(halo, { opacity: 0.55 }, 2.55)
          .to([cometa, halo], { strokeDashoffset: -L, duration: 1.0, ease: "power2.inOut" }, 2.55)
          .set([cometa, halo], { opacity: 0 }, 3.56)
          .add(encender, 3.4)
          .add(() => reposo(true), 3.0);
      }

      /* Versión sin desplazamientos para «Reducir movimiento» */
      function firmaSuave() {
        estadoFinal();
        const todo = [nucleo, P.orbitas, estrella, ...P.sats, ...P.chips, ...P.f, ...P.lineasTodas];
        gsap.set(todo, { opacity: 0 });
        return gsap.timeline().to(todo, { opacity: 1, duration: 0.6, stagger: 0.05, ease: "none" });
      }

      /* Reposo: flotan suave (y siguen al mouse, abajo) */
      function reposo(activar: boolean) {
        if (RM) return;
        if (!flotes.length)
          enCtx(() => {
            flotes.push(
              gsap.to(estrella, { y: -10, rotate: -1.2, duration: M.flota, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
            );
            P.sats.forEach((s, i) =>
              flotes.push(
                gsap.to(s, {
                  y: [-12, 10, -9][i] ?? -8,
                  rotate: [3, -2.5, 2][i] ?? 2,
                  duration: M.flota * ([0.85, 1.1, 0.95][i] ?? 1),
                  ease: "sine.inOut",
                  yoyo: true,
                  repeat: -1,
                  delay: i * 0.4,
                  paused: true,
                }),
              ),
            );
            P.chips.forEach((c, i) =>
              flotes.push(
                gsap.to(c, {
                  y: [-6, 5, -5][i] ?? -5,
                  duration: M.flota * ([1.2, 0.9, 1.05][i] ?? 1),
                  ease: "sine.inOut",
                  yoyo: true,
                  repeat: -1,
                  delay: 0.3 + i * 0.5,
                  paused: true,
                }),
              ),
            );
            flotes.push(
              gsap.to(nucleo, { scale: 1.035, duration: M.flota * 0.8, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
            );
          });
        flotes.forEach((t) => (activar ? t.play() : t.pause()));
      }

      function correrFirma() {
        enCtx(() => {
          tlFirma?.kill();
          reposo(false);
          flotes.forEach((t) => t.pause(0));
          tlFirma = RM ? firmaSuave() : firmaCompleta();
        });
      }

      safe("firma", () => {
        if (RM) {
          trazarEstela();
          estadoFinal();
          html.classList.add("listo");
        } else {
          /* fuentes listas o 1,2 s, lo que pase primero */
          let arrancado = false;
          let vivo = true;
          limpiar.push(() => {
            vivo = false;
          });
          let interactuo = false;
          const arrancar = () => {
            if (arrancado || !vivo) return;
            arrancado = true;
            const r = portada.getBoundingClientRect();
            const aLaVista = r.bottom > 0 && r.top < window.innerHeight;
            /* Si la portada no se ve (recarga a media página) o la persona ya está
               usando la página, se muestra quieta: la firma solo se ve una vez y entera. */
            if (!aLaVista || interactuo) {
              trazarEstela();
              estadoFinal();
              html.classList.add("listo");
              if (aLaVista) reposo(true);
              return;
            }
            correrFirma();
          };
          const tiempo = window.setTimeout(arrancar, 1200);
          limpiar.push(() => window.clearTimeout(tiempo));
          document.fonts?.ready.then(arrancar);
          /* el intro se salta con un toque, una tecla, la rueda o al entrar a un campo */
          const saltar = () => {
            interactuo = true;
            if (tlFirma && tlFirma.isActive()) tlFirma.progress(1);
          };
          ["pointerdown", "keydown", "wheel", "focusin"].forEach((ev) =>
            escuchar(window, ev, saltar, { passive: true }),
          );
        }
        let ancho = window.innerWidth;
        escuchar(window, "resize", () => {
          if (Math.abs(window.innerWidth - ancho) < 2) return;
          ancho = window.innerWidth;
          ajustarEstela();
        });
        escuchar(window, "load", ajustarEstela);
        document.fonts?.ready.then(() => {
          if (html.classList.contains("mov")) ajustarEstela();
        });
        /* fuera de pantalla, la portada descansa */
        ScrollTrigger.create({
          trigger: portada,
          start: "top top",
          end: "bottom top",
          onLeave: () => {
            portada.classList.add("quieta");
            reposo(false);
          },
          onEnterBack: () => {
            portada.classList.remove("quieta");
            if (!tlFirma || !tlFirma.isActive()) reposo(true);
          },
        });
      });

      /* Paralaje con el mouse: cada capa se mueve según su profundidad */
      if (FINE && !RM)
        safe("paralaje", () => {
          const capas = $$("[data-capa]", portada).map((el) => ({
            el,
            d: parseFloat(el.dataset.capa ?? "0"),
            x: 0,
            y: 0,
          }));
          let tx = 0;
          let ty = 0;
          let activo = true;
          escuchar(portada, "pointermove", (e) => {
            const p = e as PointerEvent;
            tx = (p.clientX / window.innerWidth) * 2 - 1;
            ty = (p.clientY / window.innerHeight) * 2 - 1;
          });
          escuchar(portada, "pointerleave", () => {
            tx = 0;
            ty = 0;
          });
          ScrollTrigger.create({
            trigger: portada,
            start: "top bottom",
            end: "bottom top",
            onToggle: (s) => {
              activo = s.isActive;
            },
          });
          cadaCuadro(() => {
            if (!activo || html.classList.contains("con-ventana")) return;
            capas.forEach((c) => {
              const dx = tx * c.d - c.x;
              const dy = ty * c.d * 0.6 - c.y;
              /* quieto: no se vuelve a pintar */
              if (Math.abs(dx) < 0.02 && Math.abs(dy) < 0.02) return;
              c.x += dx * 0.06;
              c.y += dy * 0.06;
              c.el.style.translate = `${c.x.toFixed(2)}px ${c.y.toFixed(2)}px`;
            });
          });
          limpiar.push(() => capas.forEach((c) => (c.el.style.translate = "")));
        });
    }

    return () => {
      limpiar.forEach((fn) => fn());
      ctx.revert();
      html.classList.remove("mov", "listo");
    };
  }, []);

  return null;
}
