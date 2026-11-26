import { RouterProvider } from "react-router-dom";

import AppToaster from "@/components/common/AppToaster";
import AuthProvider from "@/context/auth/AuthProvider";
import { router } from "@/routes/AppRoutes";

const App = () => {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <AppToaster />
    </AuthProvider>
  );
};

export default App;
