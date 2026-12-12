import { Routes, Route, useLocation } from "react-router-dom";
import { landingTokens } from "../components/theme";
import { useLandingTheme } from "../components/useLandingTheme";
import MachinesGuide from "../pages/member/MachinesGuide";
import Landing from "../pages/public/Landing";
import Login from "../pages/public/Login";
import Register from "../pages/public/Register";
import NotFound from "../pages/public/NotFound";
import HomePlans from "../pages/public/HomePlans";
import Footer from "../components/Footer";
import LandingNavbar from "./../components/Navbar";

const GuestLayout = () => {
  const { theme } = useLandingTheme();
  const { pathname } = useLocation();

  return (
    <main
      style={landingTokens(theme)}
      className="flex min-h-screen flex-col font-(family-name:--lp-font-body) leading-normal text-(--lp-ink)"
    >
      <div className="flex-1">
        {pathname !== "/login" && pathname !== "/register" && <LandingNavbar />}
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="machines" element={<MachinesGuide />} />
          <Route path="plans" element={<HomePlans />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer />
      </div>
    </main>
  );
};

export default GuestLayout;
