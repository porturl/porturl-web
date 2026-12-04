import { useEffect, useMemo } from "react";
import { useAuth } from "react-oidc-context";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { theme } from "./theme";
import { Layout } from "./components/Layout";
import { NotificationProvider } from "./components/NotificationContext";
import { ApiProvider } from "./api/ApiContext";
import { ApiError } from "./api/client";
import Dashboard from "./pages/dashboard";
import { ApplicationCreate, ApplicationEdit } from "./pages/applications";
import { CategoryCreate, CategoryEdit } from "./pages/Categories";
import { UserCreate, UserEdit, UserList } from "./pages/users";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";

export const App = () => {
  const auth = useAuth();

  useEffect(() => {
    if (
      !auth.isLoading &&
      !auth.isAuthenticated &&
      !auth.activeNavigator &&
      !auth.error
    ) {
      void auth.signinRedirect({
        state: {
          returnTo: window.location.pathname + window.location.search,
        },
      });
    }
  }, [
    auth.isLoading,
    auth.isAuthenticated,
    auth.activeNavigator,
    auth.error,
    auth.signinRedirect,
    auth,
  ]);

  const queryClient = useMemo(() => {
    const handleAuthError = (error: unknown) => {
      if (error instanceof ApiError && error.status === 401) {
        void auth.signinRedirect({
          state: {
            returnTo: window.location.pathname + window.location.search,
          },
        });
      }
    };

    return new QueryClient({
      queryCache: new QueryCache({ onError: handleAuthError }),
      mutationCache: new MutationCache({ onError: handleAuthError }),
      defaultOptions: {
        queries: {
          retry: (failureCount, error) => {
            if (
              error instanceof ApiError &&
              (error.status === 401 || error.status === 403)
            ) {
              return false;
            }
            return failureCount < 1;
          },
        },
      },
    });
  }, [auth]);

  if (auth.isLoading) {
    return <div>Loading...</div>;
  }

  if (auth.error) {
    return <div>Oops... {auth.error.message}</div>;
  }

  if (!auth.isAuthenticated) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          flexDirection: "column",
        }}
      >
        <h1>Redirecting to login...</h1>
      </div>
    );
  }

  const apiUrl = window.env?.apiUrl || "http://localhost:8080/api";

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <NotificationProvider>
        <ApiProvider apiUrl={apiUrl} accessToken={auth.user?.access_token}>
          <QueryClientProvider client={queryClient}>
            <BrowserRouter>
              <Routes>
                <Route element={<Layout />}>
                  <Route path="/" element={<Dashboard />}>
                    <Route
                      path="applications/create"
                      element={<ApplicationCreate />}
                    />
                    <Route
                      path="applications/:id"
                      element={<ApplicationEdit />}
                    />
                    <Route
                      path="categories/create"
                      element={<CategoryCreate />}
                    />
                    <Route path="categories/:id" element={<CategoryEdit />} />
                  </Route>
                  <Route path="/users" element={<UserList />} />
                  <Route path="/users/create" element={<UserCreate />} />
                  <Route path="/users/:id" element={<UserEdit />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </QueryClientProvider>
        </ApiProvider>
      </NotificationProvider>
    </ThemeProvider>
  );
};
