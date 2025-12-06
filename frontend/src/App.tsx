import { FileText, Users } from "lucide-react";
import { cn } from "./lib/utils";
import {
  createBrowserRouter,
  Link,
  Outlet,
  RouterProvider,
  useLocation,
} from "react-router";
import CreateRFP from "./pages/CreateRFP";
import RFPList from "./pages/RFPList";
import RFPDetails from "./pages/RFPDetails";
import Comparison from "./pages/Comparision";
import VendorList from "./pages/VendorList";

function Navigation() {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/rfps") {
      return location.pathname === "/" || location.pathname.startsWith("/rfps");
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="border-b bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link
            to="/"
            className="flex items-center space-x-2 text-xl font-bold text-gray-900"
          >
            <FileText className="h-7 w-7 text-blue-600" />
            <span>RFP Management</span>
          </Link>
          <div className="flex items-center space-x-1">
            <Link
              to="/rfps"
              className={cn(
                "flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive("/rfps")
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              <FileText className="h-5 w-5" />
              <span>RFPs</span>
            </Link>
            <Link
              to="/vendors"
              className={cn(
                "flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive("/vendors")
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              <Users className="h-5 w-5" />
              <span>Vendors</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

function AppLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="py-8">
        <Outlet />
      </main>
    </div>
  );
}

function App() {
  const router = createBrowserRouter([
    {
      element: <AppLayout />,
      children: [
        { path: "/", element: <RFPList /> },
        { path: "/rfps", element: <RFPList /> },
        { path: "/rfps/create", element: <CreateRFP /> },
        { path: "/rfps/:id", element: <RFPDetails /> },
        { path: "/rfps/:id/comparison", element: <Comparison /> },
        { path: "/vendors", element: <VendorList /> },
      ],
    },
  ]);
  return <RouterProvider router={router} />;
}

export default App;
