
import React, { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { LogOut, BookOpen, Clock, Calendar, LayoutDashboard, Menu, Settings, PenTool, CheckCircle, MessageSquare, Award, BarChart3 } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export const AppLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

  const getMenuItems = () => {
    if (user?.role === "TRAINER") {
      return [
        { label: "Dashboard", icon: LayoutDashboard, path: "/trainer/dashboard" },
        { label: "Training Management", icon: BookOpen, path: "/trainer/training" },
        { label: "Quiz Builder", icon: PenTool, path: "/trainer/quiz-builder" },
        { label: "Schedule", icon: Calendar, path: "/trainer/schedule" },
      ];
    } else if (user?.role === "TRAINEE") {
      return [
        { label: "Dashboard", icon: LayoutDashboard, path: "/trainee/dashboard" },
        { label: "Report Card", icon: LayoutDashboard, path: "/trainee/report-card" },
        { label: "Available Sessions", icon: BookOpen, path: "/trainee/sessions/available" },
        { label: "Upcoming Sessions", icon: Clock, path: "/trainee/sessions/upcoming" },
        { label: "Completed Sessions", icon: CheckCircle, path: "/trainee/sessions/completed" },
        { label: "Attendance", icon: Calendar, path: "/trainee/attendance" },
        { label: "Feedback", icon: MessageSquare, path: "/trainee/feedback" },
      ];
    } else if (user?.role === "ADMIN") {
      return [
         { label: "Overview", icon: LayoutDashboard, path: "/admin/dashboard" },
         { label: "User Management", icon: BookOpen, path: "/admin/training" },
         { label: "Analytics", icon: BarChart3, path: "/admin/analytics" },
         { label: "Feedback", icon: MessageSquare, path: "/admin/feedback" },
      ]
    } else if (user?.role === "CLIENT") {
      return [
         { label: "Dashboard", icon: LayoutDashboard, path: "/client/dashboard" },
         { label: "Analytics", icon: BarChart3, path: "/client/analytics" },
      ]
    }
    return [];
  };

  const menuItems = getMenuItems();

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-900 text-white">
      <div className="p-6">
        <h2 className="text-2xl font-bold font-display text-white mb-2 flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-sm">LMS</div>
          LMS Portal
        </h2>
        <p className="text-slate-400 text-sm">{user?.name} - {user?.role}</p>
      </div>
      
      <div className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
        {menuItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                active ? "bg-blue-600 text-white font-medium shadow-md" : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <item.icon className={`w-5 h-5 ${active ? "text-white" : "text-slate-400"}`} />
              {item.label}
            </button>
          )
        })}
      </div>

      <div className="p-4 mt-auto">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all font-medium"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      {/* Desktop Sidebar */}
      <div className="hidden md:block w-72 h-full shadow-2xl z-10 shrink-0">
        <SidebarContent />
      </div>

      {/* Mobile Sidebar */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <Sheet>
          <SheetTrigger asChild>
            <button className="p-2 bg-white rounded-lg shadow-md border border-slate-200">
              <Menu className="w-6 h-6 text-slate-700" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 border-none w-72 bg-slate-900">
            <SidebarContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-auto">
        <main className="p-6 md:p-8 max-w-7xl mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

