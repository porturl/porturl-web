import {
  createContext,
  useContext,
  useState,
  type ReactNode,
  useEffect,
} from "react";

interface HeaderContextType {
  title: string;
  setTitle: (title: string) => void;
  actions: ReactNode;
  setActions: (actions: ReactNode) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  showSearch: boolean;
  setShowSearch: (show: boolean) => void;
  onRefresh?: () => void;
  setOnRefresh: (onRefresh?: () => void) => void;
  viewMode?: "list" | "grid";
  setViewMode: (viewMode?: "list" | "grid") => void;
  onToggleViewMode?: () => void;
  setOnToggleViewMode: (onToggle?: () => void) => void;
}

const HeaderContext = createContext<HeaderContextType | undefined>(undefined);

export const HeaderProvider = ({ children }: { children: ReactNode }) => {
  const [title, setTitle] = useState("");
  const [actions, setActions] = useState<ReactNode>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [onRefresh, setOnRefresh] = useState<(() => void) | undefined>();
  const [viewMode, setViewMode] = useState<"list" | "grid" | undefined>();
  const [onToggleViewMode, setOnToggleViewMode] = useState<
    (() => void) | undefined
  >();

  return (
    <HeaderContext.Provider
      value={{
        title,
        setTitle,
        actions,
        setActions,
        searchQuery,
        setSearchQuery,
        showSearch,
        setShowSearch,
        onRefresh,
        setOnRefresh,
        viewMode,
        setViewMode,
        onToggleViewMode,
        setOnToggleViewMode,
      }}
    >
      {children}
    </HeaderContext.Provider>
  );
};

export const useHeader = (config?: {
  title?: string;
  actions?: ReactNode;
  showSearch?: boolean;
  onRefresh?: () => void;
  viewMode?: "list" | "grid";
  onToggleViewMode?: () => void;
}) => {
  const context = useContext(HeaderContext);
  if (!context) throw new Error("useHeader must be used within HeaderProvider");

  const {
    setTitle,
    setActions,
    setShowSearch,
    setOnRefresh,
    setViewMode,
    setOnToggleViewMode,
    setSearchQuery,
  } = context;

  useEffect(() => {
    if (!config) return;
    setTitle(config.title ?? "");
    setActions(config.actions ?? null);
    setShowSearch(config.showSearch ?? false);
    setOnRefresh(() => config.onRefresh);
    setViewMode(config.viewMode);
    setOnToggleViewMode(() => config.onToggleViewMode);
    if (!config.showSearch) {
      setSearchQuery("");
    }
  }, [
    config,
    config?.title,
    config?.actions,
    config?.showSearch,
    config?.onRefresh,
    config?.viewMode,
    config?.onToggleViewMode,
    setTitle,
    setActions,
    setShowSearch,
    setOnRefresh,
    setViewMode,
    setOnToggleViewMode,
    setSearchQuery,
  ]);

  return context;
};
