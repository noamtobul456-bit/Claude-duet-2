import React from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from "react-native";
export default function Home() {
  const [prompt,setPrompt]=React.useState("");
  const [reply,setReply]=React.useState("Welcome. Your workspace is ready in safe demo mode.");
  const [busy,setBusy]=React.useState(false);
  async function send() {
    if (!prompt.trim()) return; setBusy(true);
    try {
      const r=await fetch("http://localhost:4100/v1/agent/run",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({threadId:"mobile-main",role:"user",content:prompt})});
      const d=await r.json(); setReply(d.text || "Task received."); setPrompt("");
    } catch { setReply("Could not reach the local API. Configure your deployed API URL."); }
    finally { setBusy(false); }
  }
  return <View style={s.root}><Text style={s.brand}>✦ Duet</Text><Text style={s.title}>Your work, thoughtfully in motion.</Text><ScrollView style={s.feed}><Text style={s.card}>{reply}</Text><Text style={s.hint}>Connectors run in sandbox mode until OAuth is configured.</Text></ScrollView><TextInput style={s.input} value={prompt} onChangeText={setPrompt} placeholder="Ask Duet to help…" multiline/><Pressable style={s.button} onPress={send}><Text style={{color:"white"}}>{busy?"Working…":"Send"}</Text></Pressable></View>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:"#f7f7f5",padding:24,paddingTop:70},brand:{fontSize:24,fontWeight:"800"},title:{fontSize:27,fontWeight:"700",marginTop:26},feed:{marginTop:28,flex:1},card:{backgroundColor:"#ecece5",padding:18,borderRadius:16,fontSize:16,lineHeight:24},hint:{color:"#777",marginTop:18},input:{backgroundColor:"white",borderRadius:14,padding:16,minHeight:60},button:{backgroundColor:"#282923",padding:16,borderRadius:14,alignItems:"center",marginTop:10}});
