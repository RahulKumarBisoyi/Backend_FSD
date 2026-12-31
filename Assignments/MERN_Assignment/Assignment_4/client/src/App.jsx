import { useState } from "react";

const API_BASE = "http://localhost:5000";

function App() {
  const [search, setSearch] = useState("");

  const documents = [
    "FSD-Node.pdf",
    "React-Notes.pdf",
    "JavaScript-Notes.pdf",
  ];

  const filteredDocuments = documents.filter((file) =>
    file.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main style={{ maxWidth: 640, margin: "2rem auto", fontFamily: "system-ui, sans-serif", padding: "0 1rem" }}>
      <h2>FSD Notes Portal</h2>
      <label htmlFor="notes-search" style={{ display: "block", marginBottom: "0.5rem" }}>
        Search Notes
      </label>
      <input
        id="notes-search"
        type="search"
        placeholder="Search notes (e.g. React, Node)..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: "100%", padding: "0.625rem", marginBottom: "1rem", boxSizing: "border-box" }}
      />

      {filteredDocuments.length === 0 ? (
        <p>No matching notes found.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: "0.75rem" }}>
          {filteredDocuments.map((file) => (
            <li
              key={file}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0.75rem 1rem",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
              }}
            >
              <span>{file}</span>
              <a
                href={`${API_BASE}/files/${encodeURIComponent(file)}`}
                style={{ fontWeight: 600 }}
              >
                Download
              </a>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default App;
