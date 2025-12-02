import { FileText, Users } from "lucide-react";
import { cn } from "./lib/utils";
import {
  createBrowserRouter,
  Link,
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
    <nav className="border-b bg-background">
      <div className="container mx-auto">
        <div className="flex h-16 items-center px-4">
          <Link
            to="/"
            className="flex items-center space-x-2 text-lg font-bold mr-8"
          >
            <FileText className="h-6 w-6" />
            <span>RFP Management</span>
          </Link>
          <div className="flex items-center space-x-6">
            <Link
              to="/rfps"
              className={cn(
                "flex items-center space-x-2 text-sm font-medium transition-colors hover:text-primary",
                isActive("/rfps") ? "text-primary" : "text-muted-foreground"
              )}
            >
              <FileText className="h-4 w-4" />
              <span>RFPs</span>
            </Link>
            <Link
              to="/vendors"
              className={cn(
                "flex items-center space-x-2 text-sm font-medium transition-colors hover:text-primary",
                isActive("/vendors") ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Users className="h-4 w-4" />
              <span>Vendors</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

function App() {
  const router = createBrowserRouter([
    { path: "/", element: <RFPList /> },
    { path: "/rfps", element: <RFPList /> },
    { path: "/", element: <RFPList /> },
    { path: "/rfps/create", element: <CreateRFP /> },
    { path: "/rfps/:id", element: <RFPDetails /> },
    { path: "/rfps/:id/comparison", element: <Comparison /> },
    { path: "/vendors", element: <VendorList /> },
  ]);
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto py-6">
        <RouterProvider router={router} />
      </main>
    </div>
  );
}

export default App;
