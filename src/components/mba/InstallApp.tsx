import { useEffect, useState } from "react";
import { CheckCircle2, Download, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export function InstallApp() {
  const { lang } = useT();
  const hi = lang === "hi";
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const displayMode = window.matchMedia("(display-mode: standalone)");
    const updateDisplayMode = () => setInstalled(displayMode.matches);
    const onInstallPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
    };
    updateDisplayMode();
    window.addEventListener("beforeinstallprompt", onInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    displayMode.addEventListener("change", updateDisplayMode);
    return () => {
      window.removeEventListener("beforeinstallprompt", onInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      displayMode.removeEventListener("change", updateDisplayMode);
    };
  }, []);

  const install = async () => {
    if (!promptEvent) {
      setShowHelp((visible) => !visible);
      return;
    }
    setBusy(true);
    try {
      const event = promptEvent;
      setPromptEvent(null);
      await event.prompt();
      const choice = await event.userChoice;
      if (choice.outcome === "accepted") toast.success(hi ? "MBA ऐप इंस्टॉल हो रहा है" : "MBA app is being installed");
    } catch {
      toast.error(hi ? "इंस्टॉल नहीं हो सका। नीचे दिए निर्देश आज़माएँ।" : "Could not install. Try the instructions below.");
      setShowHelp(true);
    } finally {
      setBusy(false);
    }
  };

  if (installed) return (
    <div className="flex items-center gap-3 p-4" role="status">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-success/10 text-success"><CheckCircle2 className="h-5 w-5" /></span>
      <div><p className="text-sm font-bold">{hi ? "MBA ऐप इंस्टॉल है" : "MBA app is installed"}</p><p className="mt-0.5 text-xs text-muted-foreground">{hi ? "अब इसे अपने home screen से खोलें।" : "Open it from your home screen."}</p></div>
    </div>
  );

  return (
    <div className="p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-accent"><Smartphone className="h-5 w-5" /></span>
        <div className="min-w-0">
          <p className="text-sm font-bold">{hi ? "MBA को ऐप की तरह इंस्टॉल करें" : "Install MBA like an app"}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{hi ? "अपना ऐप icon पाएँ और full-screen में इस्तेमाल करें।" : "Get your own app icon and a full-screen experience."}</p>
        </div>
      </div>
      <Button onClick={install} disabled={busy} className="mt-3 w-full rounded-xl">
        <Download />{busy ? "…" : promptEvent ? (hi ? "MBA ऐप इंस्टॉल करें" : "Install MBA app") : (hi ? "इंस्टॉल करने का तरीका" : "How to install")}
      </Button>
      {(showHelp || !promptEvent) && <p className="mt-3 rounded-xl bg-muted p-3 text-xs leading-relaxed text-muted-foreground">
        {hi ? "Published app को Android के Chrome में खोलें → ⋮ menu → Install app या Add to Home screen चुनें। Preview के अंदर install option न दिखे तो पहले app publish करें।" : "Open the published app in Android Chrome → ⋮ menu → Install app or Add to Home screen. If the option is missing in preview, publish the app first."}
      </p>}
    </div>
  );
}
