"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type ButtonHTMLAttributes,
} from "react";
import {
  emptyState,
  recoverState,
  demoKeys,
  removeDemoState,
  type DemoKey,
  persistState,
} from "../modules/requests/storage";
import type { DemoState } from "../modules/requests/types";
import type { Filters } from "../modules/catalog/logic";
import { DemoDialogs } from "./DemoDialogs";
export type Modal = {
  kind: string;
  id?: number;
  role?: "buyer" | "supplier";
} | null;
const defaults: Filters = {
  category: "all",
  filter: "all",
  search: "",
  supplier: null,
  sort: "recommended",
};
function useStoreValue() {
  const [state, setState] = useState<DemoState>(emptyState),
    [ready, setReady] = useState(false),
    [storageError, setStorageError] = useState(false);
  const [recoveryError, setRecoveryError] = useState(false);
  const writableKeys = useRef<DemoKey[]>([]);
  const previous = useRef<DemoState | null>(null);
  const deleting = useRef(false);
  const [filters, setFilters] = useState(defaults),
    [compare, setCompare] = useState<number[]>([]),
    [modal, setModal] = useState<Modal>(null),
    [message, setMessage] = useState("");
  // Read first, then enable persistence. The initial server/client render uses the same empty state.
  // This one-time browser hydration intentionally synchronizes an external store after SSR.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    let restored = emptyState();
    try {
      const recovery = recoverState(window.localStorage);
      restored = recovery.state;
      writableKeys.current = demoKeys.filter((key) =>
        ["loaded", "missing"].includes(recovery.status[key]),
      );
      setRecoveryError(writableKeys.current.length !== demoKeys.length);
    } catch {
      writableKeys.current = [];
      setRecoveryError(true);
    }
    // Initial recovery is not a user edit; do not write it back on mount.
    previous.current = restored;
    setState(restored);
    setReady(true);
  }, []);
  // Report external storage failures without retrying on the resulting render.
  useEffect(() => {
    if (!ready || deleting.current || previous.current === state) return;
    const changedKeys = writableKeys.current.filter(
      (key) => previous.current?.[key] !== state[key],
    );
    previous.current = state;
    try {
      if (!persistState(window.localStorage, state, changedKeys))
        setStorageError(true);
    } catch {
      setStorageError(true);
    }
  }, [state, ready]);
  /* eslint-enable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 3500);
    return () => clearTimeout(timer);
  }, [message]);
  const reset = () => setFilters(defaults);
  const action = (kind: string, role?: "buyer" | "supplier") => {
    if (kind === "close") {
      setModal(null);
      return;
    }
    if (kind === "explore" || kind === "custom") {
      if (kind === "custom") setFilters({ ...defaults, filter: "custom" });
      setModal(null);
      document.getElementById("catalogo")?.scrollIntoView();
      return;
    }
    if (kind === "reset") {
      reset();
      return;
    }
    if (kind === "logout") {
      setState((s) => ({ ...s, profile: null }));
      setModal(null);
      return;
    }
    if (kind === "account") {
      setModal({ kind: state.profile ? "account" : "register", role: "buyer" });
      return;
    }
    if (kind === "confirm-clear") {
      deleting.current = true;
      let result: ReturnType<typeof removeDemoState>;
      try {
        result = removeDemoState(window.localStorage);
      } catch {
        result = { removed: [], failed: [...demoKeys] };
      }
      const next: DemoState = {
        cart: result.removed.includes("cart") ? [] : state.cart,
        favorites: result.removed.includes("favorites") ? [] : state.favorites,
        profile: result.removed.includes("profile") ? null : state.profile,
        orders: result.removed.includes("orders") ? [] : state.orders,
      };
      // Skip the deletion render in persistence. Failed keys remain protected.
      previous.current = next;
      writableKeys.current = demoKeys.filter(
        (key) => !result.failed.includes(key),
      );
      setState(next);
      setCompare([]);
      setModal(null);
      setRecoveryError(result.failed.length > 0);
      if (!result.failed.length) setStorageError(false);
      setMessage(
        result.failed.length
          ? "No se pudo completar la eliminación de los datos de demostración. Algunos datos permanecen guardados."
          : "Datos de demostración eliminados.",
      );
      deleting.current = false;
      return;
    }
    setModal({ kind, role });
  };
  return {
    state,
    setState,
    ready,
    storageError,
    recoveryError,
    filters,
    setFilters,
    compare,
    setCompare,
    modal,
    setModal,
    message,
    toast: setMessage,
    action,
    reset,
  };
}
const StoreContext = createContext<ReturnType<typeof useStoreValue> | null>(
  null,
);
export function useStore() {
  const s = useContext(StoreContext);
  if (!s) throw new Error("StoreProvider requerido");
  return s;
}
export function StoreProvider({ children }: { children: ReactNode }) {
  const store = useStoreValue();
  return (
    <StoreContext.Provider value={store}>
      {children}
      {store.recoveryError && (
        <p className="notice" role="status">
          No se pudieron recuperar o eliminar algunos datos locales. Se
          conservarán sin sobrescribir; los cambios de esas claves solo durarán
          esta sesión.
        </p>
      )}
      {store.storageError && (
        <p className="notice storage-notice" role="status">
          El navegador no permite guardar: los cambios pueden durar solo esta
          sesión.
        </p>
      )}
      <DemoDialogs />
      <div
        id="toast"
        role="status"
        aria-live="polite"
        className={store.message ? "show" : ""}
      >
        {store.message}
      </div>
    </StoreContext.Provider>
  );
}
export function Action({
  action,
  role,
  children,
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "role"> & {
  action: string;
  role?: "buyer" | "supplier";
  children: ReactNode;
}) {
  const store = useStore();
  return (
    <button {...props} onClick={() => store.action(action, role)}>
      {children}
    </button>
  );
}
