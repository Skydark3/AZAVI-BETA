"use client";
/* Botón flotante de WhatsApp. Aparece después del botón principal de la portada
   y se esconde donde ya hay un botón de WhatsApp o una barra fija (comparador). */
import { useEffect, useState } from "react";
import { enlaceWhatsApp } from "../modules/contact";
import { useStore } from "./StoreProvider";
import { Icon } from "./Icon";

const ZONAS = ".quick-quote, .join, .pie";

export function WhatsAppFlotante() {
  const { compare } = useStore();
  const [pasoPortada, setPasoPortada] = useState(false);
  const [tapado, setTapado] = useState(false);

  useEffect(() => {
    const revisar = () => {
      const cta = document.querySelector("[data-cta]");
      setPasoPortada(cta ? cta.getBoundingClientRect().bottom < 0 : true);
    };
    revisar();
    window.addEventListener("scroll", revisar, { passive: true });
    const vistos = new Set<Element>();
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => (e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)));
      setTapado(vistos.size > 0);
    });
    document.querySelectorAll(ZONAS).forEach((el) => io.observe(el));
    return () => {
      window.removeEventListener("scroll", revisar);
      io.disconnect();
    };
  }, []);

  const visible = pasoPortada && !tapado && compare.length === 0;
  return (
    <a
      className={`wa-flota${visible ? " visible" : ""}`}
      href={enlaceWhatsApp("Hola AZAVI, vengo de la web y quiero cotizar empaques.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      aria-hidden={visible ? undefined : true}
      tabIndex={visible ? undefined : -1}
    >
      <Icon name="whatsapp" />
    </a>
  );
}
