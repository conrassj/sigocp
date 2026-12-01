import { useCallback, useEffect, useState } from "react";
import { Workspace } from "./components/layout/Workspace";
import { WorkspaceProvider } from "./context/WorkspaceContext";
import { LoginPage } from "./pages/LoginPage";
import { PortalPage } from "./pages/PortalPage";
import { saveSession, session } from "./services/api";

const isPortalHash = () => location.hash === "#portal";

/**
 * Raíz de la aplicación. Decide qué se muestra:
 *  - el portal ciudadano (público, dirección #portal),
 *  - el ingreso, si no hay sesión,
 *  - el espacio de trabajo del usuario autenticado.
 */
export default function App() {
  const [user, setUser] = useState(session);
  const [portalOpen, setPortalOpen] = useState(isPortalHash);

  useEffect(() => {
    // api.js emite «session-expired» cuando no puede renovar el token.
    const onSessionExpired = () => setUser(null);
    const onHashChange = () => {
      if (isPortalHash()) setPortalOpen(true);
    };
    window.addEventListener("session-expired", onSessionExpired);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.removeEventListener("session-expired", onSessionExpired);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  const openPortal = useCallback(() => {
    setPortalOpen(true);
    location.hash = "portal";
  }, []);

  const closePortal = useCallback(() => {
    setPortalOpen(false);
    location.hash = "dashboard";
  }, []);

  const login = useCallback((newSession) => {
    saveSession(newSession);
    setUser(newSession);
  }, []);

  const logout = useCallback(() => {
    saveSession(null);
    setUser(null);
    location.hash = "dashboard";
  }, []);

  if (portalOpen) return <PortalPage onBack={closePortal} />;
  if (!user) return <LoginPage onLogin={login} onPortal={openPortal} />;

  return (
    <WorkspaceProvider key={`${user.tenantId}-${user.userId}`} onSessionChange={login} user={user} onLogout={logout} onOpenPortal={openPortal}>
      <Workspace />
    </WorkspaceProvider>
  );
}
