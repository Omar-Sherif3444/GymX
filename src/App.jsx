import { Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import PrivateLayout from "./layouts/PrivateLayout";
import GuestLayout from "./layouts/GuestLayout";
import MemberLayout from "./layouts/MemberLayout";
import AdminLayout from "./layouts/AdminLayout";
import AuthProvider from "./context/AuthContext";
import MachinesContext from "./context/MachinesContext";

const App = () => {
  return (
    <main>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            <Route
              path="/admin/*"
              element={
                <MachinesContext>
                  <AdminLayout />
                </MachinesContext>
              }
            />
            <Route element={<PrivateLayout />}>
              <Route path="/member/*" element={<MemberLayout />} />
            </Route>
            <Route path="/*" element={<GuestLayout />} />

          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </main>
  );
};

export default App;
