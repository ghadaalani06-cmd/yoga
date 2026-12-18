import { requireBusinessMember } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
export default async function SchedulePage() {
 const {membership}=await requireBusinessMember();
 const supabase=await createSupabaseServerClient();
 const {data:sessions}=await supabase.from("class_sessions").select("id,title,starts_at,ends_at,capacity,is_published").eq("organization_id",membership.organization_id).order("starts_at").limit(50);
 return <main className="portal-shell"><nav className="portal-nav"><a className="brand-mark" href="/">still<span>.</span></a><a href="/business">← Studio workspace</a></nav><section className="portal-content"><p className="eyebrow">SCHEDULE MANAGEMENT</p><h1>Your timetable.</h1><p className="auth-subtitle">Review upcoming classes. Schedule creation and publishing controls are the next implementation step.</p><div className="schedule-list">{sessions?.length ? sessions.map(s=><article className="schedule-row" key={s.id}><div><strong>{s.title}</strong><p>{new Date(s.starts_at).toLocaleString("en-AE",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Dubai"})}</p></div><span>{s.capacity} spots</span><span>{s.is_published?"Published":"Draft"}</span></article>) : <p className="empty-state">No classes scheduled yet. Your published timetable will appear here.</p>}</div></section></main>;
}