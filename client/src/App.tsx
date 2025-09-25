import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "./hooks/use-auth";
import { ProtectedRoute } from "./lib/protected-route";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import StudentDashboard from "@/pages/student-dashboard";
import FacultyDashboard from "@/pages/faculty-dashboard";
import OperatorDashboard from "@/pages/operator-dashboard";

function Router() {
  return (
    <Switch>
      <ProtectedRoute path="/" component={StudentDashboard} allowedRoles={['student']} />
      <ProtectedRoute path="/faculty" component={FacultyDashboard} allowedRoles={['faculty']} />
      <ProtectedRoute path="/library" component={OperatorDashboard} allowedRoles={['library_operator']} />
      <ProtectedRoute path="/foodcourt" component={OperatorDashboard} allowedRoles={['foodcourt_operator']} />
      <Route path="/auth" component={AuthPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
