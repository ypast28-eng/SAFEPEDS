import { Navbar, Footer } from "@/components/layout";
import {
  HeroSection,
  FeaturesSection,
  FAQSection,
  FeaturedArticlesSection,
} from "@/components/marketing";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <FeaturedArticlesSection />
        <FAQSection />
      </main>
      <Footer />
    </>
  );
}
