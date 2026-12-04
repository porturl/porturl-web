import { createContext, useContext, useMemo, type ReactNode } from "react";
import { createApiClients, type PortUrlApiClients } from "./client";

const ApiContext = createContext<PortUrlApiClients | undefined>(undefined);

export const ApiProvider = ({
  apiUrl,
  accessToken,
  children,
}: {
  apiUrl: string;
  accessToken?: string;
  children: ReactNode;
}) => {
  const clients = useMemo(
    () => createApiClients(apiUrl, accessToken),
    [apiUrl, accessToken],
  );

  return <ApiContext.Provider value={clients}>{children}</ApiContext.Provider>;
};

export const useApi = (): PortUrlApiClients => {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error("useApi must be used within ApiProvider");
  }
  return context;
};
