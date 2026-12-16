import Header from "../components/header";
import Slider from "../components/slider";
import BiometricSection from "../components/face";
import EvocaBestSection from "../components/bestOfEvoca";
import CardsSlider from "../components/slider/CardsSlider";
import Hashvich from "../components/calculate/hashvich";
import MobileBankingSection from "../components/onlineBanking"
import Partners from "../components/partners";
import LatestNews from "../components/latestNews";

export default function Home() {
  return (
    <>
      <Header />
      <Slider />
      <BiometricSection/>x
      <EvocaBestSection/>
      <CardsSlider/>
      <Hashvich/>
      <MobileBankingSection/>
      <Partners/>
      <LatestNews/>

    </>
  );
}