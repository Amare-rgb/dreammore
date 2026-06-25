"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

// Constants 
const AGENCY_URL = "https://www.dreammoredigitals.com/agency";

// Icon components 
function IconArrowUpRight({ cls = "h-4 w-4" }: { cls?: string }) {
  return (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 19L19 5M19 5H9M19 5V15" />
    </svg>
  );
}

function IconSun() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  );
}

function IconMoon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

// Logo - Updated to use image from public folder
function Logo({ small = false }: { small?: boolean }) {
  const size = small ? 28 : 36;
  
  return (
    <div className={`flex items-center ${small ? "gap-2" : "gap-2.5"}`}>
      {/* Logo image from public folder */}
      <div className={`relative ${small ? "h-7 w-7" : "h-9 w-9"} rounded-lg overflow-hidden flex-shrink-0`}>
        <Image
          src="/photo.jpg"
          alt="DreamMore Logo"
          fill
          className="object-cover"
          priority
        />
      </div>
      <span className={`font-display font-bold tracking-tight text-black ${small ? "text-sm" : "text-base"}`}>
        DreamMore Attendace System 
      </span>
    </div>
  );
}

// Navbar 
function Navbar({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const router = useRouter();

  const handleLogout = () => {
    // Clear user session
    localStorage.removeItem('user');
    router.push('/login');
    setProfileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        <Link href="/" className="shrink-0">
          <Logo />
        </Link>

        <nav className="flex items-center gap-1">
          <Link
            href="/verify"
            className="rounded-lg px-3 py-2 text-sm font-medium text-black transition-colors hover:bg-orange-50 hover:text-orange-600"
          >
            Verify certificate
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg px-3 py-2 text-sm font-medium text-black transition-colors hover:bg-orange-50 hover:text-orange-600"
          >
            Events
          </Link>
          <Link
            href="/login"
            className="rounded-lg px-3 py-2 text-sm font-medium text-black transition-colors hover:bg-orange-50 hover:text-orange-600"
          >
            Log in
          </Link>

          <Link
            href="/register"
            className="ml-1 inline-flex items-center rounded-lg px-4 py-2 text-sm font-semibold bg-orange-500 text-white transition-colors hover:bg-orange-600 active:scale-[0.97]"
          >
            Register
          </Link>

          <button
            onClick={toggle}
            aria-label="Toggle colour scheme"
            className="ml-1 flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 text-gray-600 transition-colors hover:bg-orange-50 hover:text-orange-600"
          >
            {dark ? <IconSun /> : <IconMoon />}
          </button>

          
        </nav>
      </div>
    </header>
  );
}

//  Hero 
function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-16 md:grid-cols-2 md:pt-24">
      <div className="animate-rise">
        <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-orange-600">
          <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
          Right work at right time
        </span>
        <h1 className="mt-1 text-4xl font-bold leading-[1.08] tracking-tight text-navy-950 dark:text-white md:text-5xl">
          Show up two or more months times.
          <br />
          <em className="not-italic text-orange-500">Earn your certificate.</em>
        </h1>
        <p className="mt-5 max-w-md text-[15.5px] leading-relaxed text-navy-600 dark:text-navy-100">
          DreamMore tracks attendance across our programs and events. Register once,
          sign in for each session, and the moment you hit five attended dates, your
          completion certificate is generated automatically — ready to download and share.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/register"
            className="inline-flex items-center rounded-xl px-6 py-3.5 text-sm font-semibold bg-orange-500 text-white transition-colors hover:bg-orange-600 active:scale-[0.97]"
          >
            Get started
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center rounded-xl border px-6 py-3.5 text-sm font-medium border-navy-100 dark:border-navy-700 text-navy-600 dark:text-navy-100 transition-colors hover:bg-navy-50 hover:text-navy-900 dark:hover:bg-navy-800 dark:hover:text-white"
          >
            I already have an account
          </Link>
        </div>
      </div>
      <div className="relative">
        <div className="rounded-3xl border border-navy-100 dark:border-navy-700 bg-white dark:bg-navy-900 p-8 shadow-lg dark:shadow-2xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-navy-500 dark:text-navy-100">
            Your path to certification
          </p>
          <ProgressTrack filled={3} total={5} />
          <p className="mt-4 text-sm text-navy-600 dark:text-navy-100">
             2 months attended more to go.
          </p>
        </div>
        <div className="absolute -right-4 -top-4 hidden rotate-3 rounded-2xl bg-orange-500 px-4 py-3 shadow-lg md:block">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white">Certificate issued</p>
          <p className="mt-0.5 font-display text-sm font-semibold text-white">DM-2026-7F3K9Q</p>
        </div>
      </div>
    </section>
  );
}

