import { Toaster } from "@/components/ui/toast";
import { AppRoutes } from "@/routes";

function App() {
  return (
    <Toaster>
      <AppRoutes />
    </Toaster>
  );
}

export default App;
