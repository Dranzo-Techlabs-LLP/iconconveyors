import About from "../components/About";
import Assembly from "../components/Assembly";
import Clients from "../components/Clients";
import Enquiry from "../components/Enquiry";
import Hero from "../components/Hero";
import Industries from "../components/Industries";
import Process from "../components/Process";
import Products from "../components/Products";
import Systems from "../components/Systems";
import WhyChoose from "../components/WhyChoose";
import { HOME_SEO } from "../data/seo";
import { useSeo } from "../lib/seo";

export default function Home() {
  useSeo(HOME_SEO);
  return (
    <>
      <Hero />
      <About />
      <Products />
      <Systems />
      <Assembly />
      <Industries />
      <WhyChoose />
      <Process />
      <Clients />
      <Enquiry />
    </>
  );
}
