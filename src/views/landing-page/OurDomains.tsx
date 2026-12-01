"use client";

import LogoLoop from "@/components/landing-page/LogoLoop";
import {
  Bot,
  Clapperboard,
  Code,
  Cpu,
  Database,
  Megaphone,
  Palette,
  PenTool,
  Smartphone,
} from "lucide-react";

// Lucide icons (lucide.dev) for the training domains.
// size-[1em] makes each icon follow the loop's logoHeight.
const iconClass = "size-[1em] text-black";

const domainLogos = [
  { node: <Code className={iconClass} strokeWidth={1.5} />, title: "Web Development", href: "/courses/c1" },
  { node: <Palette className={iconClass} strokeWidth={1.5} />, title: "UI/UX Design", href: "/courses/c2" },
  { node: <PenTool className={iconClass} strokeWidth={1.5} />, title: "Logo & Branding", href: "/courses/c3" },
  { node: <Smartphone className={iconClass} strokeWidth={1.5} />, title: "Mobile Apps", href: "/courses/c4" },
  { node: <Clapperboard className={iconClass} strokeWidth={1.5} />, title: "Video Editing", href: "/courses/c5" },
  { node: <Megaphone className={iconClass} strokeWidth={1.5} />, title: "Digital Marketing", href: "/courses/c6" },
  { node: <Bot className={iconClass} strokeWidth={1.5} />, title: "Robotics", href: "/courses/c7" },
  { node: <Database className={iconClass} strokeWidth={1.5} />, title: "Data Analysis", href: "/courses" },
  { node: <Cpu className={iconClass} strokeWidth={1.5} />, title: "Electronics", href: "/courses" },
];

export default function OurDomains() {
  return (
    <section className="relative z-10 flex w-full flex-col items-center justify-between overflow-hidden  pb-20 pt-2 md:pb-14 md:pt-6">
      <div className="w-full relative z-20">
        <LogoLoop
          logos={domainLogos}
          speed={100}
          direction="left"
          logoHeight={75}
          gap={50}
          hoverSpeed={40}
          scaleOnHover
          fadeOut
          fadeOutColor="#ffffff"
          ariaLabel="Training domains"
        />
      </div>
    </section>
  );
}
