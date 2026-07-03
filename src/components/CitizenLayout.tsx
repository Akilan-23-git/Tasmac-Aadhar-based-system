import React from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { UserRole } from '../types';
import { CitizenHeader } from './CitizenHeader';
import { CitizenBottomNav } from './CitizenBottomNav';
import { cn } from '../lib/utils';
import { CriticalBanner } from './CriticalBanner';

export const CitizenLayout: React.FC = () => {
  const { user } = useAppContext();
  const location = useLocation();
  const isLoginPage = location.pathname === '/citizen/login';
  const isVerifyPage = location.pathname.startsWith('/citizen/verify');

  // Guard: Redirect to login if not authenticated as citizen
  if (!user && !isLoginPage && !isVerifyPage) {
    return <Navigate to="/citizen/login" replace />;
  }

  // Guard: If staff is logged in, they shouldn't be in citizen app (optional, but good for separation)
  if (user && user.role !== UserRole.CITIZEN && !isVerifyPage) {
    // Note: In real app, we might want to handle this better, but here we'll allow it if they just wanted to check UI
  }

  return (
    <div className="min-h-screen bg-[#0055A4] lg:bg-gradient-to-br lg:from-[#0055A4] lg:to-[#002B52] flex items-center justify-center font-sans tracking-tight">
      {/* Desktop Mockup Wrapper */}
      <div className={cn(
        "relative w-full h-screen lg:h-[844px] lg:w-[390px] bg-bg-base overflow-hidden",
        "lg:rounded-[40px] lg:border-[8px] lg:border-[#1a1a1a] lg:shadow-[0_40px_80px_rgba(0,0,0,0.5)]",
        "flex flex-col"
      )}>
        {/* Fake Mobile Status Bar (Desktop Only for realism) */}
        <div className="hidden lg:flex justify-between items-center px-8 py-3 text-[12px] font-black tracking-tight text-text-primary z-[60] bg-transparent">
          <span>9:41</span>
          <div className="flex items-center gap-1.5 font-sans">
            <span className="tracking-[-2px]">• • • • •</span>
            <span className="font-bold">LTE</span>
            <div className="w-5 h-2.5 border border-current rounded-[2px] relative">
              <div className="absolute left-0 top-0 bottom-0 bg-current rounded-sm w-[80%]" />
            </div>
          </div>
        </div>

        {/* Global Page Header */}
        {!isLoginPage && !isVerifyPage && <CitizenHeader />}

        {/* Main Content Area */}
        <main className={cn(
          "flex-1 overflow-y-auto overflow-x-hidden no-scrollbar",
          !isLoginPage && !isVerifyPage ? "pt-12 pb-[72px]" : ""
        )}>
          {!isLoginPage && !isVerifyPage && <CriticalBanner />}
          <Outlet />
        </main>

        {/* Bottom Tab Bar */}
        {!isLoginPage && !isVerifyPage && <CitizenBottomNav />}
      </div>

      {/* Desktop Helper Text */}
      <div className="hidden lg:block absolute bottom-8 left-1/2 -translate-x-1/2 text-white/40 text-[13px] font-bold uppercase tracking-[4px]">
        Citizen Mobile App — Demo Preview
      </div>
    </div>
  );
};
