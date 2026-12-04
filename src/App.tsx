import { MotionConfig } from "motion/react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Chaos from "./components/Chaos";
import Services from "./components/Services";
import Projects from "./components/Projects";
import Sectors from "./components/Sectors";
import Stack from "./components/Stack";
import Method from "./components/Method";
import Process from "./components/Process";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

// reducedMotion="user": quem pede menos movimento no sistema vê o site sem animações de deslocação.
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <main id="top">
        <Hero />
        <Chaos />
        <Services />
        <Sectors />
        <Projects />
        <Stack />
        <Method />
        <Process />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  );
}
