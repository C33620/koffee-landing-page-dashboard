import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";

type Entry = {
  email: string;
  user_type: "local" | "explorer";
  heard_from: "poster" | "word_of_mouth" | "social_media" | null;
};

const PASSWORD = import.meta.env.VITE_DASHBOARD_PASSWORD;

function formatHeardFrom(value: Entry["heard_from"]) {
  switch (value) {
    case "poster":
      return "Poster";
    case "word_of_mouth":
      return "Word of Mouth";
    case "social_media":
      return "Social Media";
    default:
      return "—";
  }
}

export default function App() {
  const [authed, setAuthed] = useState(false);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [data, setData] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(false);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (input === PASSWORD) {
      setAuthed(true);
      setError("");
    } else {
      setError("Wrong password.");
    }
  }

  useEffect(() => {
    if (!authed) return;

    let cancelled = false;

    async function loadData() {
      setLoading(true);

      const { data, error } = await supabase
        .from("waitlist")
        .select("email, user_type, heard_from")
        .order("created_at", { ascending: false });

      if (cancelled) return;

      if (!error && data) {
        setData(data as Entry[]);
      }

      setLoading(false);
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [authed]);

  const locals = data.filter((d) => d.user_type === "local").length;
  const explorers = data.filter((d) => d.user_type === "explorer").length;
  const poster = data.filter((d) => d.heard_from === "poster").length;
  const wordOfMouth = data.filter(
    (d) => d.heard_from === "word_of_mouth",
  ).length;
  const socialMedia = data.filter(
    (d) => d.heard_from === "social_media",
  ).length;

  function downloadCSV() {
    const rows = [
      ["Email", "User Type", "Heard From"],
      ...data.map((d) => [d.email, d.user_type, formatHeardFrom(d.heard_from)]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "waitlist.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!authed) {
    return (
      <div className="page">
        <div className="login-box">
          <h1 className="title">Koffee Dashboard</h1>
          <p className="subtitle">Enter password to continue</p>
          <form onSubmit={handleLogin} className="form">
            <input
              type="password"
              placeholder="Password"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="input"
            />
            {error && <p className="error">{error}</p>}
            <button type="submit" className="button">
              Enter
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="header">
          <h1 className="title">Koffee Waitlist</h1>
          <button onClick={downloadCSV} className="button">
            ↓ Download CSV
          </button>
        </div>

        <div className="stats">
          <div className="stat-card">
            <span className="stat-number">{data.length}</span>
            <span className="stat-label">Total Signups</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{locals}</span>
            <span className="stat-label">Local</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{explorers}</span>
            <span className="stat-label">Cultural Explorer</span>
          </div>
        </div>

        <div className="section-header">
          <h2 className="section-title">Heard From</h2>
        </div>

        <div className="stats">
          <div className="stat-card">
            <span className="stat-number">{poster}</span>
            <span className="stat-label">Flyer</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{wordOfMouth}</span>
            <span className="stat-label">Word of Mouth</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{socialMedia}</span>
            <span className="stat-label">Social Media</span>
          </div>
        </div>

        {loading ? (
          <p className="loading-text">Loading...</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th className="th">#</th>
                  <th className="th">Email</th>
                  <th className="th">Type</th>
                  <th className="th">Heard From</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row, i) => (
                  <tr
                    key={`${row.email}-${i}`}
                    className={i % 2 === 0 ? "row-even" : "row-odd"}
                  >
                    <td className="td">{i + 1}</td>
                    <td className="td">{row.email}</td>
                    <td className="td">
                      {row.user_type === "local"
                        ? "Local"
                        : "Cultural Explorer"}
                    </td>
                    <td className="td">{formatHeardFrom(row.heard_from)}</td>
                  </tr>
                ))}
                {data.length === 0 && (
                  <tr>
                    <td colSpan={4} className="td empty-row">
                      No signups yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
