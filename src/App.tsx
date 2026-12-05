import { useEffect, useMemo } from "react";
import { useAuth } from "react-oidc-context";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { Box, CircularProgress, Typography } from "@mui/material";
import { AppThemeProvider } from "./theme";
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

const AppContent = () => {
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
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          gap: 2,
        }}
      >
        <CircularProgress size={28} />
        <Typography variant="body1" color="text.secondary">
          Loading...
        </Typography>
      </Box>
    );
  }

  if (auth.error) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          p: 3,
        }}
      >
        <Typography color="error">Oops... {auth.error.message}</Typography>
      </Box>
    );
  }

  if (!auth.isAuthenticated) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <CircularProgress size={28} />
        <Typography variant="h6">Redirecting to login...</Typography>
      </Box>
    );
  }

  const apiUrl = window.env?.apiUrl || "http://localhost:8080/api";

  return (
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
  );
};

export const App = () => (
  <AppThemeProvider>
    <AppContent />
  </AppThemeProvider>
);
