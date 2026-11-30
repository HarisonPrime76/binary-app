import { Outlet, useLocation } from "react-router";
import Navbar from "./components/Navbar";

const NO_NAV = ["/login", "/register"];

export default function Root() {
  const location = useLocation();
  const showNav = !NO_NAV.includes(location.pathname);

  return (
    <>
      {showNav && <Navbar />}
      <Outlet />
    </>
  );
}
