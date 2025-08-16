import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";

// Supabase setup
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function Home() {
  const [user, setUser] = useState(null);
  const [chat, setChat] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Sign in with email (simple demo)
  const signIn = async () => {
    const { data, error } = await supabase.auth.signInWithOtp({
      email: prompt("Enter your email to sign in:"),
    });
    if (error) alert(error.message);
    else alert("Check your email for login link!");
  };

  // AI Chat request
  const sendMessage = async () => {
    if (!chat.trim()) return;
    setLoading(true);
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: chat }),
    });
    const data = await res.json();
    setMessages([...messages, { role: "user", text: chat }, { role: "ai", text: data.reply }]);
    setChat("");
    setLoading(false);
  };

  // AI Image request
  const generateImage = async () => {
    const res = await fetch("/api/image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: chat }),
    });
    const data = await res.json();
    setMessages([...messages, { role: "user", text: chat }, { role: "image", url: data.url }]);
    setChat("");
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center p-6">
      <h1 className="text-3xl font-bold mb-4">🚀 NeoMind AI</h1>
      {!user ? (
        <Button onClick={signIn}>Sign In</Button>
      ) : (
        <p>Welcome, {user.email}</p>
      )}

      <div className="w-full max-w-2xl bg-white shadow rounded-xl p-4 mt-6">
        <div className="h-96 overflow-y-auto border-b mb-4 p-2">
          {messages.map((m, i) => (
            <div key={i} className="mb-2">
              {m.role === "image" ? (
                <img src={m.url} alt="AI Image" className="rounded-lg" />
              ) : (
                <p><b>{m.role}:</b> {m.text}</p>
              )}
            </div>
          ))}
        </div>

        <input
          value={chat}
          onChange={(e) => setChat(e.target.value)}
          placeholder="Ask NeoMind..."
          className="border p-2 rounded w-full mb-2"
        />
        <div className="flex gap-2">
          <Button onClick={sendMessage} disabled={loading}>
            {loading ? "Thinking..." : "Send"}
          </Button>
          <Button onClick={generateImage}>Generate Image</Button>
        </div>
      </div>
    </div>
  );
}

// API Routes
// pages/api/chat.js
export async function chatHandler(req, res) {
  const { message } = req.body;
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: message }],
    }),
  });
  const data = await response.json();
  res.json({ reply: data.choices[0].message.content });
}

// pages/api/image.js
export async function imageHandler(req, res) {
  const { prompt } = req.body;
  const response = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({ prompt, n: 1, size: "512x512" }),
  });
  const data = await response.json();
  res.json({ url: data.data[0].url });
}
