import About from "@/components/About";
import BugGame from "@/components/BugGame";
import Brief from "@/components/Brief";
import Contact from "@/components/Contact";
import Hero from "@/components/Hero";
import Hint from "@/components/Hint";
import Journey from "@/components/Journey";
import Nav from "@/components/Nav";
import Quests from "@/components/Quests";
import Ribbon from "@/components/Ribbon";
import ScrollFx from "@/components/ScrollFx";
import Stack from "@/components/Stack";
import Terminal from "@/components/Terminal";
import Work from "@/components/Work";

export default function Page() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <ScrollFx />
      <Nav />
      <main id="main">
        <Hero />
        <About />
        <Ribbon />
        <Work />
        <Stack />
        <Journey />
        <Contact />
      </main>
      <Terminal />
      <Brief />
      <BugGame />
      <Quests />
      <Hint />
    </>
  );
}
