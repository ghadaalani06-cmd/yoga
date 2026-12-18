"use server";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
export async function createClassSession(formData: FormData) {
 const supabase=await createSupabaseServerClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login?role=business");
 const {data:membership,error:membershipError}=await supabase.from("organization_members").select("organization_id,role").eq("user_id",user.id).limit(1).maybeSingle();
 if(membershipError || !membership || !["owner","admin","manager","instructor"].includes(membership.role)) throw new Error("You do not have permission to create classes.");
 const title=String(formData.get("title")||"").trim();
 const starts=String(formData.get("starts_at")||"");
 const ends=String(formData.get("ends_at")||"");
 const capacity=Number(formData.get("capacity"));
 const price=Number(formData.get("price")||0);
 if(!title || !starts || !ends || !Number.isInteger(capacity) || capacity<1 || !Number.isFinite(price) || price<0) throw new Error("Please complete all required fields.");
 const {error}=await supabase.from("class_sessions").insert({organization_id:membership.organization_id,title,starts_at:new Date(starts).toISOString(),ends_at:new Date(ends).toISOString(),capacity,price_minor:Math.round(price*100),currency:"AED",is_published:false,instructor_user_id:user.id});
 if(error) throw new Error(error.message);
 revalidatePath("/business/schedule");
 redirect("/business/schedule?created=1");
}
