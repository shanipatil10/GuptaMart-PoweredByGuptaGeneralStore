"use client";

import { useState } from "react";
import { getAuthToken } from "@/lib/auth-token";

export default function TokenPage() {
  const [token, setToken] = useState("");
  const [error, setError] = useState("");

  const handleGetToken = async () => {
    try {
      const firebaseToken = await getAuthToken();
      setToken(firebaseToken);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ padding: "30px" }}>
      <h1>Firebase Token</h1>

      <button onClick={handleGetToken}>
        Get Firebase Token
      </button>

      {error && <p>{error}</p>}

      {token && (
        <textarea
          value={token}
          readOnly
          rows={8}
          style={{ width: "100%", marginTop: "20px" }}
        />
      )}
    </div>
  );
}