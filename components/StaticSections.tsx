/* Content and markup preserved from the original prototype. */
import { Action } from "./StoreProvider";
import { Icon } from "./Icon";
export function Hero() {
  return (
    <section className="hero container">
      <div className="hero-copy">
        <div className="eyebrow">
          <span></span> EL PUNTO DE ENCUENTRO DEL PACKAGING
        </div>
        <h1>
          Tu negocio merece
          <br />{" "}
          un gran <em>empaque.</em>
        </h1>
        <p>
          Encuentra, compara y cotiza empaques de distintos proveedores. Todo en
          un solo lugar.
        </p>
        <div className="hero-buttons">
          <a className="button primary" href="#catalogo">
            Explorar empaques <span>↗</span>
          </a>
          <Action className="button subtle" role="supplier" action="register">
            Soy proveedor <span>→</span>
          </Action>
        </div>
        <div className="hero-notes">
          <span>
            <Icon name="box" /> Desde pequeñas cantidades
          </span>
          <span>
            <Icon name="bolt" /> Cotiza en segundos
          </span>
        </div>
      </div>
      <div className="hero-visual">
        <img
          src="/assets/hero.png"
          alt="Composición ilustrativa de cajas, bolsa kraft y empaques para negocios"
          fetchPriority="high"
        />
        <div className="image-label">
          <span className="orange-dot"></span> Un empaque. Infinitas
          posibilidades.
        </div>
        <span className="hero-stamp">
          HECHO PARA
          <br />
          <strong>emprender.</strong>
          <span>✳</span>
        </span>
      </div>
    </section>
  );
}
export function Benefits() {
  return (
    <section className="benefits container">
      <div>
        <Icon name="search" />
        <p>
          <strong>Menos búsqueda, más opciones</strong>
          <span>Encuentra lo que tu negocio necesita</span>
        </p>
      </div>
      <div>
        <Icon name="compare" />
        <p>
          <strong>Compara antes de elegir</strong>
          <span>Precios, materiales y cantidades</span>
        </p>
      </div>
      <div>
        <Icon name="brush" />
        <p>
          <strong>Dale tu propio estilo</strong>
          <span>Empaques que hablan de tu marca</span>
        </p>
      </div>
    </section>
  );
}
export function CustomBanner() {
  return (
    <section className="custom-banner container">
      <div className="custom-mark">
        a<span>✳</span>
      </div>
      <div>
        <span className="eyebrow">TU MARCA, EN CADA ENTREGA</span>
        <h2>Que tu empaque sea tan único como tu negocio.</h2>
        <p>
          Elige un empaque, personalízalo y calcula tu cotización al instante.
        </p>
      </div>
      <Action className="button dark" action="custom">
        Quiero personalizar <span>↗</span>
      </Action>
    </section>
  );
}
export function HowItWorks() {
  return (
    <section className="how container" id="como-funciona">
      <div className="how-title">
        <span className="eyebrow">ASÍ DE SIMPLE</span>
        <h2>
          Del primer clic
          <br /> a tu próximo empaque.
        </h2>
        <p>Más tiempo para hacer crecer tu negocio.</p>
      </div>
      <div>
        <span className="step-number">01</span>
        <h3>Encuentra</h3>
        <p>Explora por categoría y descubre las opciones para tu negocio.</p>
      </div>
      <div>
        <span className="step-number">02</span>
        <h3>Cotiza y compara</h3>
        <p>Elige cantidades y acabados. Compara antes de decidir.</p>
      </div>
      <div>
        <span className="step-number">03</span>
        <h3>Elige tu proveedor</h3>
        <p>Prepara tu solicitud y revisa cada detalle de tu pedido.</p>
      </div>
    </section>
  );
}
export function Join() {
  return (
    <section className="join container">
      <div>
        <span className="eyebrow">CRECEMOS CONTIGO</span>
        <h2>
          ¿Fabricas empaques?
          <br />
          Aquí empieza tu próxima oportunidad.
        </h2>
        <p>
          Presenta tus productos y conecta con emprendedores que buscan lo que
          tú haces.
        </p>
      </div>
      <Action className="button primary" role="supplier" action="register">
        Quiero vender en Azavi ↗
      </Action>
    </section>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="container footer-main">
        <div>
          <a className="logo" href="#">
            azavi<span>®</span>
          </a>
          <p>
            Buenos empaques.
            <br />
            Grandes oportunidades.
          </p>
        </div>
        <div>
          <h4>Explora</h4>
          <a href="#catalogo">Catálogo de empaques</a>
          <a href="#proveedores">Nuestros proveedores</a>
          <a href="#como-funciona">Cómo funciona</a>
        </div>
        <div>
          <h4>Tu espacio</h4>
          <Action role="buyer" action="register">
            Soy emprendedor
          </Action>
          <Action role="supplier" action="register">
            Soy proveedor
          </Action>
          <Action action="dashboard">Panel de demostración</Action>
        </div>
        <div>
          <h4>Hecho para emprender</h4>
          <p>
            Conectando el mundo del packaging
            <br />
            con las ideas que mueven el futuro.
          </p>
          <span className="footer-badge">Lima, Perú ↗</span>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 AZAVI. Prototipo de marketplace.</span>
        <span>Demo local: sin pagos, envíos ni correos reales.</span>
        <Action action="privacy">Privacidad de la demo</Action>
      </div>
    </footer>
  );
}
