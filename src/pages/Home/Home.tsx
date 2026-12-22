import { BackgroundStage } from "@/components/backgrounds/BackgroundStage";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { Navigation } from "@/components/layout";
import { About, Contact, Experience, Hero, Skills } from "@/sections";
import { type FC } from "react";

export const Home: FC = () => {
  return (
    <div className="text-white">
      <BackgroundStage />

      <Navigation />
      <ChatPanel />

      <div className="w-full">
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Contact />
      </div>
    </div>
  );
};
