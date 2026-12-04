"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState, type FormEvent } from "react";

gsap.registerPlugin(ScrollTrigger);

const specs = [
  ["Case", "40 mm, solid 18k yellow gold"],
  ["Thickness", "10.8 mm"],
  ["Crystal", "Domed sapphire, anti-reflective inside and out"],
  ["Movement", "Calibre A-01, automatic, 186 components, 31 jewels"],
  ["Power reserve", "72 hours"],
  ["Water resistance", "100 metres"],
  ["Bracelet", "Solid 18k gold three-link, concealed folding clasp"],
  ["Dials", "Verde, Notte, Champagne, Onyx"],
];

const footerLinks = ["Care & service", "Warranty", "Stockists", "Contact"];

export function Details() {
  const root = useRef<HTMLDivElement>(null);
  const [sent, setSent] = useState(false);

  useGSAP(
    () => {
      gsap.from(".de-reveal", {
        y: 40,
        opacity: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: "#specs", start: "top 70%" },
      });

      // Each spec row draws its rule, then its text arrives.
      gsap.utils.toArray<HTMLElement>(".de-row").forEach((row, i) => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: row, start: "top 92%", once: true },
          delay: (i % 4) * 0.05,
        });
        tl.fromTo(row.querySelector(".de-rule"), { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "expo.out" }).from(
          row.querySelectorAll(".de-cell"),
          { y: 16, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.06 },
          0.15,
        );
      });

      gsap.from(".rs-reveal", {
        y: 50,
        opacity: 0,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.1,
        scrollTrigger: { trigger: "#reserve", start: "top 70%" },
      });

      // The footer wordmark rises letter by letter.
      gsap.from(".ft-letter", {
        yPercent: 100,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.06,
        scrollTrigger: { trigger: ".ft-word", start: "top 95%" },
      });
    },
    { scope: root },
  );

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // No backend yet: the address is not sent anywhere.
    setSent(true);
  };

  return (
    <div ref={root}>
      {/* Specifications */}
      <section id="specs" className="bg-paper py-28 md:py-40" aria-labelledby="specs-title">
        <div className="mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)] gap-14 px-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:px-10">
          <div className="md:sticky md:top-32 md:self-start">
            <p className="de-reveal eyebrow mb-5 flex items-center gap-3">
              <span className="seal" aria-hidden />
              06 — Specifications
            </p>
            <h2 id="specs-title" className="de-reveal display text-[clamp(2.75rem,6vw,5.75rem)]">
              The <span className="italic text-malachite">particulars.</span>
            </h2>
            <p className="de-reveal mt-6 max-w-xs text-[0.95rem] leading-[1.75] font-light text-ink/70">
              Reference 01. One size, one metal, four dials, and a single
              watchmaker behind each piece.
            </p>
          </div>

          <dl>
            {specs.map(([term, value]) => (
              <div key={term} className="de-row relative grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] gap-4 py-5 sm:grid-cols-[9rem_minmax(0,1fr)] md:grid-cols-[14rem_minmax(0,1fr)] md:py-6">
                <span aria-hidden className="de-rule absolute inset-x-0 top-0 h-px origin-left bg-hairline" />
                <dt className="de-cell eyebrow pt-1">{term}</dt>
                <dd className="de-cell display text-[clamp(1.25rem,2vw,1.75rem)] leading-snug tracking-normal">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Reserve */}
      <section
        id="reserve"
        className="relative overflow-hidden bg-malachite-deep py-28 text-paper md:py-40"
        aria-labelledby="reserve-title"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_80%_0%,rgba(227,207,160,0.12)_0%,transparent_60%)]"
        />
        <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
          <p className="rs-reveal eyebrow mb-6 flex items-center gap-3 !text-champagne/70">
            <span className="seal" aria-hidden />
            By invitation
          </p>
          <h2 id="reserve-title" className="rs-reveal display max-w-[14ch] text-[clamp(3rem,8vw,8rem)]">
            Made in numbered <span className="italic text-champagne">runs.</span>
          </h2>

          <div className="mt-12 grid gap-12 md:mt-16 md:grid-cols-[1fr_1fr] md:items-end">
            <p className="rs-reveal max-w-md text-[1.0625rem] leading-[1.75] font-light text-paper/80">
              Reference 01 is made three hundred pieces at a time, each case
              back engraved with its number. Leave your address and we will
              write to you once, when the next run opens.
            </p>

            <div className="rs-reveal md:justify-self-end md:w-full md:max-w-md">
              {sent ? (
                <p className="display text-[1.75rem] italic text-champagne" role="status">
                  Thank you. Your name is on the list.
                </p>
              ) : (
                <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
                  <label htmlFor="reserve-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="reserve-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="Your email"
                    className="h-12 min-w-0 flex-1 rounded-full border border-paper/25 bg-transparent px-5 text-[0.95rem] text-paper placeholder:text-paper/45 focus:border-champagne focus:outline-none"
                  />
                  <button type="submit" className="btn h-12 justify-center bg-champagne text-malachite-deep hover:bg-paper">
                    Request an invitation
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-malachite-deep text-paper">
        <div className="mx-auto max-w-[1600px] border-t border-paper/12 px-5 pt-14 md:px-10">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
            <ul className="flex flex-wrap gap-x-8 gap-y-3">
              {footerLinks.map((label) => (
                <li key={label}>
                  <a href="#top" className="text-[0.875rem] text-paper/70 transition-colors hover:text-champagne">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-[0.8125rem] text-paper/50">© 2026 AURUM. Every watch serviced for life.</p>
          </div>

          <p
            className="ft-word display mt-16 flex justify-between overflow-hidden pb-[0.04em] text-[clamp(4.5rem,21vw,22rem)] leading-[0.8] tracking-[-0.01em] text-champagne/90"
            aria-label="AURUM"
          >
            {"AURUM".split("").map((l, i) => (
              <span key={i} className="ft-letter inline-block" aria-hidden>
                {l}
              </span>
            ))}
          </p>
        </div>
      </footer>
    </div>
  );
}
