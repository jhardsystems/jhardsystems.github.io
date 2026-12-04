import { MotionConfig } from "motion/react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Services from "./components/Services";
import Method from "./components/Method";
import Projects from "./components/Projects";
import Examples from "./components/Examples";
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
        <Services />
        <Method />
        <Projects />
        <Examples />
        <Process />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  );
}
