import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LoginParticles } from "../components/three/LoginParticles";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { Label } from "../components/ui/label";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { useToast } from "../components/ui/use-toast";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Mock validation
    if (!username || !password) {
        toast({
            variant: "destructive",
            title: "Validation Error",
            description: "Please enter both username and password.",
        });
        setLoading(false);
        return;
    }

    // Simulate API call
    setTimeout(() => {
        setLoading(false);
        toast({
            title: "Success",
            description: "Logged in successfully!",
        });
        navigate("/dashboard");
    }, 1500);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center px-4 overflow-hidden">
      <LoginParticles />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md z-10"
      >
        <Card className="border-border/50 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md shadow-2xl">
            <CardHeader className="space-y-1 text-center flex flex-col items-center">
                <div className="w-16 h-16 mb-2 rounded-lg bg-white/50 flex items-center justify-center p-2">
                    <img src="/Technocast_logo.png" alt="Technocast" className="w-full h-full object-contain" />
                </div>
                <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
                <CardDescription>Enter your credentials to access the dashboard</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input 
                            id="username" 
                            placeholder="admin" 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input 
                            id="password" 
                            type="password" 
                            placeholder="••••••••" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white" disabled={loading}>
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Sign In"}
                    </Button>
                </form>
            </CardContent>
            <CardFooter className="flex flex-col space-y-2 text-center text-sm text-muted-foreground">
                <div>
                    Don't have an account?{" "}
                    <a href="#" className="text-primary hover:underline font-medium">
                        Sign up
                    </a>
                </div>
            </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
};

export default Login;
