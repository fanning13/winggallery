"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { supabaseBrowser } from "./supabase/client";

// Returns the signed-in user; sends signed-out visitors back to the landing page.
export function useRequireUser() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    const sb = supabaseBrowser();
    sb.auth.getUser().then(({ data }: { data: { user: User | null } }) => {
      if (!data.user) router.replace("/");
      else setUser(data.user);
    });
  }, [router]);
  return user;
}

const urlCache = new Map<string, { url: string; exp: number }>();

// Private photos need short-lived signed links to show in the page.
export async function signedUrls(paths: string[]): Promise<Record<string, string>> {
  const now = Date.now();
  const out: Record<string, string> = {};
  const need = paths.filter((p) => {
    const c = urlCache.get(p);
    if (c && c.exp > now) {
      out[p] = c.url;
      return false;
    }
    return true;
  });
  if (need.length) {
    const { data } = await supabaseBrowser().storage.from("photos").createSignedUrls(need, 3600);
    (data ?? []).forEach((d: { path: string | null; signedUrl: string }) => {
      if (d.path && d.signedUrl) {
        out[d.path] = d.signedUrl;
        urlCache.set(d.path, { url: d.signedUrl, exp: now + 50 * 60 * 1000 });
      }
    });
  }
  return out;
}
