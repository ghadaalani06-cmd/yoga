import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
export async function requirePlatformAdmin() {
 const supabase=await createSupabaseServerClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login?role=admin");
 const {data:allowed,error}=await supabase.rpc("is_platform_admin");
 if(error || !allowed) redirect("/login?role=admin");
 return user;
}
export async function requireBusinessMember() {
 const supabase=await createSupabaseServerClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login?role=business");
 const {data:membership,error}=await supabase.from("organization_members").select("organization_id,role").eq("user_id",user.id).limit(1).maybeSingle();
 if(error || !membership) redirect("/login?role=business");
 return {user,membership};
}
export async function requireCustomer() {
 const supabase=await createSupabaseServerClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login?role=customer");
 return user;
}