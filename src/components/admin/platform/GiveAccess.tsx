"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { giveStoreAccess } from "@/server/admin/platform";
import { Button, Notice } from "../../ui/controls";
import { SelectField, TextField } from "../fields";

const ROLES = [
  { value: "owner", label: "Owner: everything, including their team" },
  { value: "admin", label: "Admin: everything except the team" },
  { value: "staff", label: "Staff: products, stock, orders, customers" },
];

/**
 * Gives someone (the client who bought the store, or their team) access to this store's admin,
 * and to no other store. Someone new gets an invitation link, shown here once, to send them.
 */
export default function GiveAccess({ storeId, storeName, email: initial = "" }: { storeId: string; storeName: string; email?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState(initial);
  const [role, setRole] = useState("owner");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ email: string; link: string | null } | null>(null);
  const [copied, setCopied] = useState(false);

  const message = done?.link ? `Hi! Your shop ${storeName} is ready. Open this link to choose your password and manage your shop: ${done.link}` : "";

  return (
    <div className="grid gap-4">
      <form
        className="grid gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          setCopied(false);
          const res = await giveStoreAccess(storeId, { email, role });
          setBusy(false);
          if (!res.ok) return setError(res.error);
          setDone(res.data);
          setEmail("");
          router.refresh();
        }}
      >
        <TextField label="Their email" type="email" required autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="client@example.com" />
        <SelectField label="Role" value={role} onChange={(e) => setRole(e.target.value)}>
          {ROLES.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </SelectField>
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" busy={busy} className="justify-self-start">Give access</Button>
      </form>

      {done &&
        (done.link ? (
          <div className="grid gap-2 rounded-md border border-black/10 bg-black/[0.02] p-3 text-sm" data-invite>
            <p>
              <b>{done.email}</b> is invited. Send them this link: it signs them in once, to choose a password, and opens {storeName}&apos;s admin (they see this store only).
            </p>
            <label className="grid gap-1">
              <span className="text-xs font-medium text-taupe">Their sign-in link</span>
              <input readOnly value={done.link} onFocus={(e) => e.currentTarget.select()} className="h-9 rounded-md border border-black/15 bg-white px-2 font-mono text-xs" />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(done.link!);
                    setCopied(true);
                  } catch {
                    setCopied(false);
                  }
                }}
              >
                {copied ? "Copied" : "Copy link"}
              </Button>
              <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center rounded-btn border border-black/15 bg-white px-3 text-xs font-medium hover:border-black/40">
                Send on WhatsApp
              </a>
            </div>
            <p className="text-xs text-stone">
              It works once, for a limited time (an hour, unless changed in Supabase › Authentication). Give access again for a new link; the old one stops working.
            </p>
          </div>
        ) : (
          <Notice tone="success">
            <b>{done.email}</b> already has an account, so no link is needed: they sign in to the admin with their own password (&ldquo;Forgot password?&rdquo; there if they don&apos;t remember it), and see {storeName}.
          </Notice>
        ))}
    </div>
  );
}
