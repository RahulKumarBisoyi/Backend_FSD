import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import "../styles/toast.css";

export const ToastContext = createContext(null);

function ToastItem({ toast, onDismiss }) {
  const timerRef = useRef(null);
  const pausedRef = useRef(false);

  const startTimer = useCallback(() => {
    if (!toast.duration || toast.duration <= 0) return;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (!pausedRef.current) {
        onDismiss(toast.id);
      }
    }, toast.duration);
  }, [toast.duration, toast.id, onDismiss]);

  useEffect(() => {
    startTimer();
    return () => clearTimeout(timerRef.current);
  }, [startTimer]);

  const handlePause = () => {
    pausedRef.current = true;
    clearTimeout(timerRef.current);
  };

  const handleResume = () => {
    pausedRef.current = false;
    startTimer();
  };

  const Icon =
    toast.type === "error"
      ? AlertCircle
      : toast.type === "success"
      ? CheckCircle2
      : Info;

  return (
    <div
      className={`toast-card toast-card--${toast.type}`}
      onMouseEnter={handlePause}
      onMouseLeave={handleResume}
      onFocus={handlePause}
      onBlur={handleResume}
    >
      <Icon
        size={18}
        aria-hidden="true"
        className={`toast-card__icon toast-card__icon--${toast.type}`}
      />
      <p className="toast-card__message">{toast.message}</p>
      <button
        type="button"
        className="btn btn--icon btn--ghost"
        style={{ minBlockSize: "2rem", minInlineSize: "2rem" }}
        aria-label="Dismiss notification"
        onClick={() => onDismiss(toast.id)}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [liveMessage, setLiveMessage] = useState("");
  const counterRef = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback((message, { type = "info", duration = 4000 } = {}) => {
    counterRef.current += 1;
    const id = `toast-${counterRef.current}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type, duration }]);
    setLiveMessage(message);
    return id;
  }, []);

  const value = useMemo(
    () => ({
      showToast,
      success: (msg, opts) => showToast(msg, { ...opts, type: "success" }),
      error: (msg, opts) => showToast(msg, { ...opts, type: "error", duration: 6000 }),
      info: (msg, opts) => showToast(msg, { ...opts, type: "info" }),
      dismiss,
    }),
    [showToast, dismiss]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>
      <div role="region" aria-label="Notifications" className="toast-region">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
