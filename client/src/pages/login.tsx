import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useLogin, useUser } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { LayoutGrid, AlertCircle } from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [, setLocation] = useLocation();
  const login = useLogin();
  const { data: user } = useUser();

  useEffect(() => {
    if (user) {
      setLocation("/home");
    }
  }, [user, setLocation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ username, password }, {
      onSuccess: () => setLocation("/home")
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <Card className="w-full max-w-md shadow-xl shadow-primary/5 border-slate-200/60 bg-white/80 backdrop-blur-xl">
        <CardHeader className="space-y-3 text-center pb-8 pt-10">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-2">
            <LayoutGrid className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold font-display tracking-tight text-slate-900">
            Welcome Back
          </CardTitle>
          <CardDescription className="text-base text-slate-500">
            Sign in to Event Manager
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {login.error && (
              <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-lg flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4" />
                {login.error.message}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="username" className="text-slate-700 font-semibold">Username</Label>
              <Input 
                id="username" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-12 bg-white border-slate-200 focus-visible:ring-primary/20 focus-visible:border-primary text-base" 
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-slate-700 font-semibold">Password</Label>
              </div>
              <Input 
                id="password" 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 bg-white border-slate-200 focus-visible:ring-primary/20 focus-visible:border-primary text-base" 
              />
            </div>
            <Button 
              type="submit" 
              className="w-full h-12 text-base font-semibold shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 transition-all duration-300"
              disabled={login.isPending}
            >
              {login.isPending ? "Signing in..." : "Sign In"}
            </Button>
          </form>
          <div className="mt-8 text-center text-sm text-slate-500">
            Need public access? <a href="/attendee" className="text-primary font-medium hover:underline">Go to Attendee Portal</a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
