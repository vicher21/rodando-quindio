
"use client";

import { useState } from "react";
import { enablePushNotifications } from "@/lib/push-notifications";

export default function PushNotificationButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleEnable() {
    try {
      setLoading(true);
      setMessage("");

      await enablePushNotifications();

      setMessage("¡Notificaciones activadas correctamente!");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "No se pudieron activar las notificaciones."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleEnable}
        disabled={loading}
        style={{
          padding: "12px 18px",
          borderRadius: "12px",
          border: "none",
          background: "#164B37",
          color: "white",
          fontWeight: 600,
          cursor: loading ? "wait" : "pointer",
          opacity: loading ? 0.7 : 1,
        }}
      >
        {loading ? "Activando..." : "Activar notificaciones"}
      </button>

      {message && (
        <p role="status" style={{ marginTop: 10, fontSize: 13 }}>
          {message}
        </p>
      )}
    </div>
  );
}
