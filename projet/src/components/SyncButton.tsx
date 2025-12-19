import React, { useState } from "react";
import { manualSync, SyncSummary } from "../utils/syncService";

interface SyncButtonProps {
  sellerKey: string;
  storeId: number;
}

export const SyncButton: React.FC<SyncButtonProps> = ({ sellerKey, storeId }) => {
  const [status, setStatus] = useState<string>("Idle");
  const [lastSummary, setLastSummary] = useState<SyncSummary | null>(null);

  const handleSync = async () => {
    try {
      setStatus("Syncing...");
      const summary = await manualSync(sellerKey, storeId);
      setLastSummary(summary);
      setStatus("Sync completed!");
    } catch (err: any) {
      console.error("Sync failed", err);
      setStatus("Sync failed: " + (err?.message || "Unknown error"));
    }
  };

  return (
    <div>
      <button
        onClick={handleSync}
        style={{
          padding: "8px 16px",
          borderRadius: "6px",
          backgroundColor: "#4CAF50",
          color: "#fff",
          border: "none",
          cursor: "pointer",
        }}
      >
        Sync Now
      </button>
      <p>Status: {status}</p>
      {lastSummary && (
        <pre style={{ background: "#f5f5f5", padding: "8px" }}>
          {JSON.stringify(lastSummary, null, 2)}
        </pre>
      )}
    </div>
  );
};
