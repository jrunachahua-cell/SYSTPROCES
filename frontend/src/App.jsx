import { AuthProvider } from "./context/AuthContext";
import { PermisosProvider } from "./context/PermisosContext";
import { LayoutProvider } from "./context/LayoutContext";

import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <AuthProvider>
      <PermisosProvider>
        <LayoutProvider>
          <AppRoutes />
        </LayoutProvider>
      </PermisosProvider>
    </AuthProvider>
  );
}

export default App;
