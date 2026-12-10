"use client";

import Link from "next/link";
import { useState } from "react";
import { SITE_NAME } from "@/lib/site";
import { triggerOpenChat } from "@/lib/chat-constants";

const NAV_LINKS = [
  { href: "/#calculator", label: "Roll Calculator" },
  { href: "/category/peel-and-stick-rooms/", label: "Peel & Stick" },
  { href: "/category/traditional-non-woven/", label: "Traditional" },
  { href: "/category/smoothing-tools-spatulas/", label: "Tools & Kits" },
  { href: "/category/measuring-pattern-alignment/", label: "Measuring & Patterns" },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#e5dfd3] bg-[#faf8f4]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#1b3b36] text-sm font-bold text-white shadow-sm">
            WR
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-[#171a1c]">
            {SITE_NAME}
            <span className="text-[#c55d2d]">.com</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#52595f] hover:text-[#171a1c] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() => triggerOpenChat()}
            className="rounded-full border border-[#d6cfc2] bg-white px-4 py-2 text-xs font-semibold text-[#171a1c] hover:border-[#1b3b36] transition-colors cursor-pointer"
          >
            Ask Wallpaper AI
          </button>
          <Link
            href="/#calculator"
            className="rounded-full bg-[#1b3b36] px-4 py-2 text-xs font-semibold text-white hover:bg-[#112824] transition-colors"
          >
            Compare 2 Designs
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle Menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#e5dfd3] bg-white text-[#171a1c] md:hidden"
        >
          {open ? "✕" : "☰"}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#e5dfd3] bg-[#faf8f4] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-1.5 text-sm font-medium text-[#171a1c] hover:bg-[#f2eee6]"
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                triggerOpenChat();
              }}
              className="mt-1 rounded-full bg-[#1b3b36] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Ask Wallpaper AI Advisor
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
