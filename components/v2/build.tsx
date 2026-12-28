"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { trackMetaCustom } from "@/lib/meta-pixel";
import { V2_ENGRAVE_MAX, type ActionId, type V2Color } from "@/lib/v2";

type Reserve = "idle" | "sending" | "preview" | "error";

type Build = {
  panel: V2Color;
  flag: V2Color;
  engraving: string;
  /** What the 3D tool is showing right now, or null when it's folded. */
  action: ActionId | null;
  setPanel: (c: V2Color) => void;
  setFlag: (c: V2Color) => void;
  setEngraving: (t: string) => void;
  toggle: (a: ActionId) => void;
  setAction: Dispatch<SetStateAction<ActionId | null>>;
  reserve: () => void;
  status: Reserve;
};

const BuildContext = createContext<Build | null>(null);

export function useBuild() {
  const b = useContext(BuildContext);
  if (!b) throw new Error("useBuild needs a BuildProvider above it");
  return b;
}

/** The visitor's V2: finish, flag, name, and the $1 reservation that saves it. */
export function BuildProvider({
  children,
  flag: firstFlag = "Blue",
  panel: firstPanel = "Black",
}: {
  children: ReactNode;
  flag?: V2Color;
  panel?: V2Color;
}) {
  const [panel, setPanelState] = useState<V2Color>(firstPanel);
  const [flag, setFlagState] = useState<V2Color>(firstFlag);
  const [engraving, setText] = useState("");
  const [action, setAction] = useState<ActionId | null>(null);
  const [status, setStatus] = useState<Reserve>("idle");

  // Picking a colour should show it: fold away anything that hides the front.
  const face = useCallback(
    () => setAction((a) => (a === "flag" || a === "engrave" ? a : null)),
    []
  );
  const setPanel = useCallback((c: V2Color) => { setPanelState(c); face(); }, [face]);
  const setFlag = useCallback((c: V2Color) => { setFlagState(c); face(); }, [face]);
  const setEngraving = useCallback((t: string) => {
    setText(t.slice(0, V2_ENGRAVE_MAX));
    setAction("engrave");
  }, []);
  const toggle = useCallback((a: ActionId) => setAction((now) => (now === a ? null : a)), []);

  const reserve = useCallback(async () => {
    setStatus("sending");
    try {
      const res = await fetch("/api/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ panel, flag, engraving }),
      });
      const json = await res.json();
      if (res.ok && json.checkoutUrl) {
        trackMetaCustom("ReserveV2", { value: 1, currency: "USD" });
        window.location.href = json.checkoutUrl;
        return;
      }
      setStatus(json.error === "not_configured" ? "preview" : "error");
    } catch {
      setStatus("error");
    }
  }, [panel, flag, engraving]);

  const value = useMemo(
    () => ({
      panel, flag, engraving, action, status,
      setPanel, setFlag, setEngraving, toggle, setAction, reserve,
    }),
    [panel, flag, engraving, action, status, setPanel, setFlag, setEngraving, toggle, reserve]
  );
  return <BuildContext.Provider value={value}>{children}</BuildContext.Provider>;
}
