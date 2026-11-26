import { RouterProvider } from "react-router-dom";
import { Toaster } from "sonner";

import AuthProvider from "@/context/auth/AuthProvider";
import { router } from "@/routes/AppRoutes";

const App = () => {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <Toaster position="top-right" closeButton />
    </AuthProvider>
  );
};

export default App;