function ProgressTrack({ filled, total }: { filled: number; total: number }) {
  const heights = [40, 55, 70, 85, 100];
  return (
    <div className="flex items-end gap-2" style={{ height: 104 }} aria-hidden>
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`flex-1 rounded-t-md transition-colors ${
            i < filled ? "bg-orange-500" : "bg-navy-50 dark:bg-navy-800"
          }`}
          style={{ height: heights[i] }}
        />
      ))}
    </div>
  );
}


const SERVICES = [
  {
    name: "Software Development",
    tagline: "Scalable Web & Mobile Apps",
    desc: "End-to-end engineering for web and mobile — built to survive traffic spikes and scale to millions of users.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" />
      </svg>
    ),
  },
  {
    name: "Brand Identity",
    tagline: "Visual Storytelling & Strategy",
    desc: "Logos, colour systems, and brand guidelines that make your company instantly recognisable.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><path d="M12 8v4l3 3" />
      </svg>
    ),
  },
  {
    name: "Digital Marketing",
    tagline: "SEO and Social Growth",
    desc: "Search rankings, paid campaigns, and content strategy that compound into sustainable audience growth.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    ),
  },
  {
    name: "UI/UX Design",
    tagline: "User-Centric Experiences",
    desc: "Research-backed interfaces that guide users to their goal on the first try — and keep them coming back.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 9h6M9 12h4" />
      </svg>
    ),
  },
];

function AgencySection() {
  return (
    <section className="border-y border-navy-100 dark:border-navy-800 bg-white dark:bg-navy-950">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-orange-500">DreamMore Digitals</p>
        <h2 className="text-3xl font-bold leading-tight tracking-tight text-navy-950 dark:text-white md:text-4xl">
          We Build World-Class
          <br />
          Digital Products.
        </h2>
        <p className="mt-4 mb-12 max-w-xl text-[15.5px] leading-relaxed text-navy-600 dark:text-navy-100">
          From enterprise software to AI-powered platforms — DreamMore delivers
          production-ready solutions that perform at global scale.
        </p>
        <div className="mb-10 grid gap-4 sm:grid-cols-2">
          {SERVICES.map((s) => (
            <div
              key={s.name}
              className="group rounded-2xl border p-6 transition-all duration-200 border-navy-100 dark:border-navy-700 bg-cream dark:bg-navy-900 hover:-translate-y-1 hover:border-orange-500 dark:hover:border-orange-500"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 dark:bg-navy-800 text-orange-500">
                {s.icon}
              </div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-orange-500 mb-1">{s.tagline}</p>
              <p className="mb-1.5 text-sm font-bold text-navy-900 dark:text-white">{s.name}</p>
              <p className="text-sm leading-relaxed text-navy-600 dark:text-navy-100">{s.desc}</p>
            </div>
          ))}
        </div>
        <Link
          href={AGENCY_URL}
          className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold bg-orange-500 text-white transition-colors hover:bg-orange-600 active:scale-[0.97]"
        >
          View Our Work
          <IconArrowUpRight />
        </Link>
      </div>
    </section>
  );
}

