"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function DataPwaPanel() {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(
    null,
  );
  const [isStandalone, setIsStandalone] = useState(false);
  const [swState, setSwState] = useState<"unknown" | "ready" | "unsupported">("unknown");

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator &&
        Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    setIsStandalone(standalone);

    if (!("serviceWorker" in navigator)) {
      setSwState("unsupported");
    } else {
      navigator.serviceWorker.ready
        .then(() => setSwState("ready"))
        .catch(() => setSwState("unsupported"));
    }

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  return (
    <div className="space-y-4 text-sm">
      <div className="space-y-2">
        <p className="font-medium">Backup export</p>
        <p className="text-muted-foreground">
          Download a JSON backup of your academy, schedule, research, library, revision, and
          XP data. Attachment file bytes are not included — only metadata.
        </p>
        <Button
          type="button"
          onClick={() => {
            window.location.href = "/api/export";
            toast.success("Export started");
          }}
        >
          Download backup JSON
        </Button>
      </div>

      <div className="space-y-2 border-t border-border pt-4">
        <p className="font-medium">Install as app</p>
        <p className="text-muted-foreground">
          {isStandalone
            ? "PROJECT ILM is already running in installed/standalone mode."
            : "Install to your home screen for a full-screen study experience."}
        </p>
        {installEvent ? (
          <Button
            type="button"
            onClick={async () => {
              await installEvent.prompt();
              const choice = await installEvent.userChoice;
              if (choice.outcome === "accepted") {
                toast.success("Install accepted");
              }
              setInstallEvent(null);
            }}
          >
            Install PROJECT ILM
          </Button>
        ) : (
          <p className="text-xs text-muted-foreground">
            On iOS Safari: Share → Add to Home Screen. On desktop Chrome/Edge, use the install
            icon in the address bar when available.
          </p>
        )}
      </div>

      <div className="space-y-1 border-t border-border pt-4 text-xs text-muted-foreground">
        <p>
          Service worker:{" "}
          {swState === "ready"
            ? "active (shell caching)"
            : swState === "unsupported"
              ? "not supported in this browser"
              : "registering / disabled in some dev setups"}
        </p>
        <p>
          Offline mode shows a read-only shell message. Mutations require a live connection.
        </p>
      </div>
    </div>
  );
}
