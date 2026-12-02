import { StoreProvider } from "../components/StoreProvider";
import { Header, Categories, Catalog, Suppliers } from "../components/Catalog";
import {
  Hero,
  Benefits,
  CustomBanner,
  HowItWorks,
  Join,
  Footer,
} from "../components/StaticSections";
export default function Page() {
  return (
    <StoreProvider>
      <Header />
      <main>
        <Hero />
        <Benefits />
        <Categories />
        <Catalog />
        <CustomBanner />
        <Suppliers />
        <HowItWorks />
        <Join />
      </main>
      <Footer />
    </StoreProvider>
  );
}
