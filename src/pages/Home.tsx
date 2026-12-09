import Header from "../components/header";
import Slider from "../components/slider";
import BiometricSection from "../components/face";
import EvocaBestSection from "../components/bestOfEvoca";
import CardsSlider from "../components/slider/CardsSlider";
import Hashvich from "../components/calculate/hashvich";

export default function Home() {
  return (
    <>
      <Header />
      <Slider />
      <BiometricSection/>
      <EvocaBestSection/>
      <CardsSlider/>
      <Hashvich/>

    </>
  );
}