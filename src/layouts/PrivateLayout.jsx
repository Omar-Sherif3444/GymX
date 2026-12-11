import { Navigate, Outlet } from "react-router-dom";
import { useAuth, homeFor } from "../context/AuthContext";

const PrivateLayout = ({ roles }) => {
  const { user, conn, userLoading } = useAuth();

  if (userLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!conn) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homeFor(user.role)} replace />;
  }

  return <Outlet />;
};

export default PrivateLayout;