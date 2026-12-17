"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { cookies, headers } from "next/headers";
import { z } from "zod";
import { getUser } from "@/lib/auth";
import { fail, friendlyError, ok, type ActionResult } from "@/lib/errors";
import { ADMIN_STORE_COOKIE, isPlatformAdmin, myStores } from "@/lib/store";
import { supabaseService } from "@/lib/supabase/admin";
import { sessionClient } from "@/lib/supabase/session";
import { freshLook } from "@/lib/designs";
import { STORE_TYPES, storeKind } from "@/lib/store-types";
import { lookColumns, lookSchema, takenLooks } from "@/lib/look";
import { addVercelDomain, removeVercelDomain, vercelDomainsReady } from "@/lib/vercel";

// The platform: switching the admin panel between stores, and (for the platform's admins)
// creating and running stores. The database functions check who may do what again, so
// these checks are for clear messages.

const uuid = z.string().uuid();

/** The admin panel works on this store from now on; it must be one the person works at. */
export async function switchStore(storeId: string): Promise<ActionResult<null>> {
  if (!uuid.safeParse(storeId).success) return fail("Unknown store.");
  const stores = await myStores();
  const store = stores.find((s) => s.id === storeId);
  if (!store) return fail("You don't work at that store.");
  (await cookies()).set(ADMIN_STORE_COOKIE, storeId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return ok(null, `Now working on ${store.name}.`);
}

async function platform() {
  if (!(await getUser()) || !(await isPlatformAdmin())) return null;
  // No store header: these functions work across stores and check the caller themselves.
  return sessionClient(null);
}

function changed(storeId?: string) {
  revalidateTag("stores");
  revalidatePath("/admin/stores");
  if (storeId) revalidatePath(`/admin/stores/${storeId}`);
}

const hostSchema = z
  .string()
  .trim()
  .toLowerCase()
  .transform((v) => v.replace(/^https?:\/\//, "").replace(/\/.*$/, ""))
  .refine((v) => v === "" || /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*(:[0-9]{2,5})?$/.test(v), "Enter a web address like mystore.vercel.app or shop.example.com.");

const createSchema = z.object({
  name: z.string().trim().min(1, "Give the store a name.").max(80),
  slug: z.string().trim().toLowerCase().max(40).regex(/^$|^[a-z0-9]+(-[a-z0-9]+)*$/, "The short name can use lowercase letters, numbers and single hyphens."),
  order_prefix: z.string().trim().toUpperCase().regex(/^$|^[A-Z]{2,4}$/, "Order numbers start with 2 to 4 capital letters, like TA."),
  hostname: hostSchema,
  owner_email: z.string().trim().max(254).refine((v) => v === "" || z.string().email().safeParse(v).success, "Enter the owner's email address, or leave it empty."),
  /** The starting look; without one, a look no other store has. */
  look: lookSchema.optional(),
  tagline: z.string().trim().max(160).default(""),
  /** What it sells (lib/store-types.ts): its words, starter text and departments. */
  store_type: z.enum(STORE_TYPES).default("fashion"),
  departments: z.boolean().default(false),
  samples: z.boolean().default(false),
});

export type CreateStoreInput = z.input<typeof createSchema>;

/** Copies the home store's sample catalog into a store, as one database call. */
async function copySamples(sb: NonNullable<Awaited<ReturnType<typeof platform>>>, storeId: string) {
  const { data, error } = await sb.rpc("platform_add_samples", { p_store_id: storeId });
  if (error) return { ok: false as const, message: friendlyError(error, "The sample catalog couldn't be added.") };
  revalidateTag("catalog");
  revalidateTag("settings");
  const n = data as { products: number; collections: number; coupons: number };
  return { ok: true as const, message: `Added ${n.products} sample products, ${n.collections} collections and ${n.coupons} discount codes.` };
}

/**
 * Creates a store with its owner, look, starter policies in the words of what it sells, a
 * delivery zone for India and the usual couriers, and (if asked) departments for what it sells
 * and a copy of the sample catalog.
 */
export async function createStore(input: CreateStoreInput): Promise<ActionResult<{ id: string; domain: string | null; samples: string | null; invite: string | null }>> {
  const sb = await platform();
  if (!sb) return fail("Only the platform's administrators can create stores.");
  const parsed = createSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Check the form.");
  const p = parsed.data;
  const look = lookColumns(p.look ?? freshLook(await takenLooks()));
  const kind = storeKind(p.store_type);
  const create = (ownerEmail: string) => sb.rpc("platform_create_store", {
    p: {
      name: p.name,
      slug: p.slug,
      order_prefix: p.order_prefix,
      hostname: p.hostname,
      owner_email: ownerEmail,
      tagline: p.tagline,
      colors: { text: look.primary_color, brand: look.brand_color, accent: look.accent_color, background: look.background_color },
      heading_font: look.heading_font,
      body_font: look.body_font,
      heading_italic: look.heading_italic,
      design: look.design,
      design_options: { ...look.design_options },
      store_type: kind.key,
      kind: { about: kind.words.about, return_condition: kind.returnCondition, no_returns: kind.noReturns, faq_q: kind.faq.q, faq_a: kind.faq.a },
      departments: p.departments ? kind.departments : [],
    },
  });
  let { data, error } = await create(p.owner_email);
  // An owner without an account yet: the store is made without them, and its page offers the
  // invitation (Give access), which makes their account.
  let invite: string | null = null;
  if (error?.message === "no_such_user") {
    invite = p.owner_email;
    ({ data, error } = await create(""));
  }
  if (error) return fail(friendlyError(error, "The store couldn't be created."));
  const id = data as string;
  // The store exists from here on: a problem with the extras is reported, not a failure.
  // The sample catalog is clothing: it goes to clothing stores only.
  const samples = p.samples && kind.key === "fashion" ? (await copySamples(sb, id)).message : null;
  let domain: string | null = null;
  if (p.hostname && vercelDomainsReady()) domain = (await addVercelDomain(p.hostname)).message;
  changed(id);
  return ok({ id, domain, samples, invite }, `${p.name} is ready.`);
}

/** Gives a store the sample catalog, to try it out with products in place. */
export async function addSampleCatalog(storeId: string): Promise<ActionResult<null>> {
  const sb = await platform();
  if (!sb) return fail("Only the platform's administrators can do this.");
  if (!uuid.safeParse(storeId).success) return fail("Unknown store.");
  const { data: settings } = await (await sessionClient(storeId)).from("store_settings").select("store_type").maybeSingle();
  if (settings && settings.store_type !== "fashion") return fail("The sample catalog is clothing, so it's offered to clothing stores only. Add this store's own products in its Catalog › Products.");
  const res = await copySamples(sb, storeId);
  if (!res.ok) return fail(res.message);
  changed(storeId);
  return ok(null, res.message);
}

/** Renames a store, or suspends it (its storefront closes) and opens it again. */
export async function updateStore(storeId: string, input: { name?: string; status?: "active" | "suspended" }): Promise<ActionResult<null>> {
  const sb = await platform();
  if (!sb) return fail("Only the platform's administrators can change stores.");
  if (!uuid.safeParse(storeId).success) return fail("Unknown store.");
  const name = input.name?.trim();
  if (name !== undefined && (name.length < 1 || name.length > 80)) return fail("Give the store a name of up to 80 characters.");
  const { error } = await sb.rpc("platform_update_store", { p_store_id: storeId, p: { ...(name ? { name } : {}), ...(input.status ? { status: input.status } : {}) } });
  if (error) return fail(friendlyError(error));
  changed(storeId);
  return ok(null, input.status === "suspended" ? "The store is suspended. Its site shows a closed page." : input.status === "active" ? "The store is open again." : "Saved.");
}

/** Adds a web address to a store (and to Vercel, when it's connected). */
export async function addStoreDomain(storeId: string, hostname: string, primary: boolean): Promise<ActionResult<{ vercel: string | null }>> {
  const sb = await platform();
  if (!sb) return fail("Only the platform's administrators can change web addresses.");
  if (!uuid.safeParse(storeId).success) return fail("Unknown store.");
  const host = hostSchema.safeParse(hostname);
  if (!host.success || !host.data) return fail(host.success ? "Enter a web address." : host.error.issues[0]?.message ?? "Check the address.");
  const { error } = await sb.rpc("platform_add_domain", { p_store_id: storeId, p_hostname: host.data, p_primary: primary });
  if (error) return fail(friendlyError(error));
  const vercel = vercelDomainsReady() ? (await addVercelDomain(host.data)).message : null;
  changed(storeId);
  return ok({ vercel }, `${host.data} now opens this store.`);
}

/** Removes a web address from its store (and from Vercel, when it's connected). */
export async function removeStoreDomain(storeId: string, hostname: string): Promise<ActionResult<null>> {
  const sb = await platform();
  if (!sb) return fail("Only the platform's administrators can change web addresses.");
  const { error } = await sb.rpc("platform_remove_domain", { p_hostname: hostname });
  if (error) return fail(friendlyError(error));
  await removeVercelDomain(hostname);
  changed(storeId);
  return ok(null, `${hostname} no longer opens this store.`);
}

/** Lets someone else run the platform too (they need an account first). */
export async function grantPlatformAdmin(email: string): Promise<ActionResult<null>> {
  const sb = await platform();
  if (!sb) return fail("Only the platform's administrators can do this.");
  if (!z.string().email().safeParse(email.trim()).success) return fail("Enter their email address.");
  const { error } = await sb.rpc("platform_grant_admin", { p_email: email.trim() });
  if (error) return fail(friendlyError(error));
  revalidatePath("/admin/stores");
  return ok(null, `${email.trim()} can now create and run stores.`);
}

/** Takes away someone's platform access (never your own). */
export async function revokePlatformAdmin(userId: string): Promise<ActionResult<null>> {
  const sb = await platform();
  if (!sb) return fail("Only the platform's administrators can do this.");
  if (!uuid.safeParse(userId).success) return fail("Unknown person.");
  const { error } = await sb.rpc("platform_revoke_admin", { p_user_id: userId });
  if (error) return fail(friendlyError(error));
  revalidatePath("/admin/stores");
  return ok(null, "Platform access removed. They keep their roles in each store.");
}

// --- Access for a store's people (a client who bought it, their team) -----------------------

const accessSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).email("Enter their email address."),
  role: z.enum(["owner", "admin", "staff"]),
});

