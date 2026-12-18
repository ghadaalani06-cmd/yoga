import { useState } from "react";
import { View, Text, TextInput, Pressable, Alert } from "react-native";
import { Link, router } from "expo-router";
import { supabase } from "../lib/supabase";
export default function SignIn() {
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [busy,setBusy]=useState(false);
 async function signIn() {
  if(!supabase) { Alert.alert("Setup needed","Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to the mobile app environment."); return; }
  setBusy(true);
  const {error}=await supabase.auth.signInWithPassword({email,password});
  setBusy(false);
  if(error) Alert.alert("Sign in failed",error.message); else router.replace("/account");
 }
 return <View style={{ flex:1, padding:26, paddingTop:90, backgroundColor:"#F7F6F2" }}>
  <Text style={{ color:"#20352F", fontSize:32, fontWeight:"600" }}>Welcome back</Text>
  <Text style={{ color:"#6E7E76", marginTop:8, marginBottom:28 }}>Sign in to manage your wellness bookings.</Text>
  <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="Email address" style={{ backgroundColor:"white", padding:16, borderRadius:12, marginBottom:12 }} />
  <TextInput value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" placeholder="Password" style={{ backgroundColor:"white", padding:16, borderRadius:12, marginBottom:18 }} />
  <Pressable onPress={signIn} disabled={busy} style={{ backgroundColor:"#20352F", padding:17, borderRadius:12, alignItems:"center", opacity:busy?0.6:1 }}><Text style={{ color:"white", fontWeight:"600" }}>{busy?"Signing in…":"Continue"}</Text></Pressable>
  <Link href="/" style={{ color:"#6E7E76", marginTop:22 }}>Back to discover</Link>
 </View>;
}