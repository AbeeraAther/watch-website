"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

const links = [
  { href: "#inside", label: "Inside" },
  { href: "#craft", label: "Movement" },
  { href: "#collection", label: "Dials" },
];

/** Slides in after the preloader, hides while scrolling down, returns on scroll up. */
export function Nav({ visible }: { visible: boolean }) {
  const bar = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!visible) return;
      gsap.fromTo(
        bar.current,
        { yPercent: -100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1, ease: "expo.out", delay: 0.4 },
      );

      // Hidden only once past the top and moving down. Checking the scroll
      // position (not just direction) keeps it visible when the page is
      // refreshed or unlocked at the top.
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          // Frosted paper behind the bar once off the top, so it reads over dark sections too.
          bar.current?.classList.toggle("nav-solid", self.scroll() > 40);
          const hide = self.scroll() > 120 && self.direction === 1;
          gsap.to(bar.current, {
            yPercent: hide ? -100 : 0,
            duration: 0.5,
            ease: "power3.out",
            overwrite: "auto",
          });
        },
      });
    },
    { dependencies: [visible] },
  );

  return (
    <header
      ref={bar}
      className="fixed inset-x-0 top-0 z-40 opacity-0"
    >
      <nav className="mx-auto grid h-20 max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-5 md:px-10">
        <ul className="hidden gap-8 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-[0.8125rem] tracking-[0.04em] text-ink/70 transition-colors hover:text-ink"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href="#top"
          className="display col-start-2 text-[1.375rem] tracking-[0.32em]"
          aria-label="AURUM, back to top"
        >
          AURUM
        </a>

        <div className="col-start-3 flex justify-end">
          <a href="#reserve" className="btn btn-line h-10 px-5 text-[0.75rem]">
            Reserve
          </a>
        </div>
      </nav>
    </header>
  );
}
