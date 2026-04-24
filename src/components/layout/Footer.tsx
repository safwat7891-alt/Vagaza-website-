import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-sand-200 bg-sand-100">
      <div className="container-vagaza grid gap-10 py-16 md:grid-cols-4">
        <div>
          <Image src="/logo-mark.svg" alt="Vagaza" width={56} height={64} />
          <p className="mt-4 max-w-xs text-sm text-charcoal-900/70">
            Curated stays across Egypt&apos;s most coveted coastal destinations —
            from the North Coast to the Red Sea.
          </p>
        </div>
        <div>
          <h4 className="eyebrow">Explore</h4>
          <ul className="mt-4 space-y-2 text-sm text-charcoal-900/80">
            <li><Link href="/properties?location=North+Coast">North Coast</Link></li>
            <li><Link href="/properties?location=Ain+Sokhna">Ain Sokhna</Link></li>
            <li><Link href="/properties">All properties</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="eyebrow">Company</h4>
          <ul className="mt-4 space-y-2 text-sm text-charcoal-900/80">
            <li><Link href="/#about">About</Link></li>
            <li><Link href="/#contact">Contact</Link></li>
            <li><Link href="/admin/login">Owner / Staff</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="eyebrow">Reservations</h4>
          <ul className="mt-4 space-y-2 text-sm text-charcoal-900/80">
            <li>reservations@vagaza.com</li>
            <li>+20 100 000 0000</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-sand-200 py-6 text-center text-xs tracking-widest text-charcoal-900/60">
        © {new Date().getFullYear()} VAGAZA HOSPITALITY · ALL RIGHTS RESERVED
      </div>
    </footer>
  );
}
