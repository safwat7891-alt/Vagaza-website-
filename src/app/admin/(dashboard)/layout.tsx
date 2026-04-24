import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LogoutButton } from "../logout-button";

export default async function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "STAFF")) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-sand-100">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-sand-200 bg-sand-50 p-6 md:flex">
        <Link href="/admin" className="flex items-center gap-3">
          <Image src="/logo-mark.svg" width={40} height={46} alt="Vagaza" />
          <div className="leading-tight">
            <div className="font-serif tracking-[0.25em] text-gold-700">
              VAGAZA
            </div>
            <div className="text-[10px] tracking-[0.35em] text-gold-600">
              CONSOLE
            </div>
          </div>
        </Link>
        <nav className="mt-10 flex flex-col gap-1 text-sm">
          {[
            { href: "/admin", label: "Dashboard" },
            { href: "/admin/bookings", label: "Bookings" },
            { href: "/admin/properties", label: "Properties" },
            { href: "/admin/calendar", label: "Calendar" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-charcoal-900/80 hover:bg-sand-100 hover:text-gold-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-xl bg-sand-100 p-4 text-xs text-charcoal-900/70">
          <div className="font-medium">{session.name}</div>
          <div>{session.email}</div>
          <div className="mt-2 text-[10px] uppercase tracking-widest text-gold-700">
            {session.role}
          </div>
          <LogoutButton />
        </div>
      </aside>
      <main className="md:ml-64">
        <div className="px-6 py-10 md:px-10">{children}</div>
      </main>
    </div>
  );
}