// ─── How it works ─────────────────────────────────────────────────────────────
const STEPS = [
  {
    eyebrow: "Step one",
    title: "Register your details",
    desc: "Create your account with your name, job title, phone number, and email. This is the only time you'll need to type it all out.",
  },
  {
    eyebrow: "Step two",
    title: "Apply to an event",
    desc: "Browse events DreamMore is running and apply to the ones you're attending. Your dashboard tracks every event you've joined.",
  },
  {
    eyebrow: "Step three",
    title: "Sign in and sign off",
    desc: "Each day you attend, confirm your details and draw your signature. After your 5th session, your certificate appears automatically.",
  },
];

function HowItWorks() {
  return (
    <section className="bg-cream dark:bg-navy-950 py-20">
      <div className="mx-auto max-w-6xl px-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-orange-500">How it works</p>
        <h2 className="mb-10 text-2xl font-bold tracking-tight text-navy-950 dark:text-white">Three steps to your certificate</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.eyebrow} className="rounded-2xl border p-6 border-navy-100 dark:border-navy-700 bg-white dark:bg-navy-900">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-orange-500">{s.eyebrow}</p>
              <h3 className="mb-2 text-base font-bold text-navy-900 dark:text-white">{s.title}</h3>
              <p className="text-sm leading-relaxed text-navy-600 dark:text-navy-100">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
const FOOTER_COLS: { heading: string; links: { label: string; href: string }[] }[] = [
  {
    heading: "Platform",
    links: [
      { label: "Verify certificate", href: "/verify" },
      { label: "Browse events", href: "/dashboard" },
      { label: "Dashboard", href: "/dashboard" },
      { label: "Register", href: "/register" },
    ],
  },
  {
    heading: "Agency",
    links: [
      { label: "Our work", href: AGENCY_URL },
      { label: "Services", href: "/services" },
      { label: "Case studies", href: "/case-studies" },
      { label: "Contact us", href: "/contact" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
    ],
  },
];

const SOCIALS = [
  {
    label: "X / Twitter",
    href: "https://twitter.com/dreammore",
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4l16 16M4 20L20 4" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/company/dreammore",
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="4" />
        <path d="M7 10v7M7 7v.01M11 17v-4a2 2 0 0 1 4 0v4M11 10v7" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "https://instagram.com/dreammore",
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
      </svg>
    ),
  },
  {
    label: "GitHub",
    href: "https://github.com/dreammore",
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
      </svg>
    ),
  },
];

function Footer() {
  return (
    <footer className="border-t border-navy-100 dark:border-navy-800 bg-cream dark:bg-navy-950">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link href="/">
              <Logo />
            </Link>
            <p className="mt-4 max-w-[210px] text-sm leading-relaxed text-navy-500 dark:text-navy-100">
              Right work at right time. Building world-class digital products for Ethiopia and beyond.
            </p>
          </div>
          {FOOTER_COLS.map((col) => (
            <div key={col.heading}>
              <h4 className="mb-4 text-[11px] font-bold uppercase tracking-widest text-navy-900 dark:text-white">{col.heading}</h4>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-sm text-navy-500 dark:text-navy-100 transition-colors hover:text-orange-500 dark:hover:text-orange-400">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-navy-100 dark:border-navy-800 py-5">
          <p className="text-xs text-navy-500 dark:text-navy-100">© {new Date().getFullYear()} DreamMore Digitals. All rights reserved.</p>
          <div className="flex gap-2">
            {SOCIALS.map((s) => (
              <Link
                key={s.label}
                href={s.href}
                aria-label={s.label}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-navy-100 dark:border-navy-700 text-navy-500 dark:text-navy-100 transition-colors hover:border-orange-500 hover:text-orange-500 dark:hover:border-orange-500 dark:hover:text-orange-400"
              >
                {s.icon}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── Page root ────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [dark, setDark] = useState(false);

  return (
    <div data-theme={dark ? "dark" : ""}>
      <div className="min-h-screen bg-cream dark:bg-navy-950 text-navy-900 dark:text-white">
        <Navbar dark={dark} toggle={() => setDark((v) => !v)} />
        <main>
          <Hero />
          <AgencySection />
          <HowItWorks />
        </main>
        <Footer />
      </div>
    </div>
  );
}