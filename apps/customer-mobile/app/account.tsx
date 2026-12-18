import { useEffect, useState } from "react";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { supabase } from "../lib/supabase";
export default function Account() {
 const [email,setEmail]=useState<string|null>(null); const [loading,setLoading]=useState(true);
 useEffect(()=>{ let alive=true; supabase?.auth.getUser().then(({data})=>{if(alive){setEmail(data.user?.email??null);setLoading(false);}}); if(!supabase)setLoading(false); return ()=>{alive=false;}; },[]);
 async function signOut(){await supabase?.auth.signOut();router.replace("/");}
 if(loading)return <View style={{flex:1,justifyContent:"center",alignItems:"center"}}><ActivityIndicator/></View>;
 return <View style={{flex:1,padding:28,paddingTop:80,backgroundColor:"#F7F6F2"}}><Text style={{fontSize:12,letterSpacing:2,color:"#6E7E76"}}>STILL / YOUR ACCOUNT</Text><Text style={{fontSize:30,color:"#20352F",fontWeight:"600",marginTop:20}}>Your wellness space</Text><Text style={{marginTop:12,color:"#6E7E76"}}>{email??"You are signed out."}</Text><Text style={{marginTop:28,color:"#20352F",fontSize:18}}>Your bookings and memberships will live here.</Text><Pressable onPress={signOut} style={{marginTop:30,padding:16,backgroundColor:"#20352F",borderRadius:12,alignItems:"center"}}><Text style={{color:"white"}}>Sign out</Text></Pressable></View>;
}