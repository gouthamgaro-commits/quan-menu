import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ResetPasswordForm } from "@/components/store/auth/AuthForms";
import { getRole, getUser } from "@/lib/auth";
import { adminStore } from "@/lib/store";

export const metadata: Metadata = { title: "Welcome", robots: { index: false } };
export const dynamic = "force-dynamic";

/**
 * Where an invitation to a store's admin lands (Admin › All stores › the store › Give access),
 * once its link has signed the person in: they choose the password they'll sign in with from
 * now on, then open the admin, which shows them their store and no other.
 */
export default async function AdminWelcome() {
  const [user, role] = await Promise.all([getUser(), getRole()]);
  if (!user) redirect("/admin/login?link=expired");
  if (!role) redirect("/admin/login?denied=1");
  const store = await adminStore();
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-16">
      <div className="w-full max-w-sm">
        <p className="text-center text-sm font-semibold tracking-[0.25em] uppercase">Store admin</p>
        <h1 className="mt-3 text-center text-2xl font-semibold">Welcome to {store.name}</h1>
        <p className="mt-3 text-center text-sm text-taupe">
          Choose a password. From now on you sign in with it and your email{user.email ? ` (${user.email})` : ""}.
        </p>
        <div className="mt-8 rounded-lg border border-black/10 bg-white p-6 shadow-sm">
          <ResetPasswordForm next="/admin" label="Save password and open the admin" />
        </div>
        <p className="mt-6 text-center text-xs text-stone">
          <Link href="/admin" className="underline">I already have a password</Link>
        </p>
      </div>
    </main>
  );
}
