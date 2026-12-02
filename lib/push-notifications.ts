
"use client";

import { getToken, onMessage } from "firebase/messaging";
import { getFirebaseMessaging } from "./firebase";
import { supabase } from "./supabase";

export async function enablePushNotifications(): Promise<string> {
  if (typeof window === "undefined") {
    throw new Error(
      "Esta función solo está disponible en el navegador."
    );
  }

  if (
    !("Notification" in window) ||
    !("serviceWorker" in navigator)
  ) {
    throw new Error(
      "Este navegador no admite notificaciones push."
    );
  }

  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError) throw sessionError;

  const user = sessionData.session?.user;

  if (!user) {
    throw new Error(
      "Debes iniciar sesión antes de activar las notificaciones."
    );
  }

  const permission = await Notification.requestPermission();

  if (permission !== "granted") {
    throw new Error(
      "No concediste permiso para recibir notificaciones."
    );
  }

  const messaging = await getFirebaseMessaging();

  if (!messaging) {
    throw new Error(
      "Firebase Messaging no está disponible en este navegador."
    );
  }

  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;

  if (!vapidKey) {
    throw new Error(
      "Falta configurar la clave VAPID en .env.local."
    );
  }

  const registration = await navigator.serviceWorker.register(
    "/firebase-messaging-sw.js"
  );

  await navigator.serviceWorker.ready;

  const token = await getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration: registration,
  });

  if (!token) {
    throw new Error(
      "Firebase no pudo registrar este dispositivo."
    );
  }

  // Registrar el dispositivo mediante la función segura de Supabase
  const { data: saved, error: saveError } = await supabase.rpc(
    "register_push_subscription",
    { p_token: token }
  );

  if (saveError) throw saveError;

  if (saved !== true) {
    throw new Error(
      "No pudimos guardar este dispositivo."
    );
  }

  return token;
}

export async function listenToForegroundMessages(
  callback: (title: string, body: string) => void
): Promise<(() => void) | null> {
  const messaging = await getFirebaseMessaging();

  if (!messaging) return null;

  return onMessage(messaging, (payload) => {
    callback(
      payload.notification?.title || "Rodando Quindío",
      payload.notification?.body ||
        "Tienes una nueva actualización."
    );
  });
}
