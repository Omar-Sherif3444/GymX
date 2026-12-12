import { Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import AuthProvider from "./context/AuthContext";
import MachinesContext from "./context/MachinesContext";
import PrivateLayout from "./layouts/PrivateLayout";
import GuestLayout from "./layouts/GuestLayout";
import MemberLayout from "./layouts/MemberLayout";
import AdminLayout from "./layouts/AdminLayout";

const App = () => {
  return (
    <main>
      <ThemeProvider>
        <AuthProvider>
          <MachinesContext>
            <Routes>
              <Route
                element={<PrivateLayout roles={["member", "admin"]} />}
              >
                <Route
                  path="/member/*"
                  element={<MemberLayout />}
                />
              </Route>
              <Route
                element={<PrivateLayout roles={["admin"]} />}
              >
                <Route
                  path="/admin/*"
                  element={<AdminLayout />}
                />
              </Route>
              <Route
                path="/*"
                element={<GuestLayout />}
              />
            </Routes>
          </MachinesContext>
        </AuthProvider>
      </ThemeProvider>
    </main>
  );
};

export default App;
