import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import WorkIndex from '@/components/WorkIndex';
import Playground from '@/components/Playground';
import About from '@/components/About';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';

const Index = () => (
  <>
    <Navigation />
    <main id="top">
      <Hero />
      <WorkIndex />
      <Playground />
      <About />
      <Contact />
    </main>
    <Footer />
  </>
);

export default Index;