/** The address the administrator is using now, which every store's admin answers at. */
async function requestOrigin() {
  const h = await headers();
  const host = h.get("host");
  if (!host) return null;
  const local = /^(localhost|127\.0\.0\.1|[^:]+\.localhost)(:\d+)?$/.test(host);
  return `${local ? "http" : "https"}://${host}`;
}

/**
 * Gives someone a role at one store, and nowhere else: a client who bought the store (as its
 * owner), or their team. Someone without an account gets one by invitation: a link, made once
 * and shown only to the administrator, to send them (WhatsApp, email). It signs them in once,
 * to choose a password, and opens the store's admin. Someone who has an account signs in with
 * their own password: no link is ever made that signs in to an existing account.
 */
export async function giveStoreAccess(storeId: string, input: { email: string; role: string }): Promise<ActionResult<{ email: string; link: string | null }>> {
  const sb = await platform();
  if (!sb) return fail("Only the platform's administrators can give access to a store.");
  if (!uuid.safeParse(storeId).success) return fail("Unknown store.");
  const parsed = accessSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Check the form.");
  const { email, role } = parsed.data;
  const { data: store } = await sb.rpc("platform_stores").eq("id", storeId).maybeSingle();
  if (!store) return fail("Unknown store.");

  // An invitation makes the account, or (not yet accepted) replaces the last one's link; it is
  // refused, with nothing made, once the account is in use.
  let link: string | null = null;
  const invited = await supabaseService().auth.admin.generateLink({ type: "invite", email });
  if (invited.error) {
    if (invited.error.code !== "email_exists") return fail("The invitation couldn't be made. Try again.");
  } else {
    const origin = await requestOrigin();
    const { hashed_token, verification_type } = invited.data.properties;
    if (!origin || !hashed_token) return fail("The invitation couldn't be made. Try again.");
    link = `${origin}/auth/confirm?${new URLSearchParams({ token_hash: hashed_token, type: verification_type, next: "/admin/welcome" })}`;
  }

  // The role, at this store only (the database checks the caller is an owner there).
  const { error } = await (await sessionClient(storeId)).rpc("grant_role", { p_email: email, p_role: role });
  if (error) return fail(friendlyError(error, "Access couldn't be given."));
  changed(storeId);
  return ok({ email, link }, link ? `${email} is invited to ${store.name}.` : `${email} can now sign in to ${store.name}'s admin.`);
}
