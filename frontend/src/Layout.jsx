import { Link, Outlet } from "react-router-dom";

export default function Layout() {

  return (

    <div>

      <nav className="bg-slate-800 text-white px-6 py-4 flex gap-6">

        <Link
          to="/"
          className="hover:text-blue-300"
        >
          AI Complaint
        </Link>

        <Link
          to="/dashboard"
          className="hover:text-blue-300"
        >
          Complaint Dashboard
        </Link>

      </nav>

      <Outlet />

    </div>

  );

}