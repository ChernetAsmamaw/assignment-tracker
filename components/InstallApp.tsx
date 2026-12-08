"use client";

import { useEffect, useState } from "react";
import Icon from "./Icon";

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// Offers "Install app" where the browser allows it (Chrome, Edge, Android), and on an iPhone
// explains Add to Home Screen. Hidden once Pace runs as an installed app.
export default function InstallApp() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [ios, setIos] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone;
    if (standalone) return;
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPrompt);
    };
    const onInstalled = () => setPrompt(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (prompt) {
    return (
      <button type="button" className="install" onClick={async () => { await prompt.prompt(); await prompt.userChoice; setPrompt(null); }}>
        <Icon name="download" size={16} /> Install Pace as an app
      </button>
    );
  }
  if (!ios) return null;
  return (
    <div className="install-ios">
      <button type="button" className="install" onClick={() => setHelp((h) => !h)} aria-expanded={help}>
        <Icon name="download" size={16} /> Add Pace to your Home Screen
      </button>
      {help && <p className="small">In Safari, tap the Share button, then <strong>Add to Home Screen</strong>. Pace opens full screen, like any other app.</p>}
    </div>
  );
}
