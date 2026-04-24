import Link from "next/link";
import Image from "next/image";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-sand-200/70 bg-sand-50/85 backdrop-blur">
      <div className="container-vagaza flex h-20 items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/logo-mark.svg"
            width={44}
            height={52}
            alt="Vagaza Hospitality"
            priority
          />
          <div className="leading-tight">
            <div className="font-serif text-lg tracking-[0.35em] text-gold-700">
              VAGAZA
            </div>
            <div className="text-[10px] tracking-[0.4em] text-gold-600">
              HOSPITALITY
            </div>
          </div>
        </Link>
        <nav className="hidden items-center gap-10 md:flex">
          <Link
            href="/properties"
            className="text-sm uppercase tracking-[0.2em] text-charcoal-900/80 hover:text-gold-700"
          >
            Properties
          </Link>
          <Link
            href="/#destinations"
            className="text-sm uppercase tracking-[0.2em] text-charcoal-900/80 hover:text-gold-700"
          >
            Destinations
          </Link>
          <Link
            href="/#about"
            className="text-sm uppercase tracking-[0.2em] text-charcoal-900/80 hover:text-gold-700"
          >
            About
          </Link>
          <Link
            href="/#contact"
            className="text-sm uppercase tracking-[0.2em] text-charcoal-900/80 hover:text-gold-700"
          >
            Contact
          </Link>
        </nav>
        <Link href="/properties" className="btn-primary hidden md:inline-flex">
          Book a Stay
        </Link>
      </div>
    </header>
  );
}
