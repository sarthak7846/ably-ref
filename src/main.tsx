// src/main.tsx
import * as Ably from "ably";
import { AblyProvider } from "ably/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { adminToken, helperToken } from "./constants.ts";

// Create your Ably Realtime client
// const realtimeClient = new Ably.Realtime({
//   key: 'xVLyHw.5xapUg:Ns7Pw1mwtxELWtPDX2e88sHZfMqKuO7wFjuokNYrvGI',
//   clientId: 'my-first-client',
// });

const adminClient = new Ably.Realtime({
  authUrl: `${import.meta.env.VITE_BACKEND_URL_LOCAL}/chat/connect`,
  authHeaders: {
    Authorization: `Bearer ${adminToken}`, // Your JWT
  },
  // Ably will automatically refresh before expiration
});

const helperClient = new Ably.Realtime({
  authUrl: `${import.meta.env.VITE_BACKEND_URL_LOCAL}/chat/connect`,
  authHeaders: {
    Authorization: `Bearer ${helperToken}`, // Your JWT
  },
  // Ably will automatically refresh before expiration
});

// const employerClient = new Ably.Realtime({
//   authUrl: `${import.meta.env.VITE_BACKEND_URL_LOCAL}/chat/connect`,
//   authHeaders: {
//     Authorization: `Bearer ${empToken}`, // Your JWT
//   },
//   // Ably will automatically refresh before expiration
// });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <h2 className="bg-white text-center text-lg font-semibold text-blue-500">
      Ably Advanced Realtime Pub/Sub
    </h2>
    <div className="flex h-screen w-screen">
      <div className="flex-1 border-r">
        <AblyProvider client={adminClient}>
          <App userLabel="Admin" token={adminToken} />
        </AblyProvider>
      </div>

      {/* User 2 */}
      <div className="flex-1">
        <AblyProvider client={helperClient}>
          <App userLabel="Helper" token={helperToken} />
        </AblyProvider>
      </div>

      {/* <div className="flex-1">
        <AblyProvider client={employerClient}>
          <App userLabel="Employer" />
        </AblyProvider>
      </div> */}
    </div>
  </StrictMode>
);
