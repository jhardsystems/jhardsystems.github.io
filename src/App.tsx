import { useEffect } from "react";
import { MotionConfig } from "motion/react";
import { startSmoothScroll } from "./smooth";
import Why from "./components/Why";
import BgFlow from "./components/BgFlow";
import AI from "./components/AI";
import { Preloader } from "./components/Extras";
import { Cursor, ScrollProgress } from "./components/Cursor";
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
  useEffect(() => startSmoothScroll(), []);
  return (
    <MotionConfig reducedMotion="user">
      <Preloader />
      <BgFlow />
      <ScrollProgress />
      <Cursor />
      <Header />
      <main id="top">
        <Hero />
        <Chaos />
        <Why />
        <Services />
        <AI />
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
