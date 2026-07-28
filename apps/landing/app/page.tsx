import { CtaBanner } from '../components/cta-banner';
import { FeaturesSection } from '../components/features-section';
import { Hero } from '../components/hero';
import { PricingTeaser } from '../components/pricing-teaser';
import { SiteFooter } from '../components/site-footer';
import { SiteHeader } from '../components/site-header';

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <FeaturesSection />
        <PricingTeaser />
        <CtaBanner />
      </main>
      <SiteFooter />
    </>
  );
}
