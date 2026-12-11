import { useCallback, useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { IoQrCodeSharp } from "react-icons/io5";
import MemberNavbar from "../pages/member/member navbar/MemberNavbar";
import MemberHome from "../pages/member/MemberHome";
import MachinesGuide from "../pages/member/MachinesGuide";
import MemberPass from "../pages/member/MemberPass";
import MemberHistory from "../pages/member/MemberHistory";
import Plans from "../pages/member/Plans";
import Store from "../pages/member/Store";
import NotFound from "../pages/public/NotFound";
import MachineDescription from "../pages/member/machines/MachineDescription";
import QrPassModal from "../pages/member/QrPassModal";
import { useTheme } from "../context/ThemeContext";

const MemberLayout = () => {
  const { lightMode, setLightMode } = useTheme();
  const [passOpen, setPassOpen] = useState(false);
  const closePass = useCallback(() => setPassOpen(false), []);
  const [memberData, setMemberData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // const api = import.meta.env.VITE_API_URL;

  // const fetchMember = async () => {
  //   try {
  //     setLoading(true);
  //     setError(null);

  //     const token = localStorage.getItem("token");

  //     const response = await fetch(`${api}/member/dashboard`, {
  //       method: "GET",
  //       headers: {
  //         Authorization: `Bearer ${token}`,
  //         "Content-Type": "application/json",
  //       },
  //     });

  //     const result = await response.json();

  //     if (!response.ok) {
  //       throw new Error(result.message || "Failed to fetch dashboard");
  //     }

  //     setMemberData(result.data);
  //   } catch (err) {
  //     setError(err.message);
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  // useEffect(fetchMember, []);

  return (
    <div className="flex min-h-screen flex-col relative">
      <MemberNavbar lightMode={lightMode} setLightMode={setLightMode} />

      <div className="flex-1 bg-(--gym-bg)">
        <Routes>
          <Route index element={<Navigate to="member-home" replace />} />

          <Route path="member-home" element={<MemberHome />} />
          <Route path="machines-guide" element={<MachinesGuide />} />
          <Route
            path="machines-guide/:machineId"
            element={<MachineDescription />}
          />
          <Route path="pass" element={<MemberPass />} />
          <Route path="history" element={<MemberHistory />} />
          <Route path="plans" element={<Plans />} />
          <Route path="member-pass" element={<MemberPass />} />
          <Route path="store" element={<Store />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <button
        type="button"
        onClick={() => setPassOpen(true)}
        aria-label="Open QR Pass"
        aria-haspopup="dialog"
        className="fixed bottom-5 right-5 z-50 flex cursor-pointer items-center gap-2 rounded-full bg-orange p-4 text-white shadow-lg shadow-[#FF5A1F]/30 transition-all duration-300 hover:scale-105 hover:bg-(--gym-label) active:scale-95 sm:bottom-6 sm:right-6 sm:gap-3 sm:px-5 sm:py-3.5"
      >
        <IoQrCodeSharp size={24} />
        <span className="hidden font-[Barlow] text-sm font-bold uppercase tracking-wider sm:inline">
          Pass
        </span>
      </button>

      {passOpen && <QrPassModal onClose={closePass} />}
    </div>
  );
};

export default MemberLayout;
