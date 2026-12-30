"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { trackMetaEvent } from "@/lib/meta-pixel";
import { V2_COLORS, V2_EACH, V2_ENGRAVE_MAX, V2_PREORDER, v2PaidEngravings, v2PaidSpares, v2Total, v2Was, type ActionId, type V2Color, type V2Qty, type V2Unit } from "@/lib/v2";

type Status = "idle" | "sending" | "preview" | "error";

type Build = {
  /** One, two, or the pack of four. */
  qty: V2Qty;
  /** The tools in the order, as many as `qty`. */
  units: V2Unit[];
  /** The four they'd get, also while fewer are picked. The order is the first `qty` of them. */
  pack: V2Unit[];
  /** What paid engraving adds, in cents. */
  extra: number;
  /** How many spare brush heads are paid for, and what they come to in cents. The pack of four comes
      with its own, so there it's none. */
  spares: number;
  spareCost: number;
  /** The whole order in cents, extras included, and what it was at the regular price. */
  total: number;
  was: number;
  /** Which of them is on the 3D stage. The colors and name below are this one's. */
  at: number;
  panel: V2Color;
  flag: V2Color;
  engraving: string;
  /** How many are left in the first batch, or null when Shopify wouldn't say. */
  left: number | null;
  /** What the 3D tool is showing right now, or null when it's folded. */
  action: ActionId | null;
  setQty: (q: V2Qty) => void;
  setAt: (i: number) => void;
  setPanel: (c: V2Color) => void;
  setFlag: (c: V2Color) => void;
  setEngraving: (t: string) => void;
  setSpares: (n: number) => void;
  toggle: (a: ActionId) => void;
  setAction: Dispatch<SetStateAction<ActionId | null>>;
  preorder: () => void;
  status: Status;
};

const BuildContext = createContext<Build | null>(null);

export function useBuild() {
  const b = useContext(BuildContext);
  if (!b) throw new Error("useBuild needs a BuildProvider above it");
  return b;
}

/** Four tools from the first one: the same panels, and one flag of each color. */
const packFrom = (first: V2Unit): V2Unit[] => [
  first,
  ...V2_COLORS.filter((c) => c.id !== first.flag).map((c) => ({ panel: first.panel, flag: c.id, engraving: "" })),
];

/** The visitor's order: one V2, two or four, each with its own colors and name. */
export function BuildProvider({
  children,
  flag: firstFlag = "Blue",
  panel: firstPanel = "Black",
  left = null,
}: {
  children: ReactNode;
  flag?: V2Color;
  panel?: V2Color;
  left?: number | null;
}) {
  const [qty, setQtyState] = useState<V2Qty>(1);
  const [all, setAll] = useState<V2Unit[]>(() => packFrom({ panel: firstPanel, flag: firstFlag, engraving: "" }));
  const [picked, setPicked] = useState(0);
  /** Someone has changed the second, third or fourth tool, so leave them as they are. */
  const [own, setOwn] = useState(false);
  const [added, setAdded] = useState(0);
  const [action, setAction] = useState<ActionId | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  // Coming back from checkout can bring this page back just as it was left, mid "Opening checkout".
  useEffect(() => {
    const back = (e: PageTransitionEvent) => { if (e.persisted) setStatus("idle"); };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);

  const at = qty === 1 ? 0 : picked;
  const { panel, flag, engraving } = all[at];

  // Picking a colour should show it: fold away anything that hides the front.
  const face = useCallback(
    () => setAction((a) => (a === "flag" || a === "engrave" ? a : null)),
    []
  );
  const edit = useCallback(
    (change: Partial<V2Unit>) => {
      setAll((units) => units.map((u, i) => (i === at ? { ...u, ...change } : u)));
      if (at) setOwn(true);
    },
    [at]
  );
  const setPanel = useCallback((c: V2Color) => { edit({ panel: c }); face(); }, [edit, face]);
  const setFlag = useCallback((c: V2Color) => { edit({ flag: c }); face(); }, [edit, face]);
  const setEngraving = useCallback((t: string) => {
    edit({ engraving: t.slice(0, V2_ENGRAVE_MAX) });
    setAction("engrave");
  }, [edit]);
  // Adding a spare shows what it's for: the head comes off the tool on the stage.
  const setSpares = useCallback((n: number) => {
    setAdded(Math.min(V2_PREORDER.spareMax, Math.max(0, n)));
    setAction((a) => (n > 0 ? "newbrush" : a === "newbrush" ? null : a));
  }, []);
  const setQty = useCallback((q: V2Qty) => {
    setQtyState(q);
    setPicked(0);
    if (q > 1 && !own) setAll((units) => packFrom(units[0]));
  }, [own]);
  const setAt = useCallback((i: number) => { setPicked(i); face(); }, [face]);
  const toggle = useCallback((a: ActionId) => setAction((now) => (now === a ? null : a)), []);

  const units = useMemo(() => all.slice(0, qty), [all, qty]);
  const extra = v2PaidEngravings(units) * V2_PREORDER.engraveCents;
  const spares = v2PaidSpares(qty, added);
  const spareCost = spares * V2_PREORDER.spareCents;
  const total = v2Total(qty) + extra + spareCost;
  const was = v2Was(qty) + extra + spareCost;
  const pack = useMemo(() => (qty > 1 || own ? all : packFrom(all[0])), [all, qty, own]);

  const preorder = useCallback(async () => {
    setStatus("sending");
    try {
      const res = await fetch("/api/preorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ units, spares }),
      });
      const json = await res.json();
      if (res.ok && json.checkoutUrl) {
        trackMetaEvent("InitiateCheckout", {
          value: total / 100,
          currency: "USD",
          num_items: qty,
          content_type: "product",
          contents: [{ id: V2_PREORDER.variantId ?? "v2-preorder", quantity: qty, item_price: V2_EACH[qty] / 100 }],
        });
        window.location.href = json.checkoutUrl;
        return;
      }
      setStatus(json.error === "not_configured" ? "preview" : "error");
    } catch {
      setStatus("error");
    }
  }, [units, spares, qty, total]);

  const value = useMemo(
    () => ({
      qty, units, pack, extra, spares, spareCost, total, was, at, panel, flag, engraving, left, action, status,
      setQty, setAt, setPanel, setFlag, setEngraving, setSpares, toggle, setAction, preorder,
    }),
    [qty, units, pack, extra, spares, spareCost, total, was, at, panel, flag, engraving, left, action, status, setQty, setAt, setPanel, setFlag, setEngraving, setSpares, toggle, preorder]
  );
  return <BuildContext.Provider value={value}>{children}</BuildContext.Provider>;
}
