import React from "react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { useTheme } from "./theme-provider";
import { Moon, Sun, Menu } from "lucide-react";
import { motion } from "framer-motion";
import { Switch } from "./ui/switch";

const Navbar: React.FC = () => {
  const { theme, setTheme } = useTheme();

  const navItems = [
      { name: "Home", href: "#home" },
      { name: "AI Impact Summit", href: "#ai-impact-summit" },
      { name: "Initiatives", href: "#initiatives" },
      { name: "Forecasting", href: "#forecasting" },
      { name: "Contact", href: "#contact" }
  ];

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed top-6 left-1/2 z-50 w-[95%] max-w-7xl -translate-x-1/2 rounded-full border border-white/10 bg-[#0f173a]/80 backdrop-blur-xl shadow-2xl shadow-blue-900/10 supports-[backdrop-filter]:bg-[#0f173a]/60"
      style={{ transform: 'translateX(-50%)' }}
    >
      <div className="flex h-16 items-center justify-between px-6 md:px-8">
        
        {/* Logo */}
        <div className="flex items-center gap-3 cursor-pointer group">
            <div className="relative w-9 h-9 flex items-center justify-center transition-transform group-hover:scale-110 duration-300">
                 <div className="absolute inset-0 bg-blue-500 blur-lg opacity-40 rounded-full group-hover:opacity-60 transition-opacity"></div>
                 <img src="/Technocast_logo.png" alt="Logo" className="w-full h-full object-contain relative z-10" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white group-hover:text-blue-200 transition-colors">
                Technocast
            </span>
        </div>

        {/* Nav Links */}
        <nav className="hidden md:flex items-center gap-1 bg-white/5 rounded-full p-1 border border-white/5">
          {navItems.map((item) => (
            <a
              key={item.name}
              href={item.href}
            >
              <Button 
                variant="ghost" 
                className="text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-all rounded-full px-5 py-2 h-9"
              >
                {item.name}
              </Button>
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
             {/* Theme Toggle */}
             <div className="flex items-center gap-2 bg-white/5 rounded-full px-3 py-1.5 border border-white/10 transition-colors hover:bg-white/10">
                <Sun className="h-3.5 w-3.5 text-yellow-400" />
                <Switch 
                    className="data-[state=checked]:bg-blue-600 h-5 w-9 border-transparent"
                    checked={theme === 'dark'}
                    onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                />
                <Moon className="h-3.5 w-3.5 text-blue-400" />
             </div>

            {/* Login Button */}
            <Link to="/login">
                <Button className="rounded-full px-6 bg-blue-600 hover:bg-blue-500 text-white border-0 shadow-lg shadow-blue-600/20 font-semibold transition-all hover:scale-105 hover:shadow-blue-600/40">
                    Login
                </Button>
            </Link>

            {/* Mobile menu icon */}
            <Button variant="ghost" size="icon" className="md:hidden text-white hover:bg-white/10 rounded-full">
                <Menu className="h-6 w-6" />
            </Button>
        </div>
      </div>
    </motion.header>
  );
};

export default Navbar;
