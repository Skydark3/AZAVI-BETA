/* Secciones fijas de la portada con la dirección de arte «Órbita».
   El movimiento lo agrega components/Movimiento.tsx; sin JavaScript todo se ve completo. */
import { Action } from "./StoreProvider";
import { Icon, Pico } from "./Icon";
import { LetrasLogo, Logo } from "./Logo";
import { enlaceWhatsApp, WHATSAPP_VISIBLE } from "../modules/contact";

/* Cintas de luz naranja del fondo (se usan en la portada y en la banda de proveedores). */
function Cintas({ id, ancho = 1440, alto = 900 }: { id: string; ancho?: number; alto?: number }) {
  const g = `${id}-g`;
  return (
    <svg
      className="cintas"
      viewBox={`0 0 ${ancho} ${alto}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={g} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#C25E11" stopOpacity="0" />
          <stop offset=".35" stopColor="#C25E11" />
          <stop offset=".7" stopColor="#F4812A" />
          <stop offset="1" stopColor="#FEE0B0" stopOpacity=".2" />
        </linearGradient>
        <filter id={`${id}-difusa`} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="28" />
        </filter>
        <filter id={`${id}-suave`} x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <path className="cinta cinta--ancha" d="M-160 880C260 770 600 930 960 650S1380 250 1600 160" stroke={`url(#${g})`} strokeWidth="90" filter={`url(#${id}-difusa)`} />
      <path className="cinta cinta--media" d="M-160 930C300 820 660 960 1010 690S1420 330 1620 250" stroke={`url(#${g})`} strokeWidth="16" filter={`url(#${id}-suave)`} />
      <path className="cinta cinta--hilo" data-trazo d="M-120 850C280 745 610 880 945 625S1360 235 1560 145" stroke={`url(#${g})`} strokeWidth="2.2" />
      <path className="cinta cinta--hilo" data-trazo d="M-120 960C330 860 700 990 1050 720S1440 370 1640 300" stroke={`url(#${g})`} strokeWidth="1.2" />
    </svg>
  );
}

/* ============ Portada: «Del plano a tu empaque» ============ */
export function Hero() {
  return (
    <section className="portada" id="inicio" data-portada>
      <div className="portada__fondo" aria-hidden="true">
        <div className="portada__rejilla" />
        <Cintas id="cintas-portada" />
        <div className="portada__grano" />
      </div>

      <div className="portada__marco">
        <div className="portada__texto">
          <p className="eyebrow-luz" data-f>
            <span className="punto-vivo" aria-hidden="true" />
            El punto de encuentro del packaging
          </p>
          <h1 className="titular" aria-label="Todo tu empaque, en un solo lugar.">
            <span className="linea linea--par" aria-hidden="true">
              <span className="linea-in">Todo tu</span>
            </span>{" "}
            <span className="linea linea--par" aria-hidden="true">
              <span className="linea-in">
                <span className="banda-palabra">
                  <i className="banda" />
                  <span className="banda-txt">empaque,</span>
                </span>
              </span>
            </span>{" "}
            <span className="linea" aria-hidden="true">
              <span className="linea-in">en un solo</span>
            </span>{" "}
            <span className="linea" aria-hidden="true">
              <span className="linea-in">lugar.</span>
            </span>
          </h1>
          <p className="portada__intro" data-f>
            Encuentra, compara y cotiza empaques de distintos proveedores. En
            unos cuantos clics y sin esperar días.
          </p>
          <div className="portada__acciones" data-f>
            <a className="cta" href="#catalogo" data-cta>
              <span>Explorar y cotizar empaques</span>
              <Icon name="arrow" />
            </a>
          </div>
          <ul className="portada__datos" data-f>
            <li>
              <Icon name="box" /> Desde pequeñas cantidades
            </li>
            <li>
              <Icon name="bolt" /> Cotiza en segundos
            </li>
          </ul>
          <p className="portada__prov" data-f>
            ¿Fabricas empaques?{" "}
            <Action className="enlace-sec" role="supplier" action="register">
              Soy proveedor <Icon name="diagonal" />
            </Action>
          </p>
        </div>

        <div className="escena" data-escena>
          <div className="escena__suelo" aria-hidden="true" />
          <div className="escena__nucleo" aria-hidden="true" data-capa="12" />
          <svg className="escena__orbitas" viewBox="0 0 600 600" aria-hidden="true" focusable="false" data-capa="6">
            <g fill="none">
              <ellipse className="orbita" cx="300" cy="300" rx="292" ry="118" transform="rotate(-16 300 300)" pathLength={1000} />
              <ellipse className="orbita orbita--punteada" cx="300" cy="300" rx="262" ry="196" transform="rotate(22 300 300)" pathLength={1000} />
              <ellipse className="orbita orbita--tenue" cx="300" cy="300" rx="226" ry="226" pathLength={1000} />
              <ellipse className="cometa" cx="300" cy="300" rx="292" ry="118" transform="rotate(-16 300 300)" pathLength={1000} />
              <ellipse className="cometa cometa--b" cx="300" cy="300" rx="262" ry="196" transform="rotate(22 300 300)" pathLength={1000} />
            </g>
            <g>
              <circle className="nodo" cx="27" cy="352" r="4.5" />
              <circle className="nodo" cx="566" cy="230" r="3.5" />
              <circle className="nodo" cx="168" cy="517" r="3" />
            </g>
          </svg>

          {/* El plano (troquel) de la caja, que se dibuja con luz */}
          <svg className="escena__troquel" viewBox="0 0 440 330" aria-hidden="true" focusable="false">
            <defs>
              <mask id="m-pliegues" maskUnits="userSpaceOnUse" x="0" y="0" width="440" height="330">
                <path className="troquel__mascara" d="M140 60H300M140 110H300M140 220H300M140 270H300M140 110V220M300 110V220M90 110V220M350 110V220" stroke="#fff" strokeWidth="8" fill="none" />
              </mask>
            </defs>
            <g className="troquel__brillo" fill="none" strokeLinejoin="round" strokeLinecap="round">
              <path className="troquel__corte" d="M140 14H300V110H350L392 124V206L350 220H300V270L284 286H156L140 270V220H90L48 206V124L90 110H140Z" />
              <path className="troquel__corte troquel__corte--b" d="M152 14L158 3H282L288 14" />
            </g>
            <g className="troquel__pliegues" mask="url(#m-pliegues)" fill="none">
              <path d="M140 60H300M140 110H300M140 220H300M140 270H300M140 110V220M300 110V220M90 110V220M350 110V220" />
            </g>
            <LetrasLogo className="troquel__logo" transform="translate(178 151) scale(0.0925)" />
            <rect className="troquel__area" x="160" y="126" width="120" height="78" rx="6" />
          </svg>

          <div className="escena__haz" aria-hidden="true" />
          <img className="escena__estrella" src="/assets/productos/envio.webp" width={438} height={312} alt="Caja de envío naranja con la marca AZAVI, rodeada de una bolsa kraft, una caja para torta y una caja para pizza" data-capa="20" fetchPriority="high" />
          <img className="satelite satelite--bolsa" src="/assets/productos/bolsa.webp" width={300} height={440} alt="" data-capa="34" />
          <img className="satelite satelite--torta" src="/assets/productos/torta.webp" width={444} height={350} alt="" data-capa="28" />
          <img className="satelite satelite--pizza" src="/assets/productos/pizza.webp" width={468} height={288} alt="" data-capa="40" />

          <div className="chip-flota chip-flota--a" aria-hidden="true">
            <span className="punto-vivo" />
            Cotiza en segundos
          </div>
          <div className="chip-flota chip-flota--b" aria-hidden="true">
            <img src="/assets/productos/envio.webp" width={438} height={312} alt="" />
            <span>
              <strong>Caja de envío personalizada</strong>
              <small>desde S/ 3.20 c/u</small>
            </span>
          </div>
          <div className="chip-flota chip-flota--c" aria-hidden="true">
            <Icon name="box" /> Desde 50 u.
          </div>
        </div>
      </div>

      {/* La estela de luz que va de la caja al botón (la traza el movimiento) */}
      <svg className="estela" aria-hidden="true" focusable="false">
        <defs>
          <mask id="m-estela" maskUnits="userSpaceOnUse">
            <path className="estela__mascara" stroke="#fff" strokeWidth="10" fill="none" />
          </mask>
          <filter id="f-cometa" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" />
          </filter>
        </defs>
        <path className="estela__guia" mask="url(#m-estela)" />
        <path className="estela__halo" filter="url(#f-cometa)" />
        <path className="estela__cometa" />
      </svg>
    </section>
  );
}

/* ============ Beneficios ============ */
const beneficios: [string, string, string][] = [
  ["search", "Menos búsqueda, más opciones", "Encuentra lo que tu negocio necesita, de distintos proveedores, en un solo lugar."],
  ["compare", "Compara antes de elegir", "Precios, materiales y cantidades, lado a lado."],
  ["brush", "Dale tu propio estilo", "Empaques que hablan de tu marca."],
  ["bolt", "Cotiza en segundos", "Unos cuantos clics, sin esperar días por una respuesta."],
];
export function Benefits() {
  return (
    <section className="beneficios" aria-labelledby="t-beneficios">
      <div className="contenedor beneficios__marco">
        <div className="beneficios__lado">
          <p className="etiqueta">
            <Pico />
            Hecho para emprender
          </p>
          <h2 id="t-beneficios" data-dividir>
            Un empaque. Infinitas posibilidades.
          </h2>
          <div className="beneficios__objeto" aria-hidden="true">
            <div className="mini-nucleo" />
            <svg className="mini-orbita" viewBox="0 0 400 400" focusable="false">
              <ellipse cx="200" cy="200" rx="190" ry="78" transform="rotate(-18 200 200)" pathLength={1000} />
              <ellipse className="cometa" cx="200" cy="200" rx="190" ry="78" transform="rotate(-18 200 200)" pathLength={1000} />
            </svg>
            <img src="/assets/productos/bolsa.webp" width={300} height={440} alt="" loading="lazy" data-flota />
          </div>
        </div>
        <ol className="beneficios__lista">
          {beneficios.map(([icono, titulo, texto], i) => (
            <li className="beneficio" key={titulo}>
              <span className="beneficio__num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="beneficio__ico">
                <Icon name={icono} />
              </span>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ============ Cómo funciona ============ */
const pasos: [string, string][] = [
  ["Encuentra", "Explora por categoría y descubre las opciones para tu negocio."],
  ["Cotiza y compara", "Elige cantidades y acabados. Compara antes de decidir."],
  ["Elige tu proveedor", "Prepara tu solicitud y revisa cada detalle de tu pedido."],
];
export function HowItWorks() {
  return (
    <section className="how" id="como-funciona" aria-labelledby="t-pasos">
      <div className="contenedor">
        <div className="cabecera-sec cabecera-sec--centro">
          <p className="etiqueta">
            <Pico />
            Así de simple
          </p>
          <h2 id="t-pasos" data-dividir>
            Del primer clic a tu próximo empaque.
          </h2>
          <p>Más tiempo para hacer crecer tu negocio.</p>
        </div>
        <div className="pasos__pista" data-pista>
          <svg className="pasos__linea" aria-hidden="true" focusable="false">
            <path className="pasos__base" />
            <path className="pasos__luz" />
          </svg>
          <ol className="pasos__lista">
            {pasos.map(([titulo, texto], i) => (
              <li className="paso" key={titulo}>
                <span className="paso__nodo" aria-hidden="true">
                  <Pico className="pico" />
                </span>
                <span className="step-number">{String(i + 1).padStart(2, "0")}</span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="pasos__accion">
          <a className="cta" href="#catalogo">
            <span>Explorar y cotizar empaques</span>
            <Icon name="arrow" />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ============ Únete como proveedor ============ */
export function Join() {
  return (
    <section className="join" aria-labelledby="t-unete">
      <div className="join__marco">
        <img
          className="join__foto"
          src="/assets/escena-1400.webp"
          srcSet="/assets/escena-800.webp 800w, /assets/escena-1400.webp 1400w"
          sizes="(min-width: 1340px) 1320px, 100vw"
          width={1400}
          height={933}
          alt=""
          loading="lazy"
        />
        <div className="join__luz">
          <Cintas id="cintas-unete" ancho={1200} alto={640} />
        </div>
        <div className="join__contenido">
          <p className="etiqueta">
            <Pico />
            Crecemos contigo
          </p>
          <h2 id="t-unete" data-dividir>
            ¿Fabricas empaques?
          </h2>
          <p className="join__lema">
            Más clientes. <span>Más pedidos.</span> Más oportunidades.
          </p>
          <p className="join__texto">
            Presenta tus productos y conecta con emprendedores que buscan lo
            que tú haces.
          </p>
          <ul className="join__pasos">
            <li>
              <Icon name="check" /> Regístrate con tu empresa y RUC
            </li>
            <li>
              <Icon name="check" /> Elige tus categorías: cajas, bolsas o
              packaging completo
            </li>
            <li>
              <Icon name="check" /> Recibe solicitudes de cotización de negocios
            </li>
          </ul>
          <div className="join__acciones">
            <Action className="btn-claro" role="supplier" action="register">
              Quiero vender en Azavi <Icon name="diagonal" />
            </Action>
            <a
              className="enlace-sec"
              href={enlaceWhatsApp("Hola AZAVI, fabrico o vendo empaques y quiero vender en Azavi.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="whatsapp" /> Escríbenos por WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============ Pie ============ */
export function Footer() {
  return (
    <footer className="pie">
      <div className="contenedor pie__marco">
        <div className="pie__marca">
          <a className="pie__logo" href="#" aria-label="AZAVI inicio">
            <Logo />
          </a>
          <p>
            Buenos empaques.
            <br />
            Grandes oportunidades.
          </p>
        </div>
        <div className="pie__col">
          <h4>Explora</h4>
          <a href="#catalogo">Catálogo de empaques</a>
          <a href="#proveedores">Nuestros proveedores</a>
          <a href="#como-funciona">Cómo funciona</a>
        </div>
        <div className="pie__col">
          <h4>Tu espacio</h4>
          <Action role="buyer" action="register">
            Soy emprendedor
          </Action>
          <Action role="supplier" action="register">
            Soy proveedor
          </Action>
          <Action action="dashboard">Panel de demostración</Action>
        </div>
        <div className="pie__col">
          <h4>Contacto</h4>
          <a
            href={enlaceWhatsApp("Hola AZAVI, tengo una consulta.")}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="whatsapp" /> {WHATSAPP_VISIBLE}
          </a>
          <p>
            <Icon name="pin" /> Lima, Perú
          </p>
        </div>
      </div>
      <svg className="pie__gigante" viewBox="0 0 912 240" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="g-pie" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#FEE0B0" stopOpacity=".08" />
            <stop className="pie__brillo" offset=".5" stopColor="#F4812A" stopOpacity=".9" />
            <stop offset="1" stopColor="#FEE0B0" stopOpacity=".08" />
          </linearGradient>
        </defs>
        <LetrasLogo fill="none" stroke="url(#g-pie)" strokeWidth="2.2" />
      </svg>
      <div className="contenedor footer-bottom">
        <span>© 2026 AZAVI. Prototipo de marketplace.</span>
        <span>Demo local: sin pagos, envíos ni correos reales.</span>
        <Action action="privacy">Privacidad de la demo</Action>
      </div>
    </footer>
  );
}
