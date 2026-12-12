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
          <MachinesContext>
            <Routes>
              <Route element={<PrivateLayout roles={["member", "admin"]} />}>
               <Route path="/member/*" element={<MemberLayout />} />
               </Route>
              <Route element={<PrivateLayout roles={["admin"]} />}>
             <Route path="/admin/*" element={<AdminLayout />} />
             </Route>
              <Route path="/*" element={<GuestLayout />} />
              <Route element={<PrivateLayout />}>
                <Route path="/member/*" element={<MemberLayout />} />
              </Route>
              <Route path="/admin/*" element={<AdminLayout />} />
            </Routes>
          </MachinesContext>
        </AuthProvider>
      </ThemeProvider>
    </main>
  );
};

export default App;
