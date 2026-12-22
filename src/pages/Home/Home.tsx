import { ChatPanel } from "@/components/chat/ChatPanel";
import { Background, Navigation } from "@/components/layout";
import { About, Contact, Experience, Hero, Skills } from "@/sections";
import { type FC } from "react";

export const Home: FC = () => {
  return (
    <div className="text-white">
      <Background />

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
