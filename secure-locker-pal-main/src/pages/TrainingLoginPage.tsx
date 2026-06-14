
import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

const TrainingLoginPage = () => {
  const { user, login, isLoading } = useAuth();
  const [username, setUsername] = useState("trainer1");
  const [password, setPassword] = useState("password123");
  const [role, setRole] = useState<"trainee" | "trainer" | "admin" | "client">("trainee");

  if (user) {
    if (user.role === "ADMIN") return <Navigate to="/admin/dashboard" />;
    if (user.role === "TRAINER") return <Navigate to="/trainer/dashboard" />;
    if (user.role === "CLIENT") return <Navigate to="/client/dashboard" />;
    return <Navigate to="/trainee/dashboard" />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        await login(username, password);
    } catch (err) {
        console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/20">
      <Card className="w-full max-w-md p-8 shadow-lg ring-1 ring-border rounded-2xl">
        <div className="text-center mb-8">
          <div className="mx-auto w-12 h-12 bg-primary rounded-xl flex items-center justify-center mb-4 text-white font-bold text-xl">LMS</div>
          <h1 className="text-2xl font-bold font-display">Welcome Back</h1>
          <p className="text-muted-foreground mt-2">Sign in to your learning dashboard</p>
        </div>

        {/* Role Toggle */}
        <div className="flex bg-secondary/50 rounded-lg p-1 mb-6 border border-border/50 shadow-sm backdrop-blur-sm">
          <button
            type="button"
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${role === "trainee" ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            onClick={() => setRole("trainee")}
          >
            Trainee
          </button>
          <button
            type="button"
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${role === "trainer" ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            onClick={() => setRole("trainer")}
          >
            Trainer
          </button>
          <button
            type="button"
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${role === "admin" ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            onClick={() => setRole("admin")}
          >
            Admin
          </button>
          <button
            type="button"
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${role === "client" ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            onClick={() => setRole("client")}
          >
            Client
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2 text-left">
            <Label htmlFor="username">Username</Label>
            <Input id="username" type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>
          <div className="space-y-2 text-left">
            <div className="flex justify-between"><Label htmlFor="password">Password</Label></div>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md py-6 transition-all" disabled={isLoading}>{isLoading ? "Signing in..." : `Sign In as ${role.charAt(0).toUpperCase() + role.slice(1)}`}</Button>
          <div className="text-center mt-4">
            <p className="text-sm text-muted-foreground mt-8 bg-background/50 py-2 rounded-full px-6 mx-auto w-max border border-border/50 shadow-sm text-foreground/80">
              Don't have an account? <a href="/signup" className="text-primary font-semibold hover:text-primary/80 transition-colors">Sign up</a>
            </p>
          </div>
        </form>
      </Card>
    </div>
  );
};
export default TrainingLoginPage;

