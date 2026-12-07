import { StoreProvider } from "../components/StoreProvider";
import { Header, Categories, Catalog, Suppliers } from "../components/Catalog";
import {
  Hero,
  Benefits,
  HowItWorks,
  Join,
  Footer,
} from "../components/StaticSections";
import { QuickQuote } from "../components/QuickQuote";
import { WhatsAppFlotante } from "../components/WhatsAppFlotante";
import { Movimiento } from "../components/Movimiento";

export default function Page() {
  return (
    <StoreProvider>
      <a className="saltar" href="#catalogo">
        Saltar al catálogo
      </a>
      <Header />
      <main>
        <Hero />
        <Categories />
        <Catalog />
        <Benefits />
        <QuickQuote />
        <HowItWorks />
        <Suppliers />
        <Join />
      </main>
      <Footer />
      <WhatsAppFlotante />
      <Movimiento />
    </StoreProvider>
  );
}
