import { Navigate, Outlet } from "react-router-dom";
import MachinesContext from "../context/MachinesContext";
import { useAuth } from "../context/AuthContext";

const PrivateLayout = () => {
  const { conn, userLoading } = useAuth();

  if (userLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!conn) {
    return <Navigate to="/login" replace />;
  }

  return (
    <MachinesContext>
      <Outlet />
    </MachinesContext>
  );
};

export default PrivateLayout;

