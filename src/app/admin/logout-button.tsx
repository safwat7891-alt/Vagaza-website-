"use client";

import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }
  return (
    <button
      onClick={logout}
      className="mt-3 w-full rounded-md bg-charcoal-900 px-3 py-2 text-[11px] uppercase tracking-widest text-sand-50 hover:bg-charcoal-950"
    >
      Sign out
    </button>
  );
}
