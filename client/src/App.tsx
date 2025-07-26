import { Link, Route, Switch } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Dashboard from "@/pages/dashboard";
import HomePage from "@/pages/homepage";
import NotFound from "@/pages/not-found";
import {
  SignedIn,
  SignedOut,
  SignIn,
  SignUp,
  UserButton,
} from "@clerk/clerk-react";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <header className="flex justify-end p-4">
          <SignedIn>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
        </header>
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/sign-in">
            <div className="flex justify-center items-center h-screen">
              <SignIn routing="path" path="/sign-in" afterSignInUrl="/dashboard" />
            </div>
          </Route>
          <Route path="/sign-up">
            <div className="flex justify-center items-center h-screen">
              <SignUp routing="path" path="/sign-up" afterSignUpUrl="/dashboard" />
            </div>
          </Route>
          <Route path="/dashboard">
            <SignedIn>
              <Dashboard />
            </SignedIn>
            <SignedOut>
              <div className="flex justify-center items-center h-screen">
                <p>Redirecting to sign in...</p>
              </div>
            </SignedOut>
          </Route>
          <Route path="/analysis/:id">
            <SignedIn>
              <Dashboard />
            </SignedIn>
            <SignedOut>
              <div className="flex justify-center items-center h-screen">
                <p>Redirecting to sign in...</p>
              </div>
            </SignedOut>
          </Route>
          <Route path="/:rest*">
            <NotFound />
          </Route>
        </Switch>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
