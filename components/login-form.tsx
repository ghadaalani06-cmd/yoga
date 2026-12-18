"use client";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
type Role = "customer" | "business" | "admin";
const copy = {
 customer: { title: "Welcome back", subtitle: "Sign in to discover and manage your wellness bookings." },
 business: { title: "Your studio, in sync.", subtitle: "Manage your timetable, team and community." },
 admin: { title: "Platform control", subtitle: "Private sign-in for the Still software owner." }
};
export function LoginForm({ role }: { role: Role }) {
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 async function submit(e: React.FormEvent) {
  e.preventDefault(); setBusy(true); setError("");
  try {
   const supabase=createSupabaseBrowserClient();
   const {data,error}=await supabase.auth.signInWithPassword({email,password});
   if(error) throw error;
   if(role==="admin") {
    const {data:allowed,error:checkError}=await supabase.rpc("is_platform_admin");
    if(checkError || !allowed) { await supabase.auth.signOut(); throw new Error("This account is not authorized for platform administration."); }
    window.location.assign("/admin");
   } else if(role==="business") {
    const {data:members,error:memberError}=await supabase.from("organization_members").select("organization_id").eq("user_id",data.user.id).limit(1);
    if(memberError || !members?.length) { await supabase.auth.signOut(); throw new Error("No studio access is assigned to this account yet."); }
    window.location.assign("/business");
   } else window.location.assign("/customer");
  } catch(err) { setError(err instanceof Error ? err.message : "Unable to sign in."); }
  finally { setBusy(false); }
 }
 const text=copy[role];
 return <main className="auth-shell"><section className="auth-card"><a className="brand-mark" href="/">still<span>.</span></a><p className="eyebrow">{role==="admin"?"OWNER ACCESS":role==="business"?"STUDIO PORTAL":"MEMBER ACCESS"}</p><h1>{text.title}</h1><p className="auth-subtitle">{text.subtitle}</p><form onSubmit={submit} className="auth-form"><label>Email address<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password"/></label>{error&&<p className="form-error">{error}</p>}<button disabled={busy}>{busy?"Signing in…":"Sign in"}</button></form><a className="back-link" href="/">Back to Still</a></section></main>;
}