import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { Alert, Snackbar, type AlertColor } from "@mui/material";

export interface NotifyOptions {
  type?: AlertColor;
  autoHideDuration?: number;
}

type NotifyFn = (message: string, options?: NotifyOptions) => void;

interface NotificationState {
  open: boolean;
  message: string;
  severity: AlertColor;
  autoHideDuration: number;
}

const NotificationContext = createContext<NotifyFn | undefined>(undefined);

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<NotificationState>({
    open: false,
    message: "",
    severity: "info",
    autoHideDuration: 4000,
  });

  const notify = useCallback<NotifyFn>((message, options) => {
    setState({
      open: true,
      message,
      severity: options?.type ?? "info",
      autoHideDuration: options?.autoHideDuration ?? 4000,
    });
  }, []);

  const handleClose = (_?: unknown, reason?: string) => {
    if (reason === "clickaway") return;
    setState((prev) => ({ ...prev, open: false }));
  };

  return (
    <NotificationContext.Provider value={notify}>
      {children}
      <Snackbar
        open={state.open}
        autoHideDuration={state.autoHideDuration}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleClose}
          severity={state.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {state.message}
        </Alert>
      </Snackbar>
    </NotificationContext.Provider>
  );
};

export const useNotify = (): NotifyFn => {
  const notify = useContext(NotificationContext);
  if (!notify) {
    throw new Error("useNotify must be used within NotificationProvider");
  }
  return notify;
};
