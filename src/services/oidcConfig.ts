import type { AuthProviderProps } from "react-oidc-context";

interface OidcRedirectState {
  returnTo?: string;
}

export const getOidcConfig = (
  authority: string,
  clientId: string,
): AuthProviderProps => ({
  authority,
  client_id: clientId,
  redirect_uri: window.location.origin,
  scope: "openid profile email offline_access",
  automaticSilentRenew: true,
  onSigninCallback: (user): void => {
    const state = user?.state as OidcRedirectState | undefined;
    const target =
      state?.returnTo && state.returnTo.startsWith("/")
        ? state.returnTo
        : window.location.pathname;
    window.history.replaceState({}, document.title, target);
  },
});
