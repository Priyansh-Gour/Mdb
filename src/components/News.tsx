import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Notice = {
  id: string;
  title: string;
  date: string;
  tag?: "Info" | "Update" | "Event" | "Alert" | null;
  description?: string | null;
  href?: string | null;
};

export default function News() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("notices")
      .select("*")
      .order("date", { ascending: false })
      .then(({ data }) => setNotices((data || []) as any))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return <div style={{ maxWidth: 800, margin: "2rem auto" }}>Loading…</div>;

  return (
    <div style={{ maxWidth: 800, margin: "2rem auto", padding: 20 }}>
      <h1 style={{ marginBottom: 16 }}>News &amp; Updates</h1>
      {notices.length === 0 ? (
        <p>No news available.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {notices.map((n) => (
            <li
              key={n.id}
              style={{
                marginBottom: 20,
                borderBottom: "1px solid #ddd",
                paddingBottom: 12,
              }}
            >
              <h3 style={{ marginBottom: 6 }}>{n.title}</h3>
              <p style={{ color: "#666", marginBottom: 6 }}>
                {new Date(n.date).toLocaleDateString()}{" "}
                {n.tag ? `(${n.tag})` : ""}
              </p>
              {n.description && (
                <p style={{ marginBottom: 6 }}>{n.description}</p>
              )}
              {n.href && (
                <a href={n.href} target="_blank" rel="noreferrer">
                  Read more
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
