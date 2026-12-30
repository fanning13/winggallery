import { NextResponse } from "next/server";
import { supabaseServer, supabaseAdmin } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "not signed in" }, { status: 401 });
  const uid = auth.user.id;
  const admin = supabaseAdmin();

  // Delete every photo in the user's folder, then the account (rows cascade).
  const { data: folders } = await admin.storage.from("photos").list(uid, { limit: 1000 });
  for (const f of folders ?? []) {
    const { data: files } = await admin.storage.from("photos").list(`${uid}/${f.name}`, { limit: 1000 });
    const paths = (files ?? []).map((x) => `${uid}/${f.name}/${x.name}`);
    if (paths.length) await admin.storage.from("photos").remove(paths);
  }
  const { error } = await admin.auth.admin.deleteUser(uid);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await supabase.auth.signOut();
  return NextResponse.json({ ok: true });
}
