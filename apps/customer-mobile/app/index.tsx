import { Link } from "expo-router";
import { ScrollView, Text, View, Pressable } from "react-native";
const ink = "#20352F";
const muted = "#6E7E76";
const sessions = [
  { name: "Morning Flow", studio: "The Still House · Dubai", time: "Today · 8:30 AM", type: "YOGA" },
  { name: "Reformer Pilates", studio: "Form Studio · Jumeirah", time: "Today · 10:00 AM", type: "PILATES" },
  { name: "Sound Bath", studio: "Sukun Wellness · DIFC", time: "Today · 6:30 PM", type: "MINDFULNESS" }
];
export default function Home() {
  return <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 24, paddingTop: 64, paddingBottom: 48 }}>
    <Text style={{ color: muted, letterSpacing: 3, fontSize: 11, fontWeight: "700" }}>STILL  /  UAE</Text>
    <Text style={{ color: ink, fontSize: 36, lineHeight: 42, fontWeight: "600", marginTop: 24 }}>Make space for{ "\n" }yourself.</Text>
    <Text style={{ color: muted, fontSize: 15, marginTop: 12, lineHeight: 23 }}>Find your next moment of movement, calm and connection.</Text>
    <View style={{ backgroundColor: "#E7EDE6", padding: 20, borderRadius: 20, marginTop: 28 }}>
      <Text style={{ color: ink, fontSize: 12, fontWeight: "700", letterSpacing: 1 }}>YOUR WELLNESS, YOUR WAY</Text>
      <Text style={{ color: ink, fontSize: 22, fontWeight: "600", marginTop: 8 }}>Discover classes near you</Text>
      <Text style={{ color: muted, marginTop: 8 }}>Yoga · Pilates · Fitness · Recovery</Text>
    </View>
    <Text style={{ color: ink, fontSize: 22, fontWeight: "600", marginTop: 32, marginBottom: 16 }}>Coming up today</Text>
    {sessions.map((s) => <View key={s.name} style={{ backgroundColor: "white", padding: 18, borderRadius: 16, marginBottom: 12 }}>
      <Text style={{ color: "#8B9A8D", fontSize: 10, letterSpacing: 1.5, fontWeight: "700" }}>{s.type}</Text>
      <Text style={{ color: ink, fontSize: 18, fontWeight: "600", marginTop: 8 }}>{s.name}</Text>
      <Text style={{ color: muted, marginTop: 5 }}>{s.studio}</Text>
      <Text style={{ color: ink, marginTop: 12 }}>{s.time}</Text>
    </View>)}
    <Link href="/sign-in" asChild><Pressable style={{ backgroundColor: ink, padding: 17, borderRadius: 14, alignItems: "center", marginTop: 14 }}><Text style={{ color: "white", fontWeight: "600" }}>Sign in to book</Text></Pressable></Link>
  </ScrollView>;
}