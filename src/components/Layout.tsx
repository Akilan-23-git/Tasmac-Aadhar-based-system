import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { DisclaimerBanner } from './DisclaimerBanner';
import { ToastContainer } from './ToastContainer';
import { CriticalBanner } from './CriticalBanner';

export const Layout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-bg-base text-text-primary overflow-x-hidden">
      <Header />
      <CriticalBanner />
      <div className="flex-1 flex pt-[48px] md:pt-16">
        <Sidebar />
        <main className="flex-1 w-full md:ml-16 lg:ml-60 transition-all duration-300 pb-24 md:pb-6">
          <DisclaimerBanner />
          <div className="p-4 md:p-6 lg:p-8 max-w-[1200px] xl:max-w-[1400px] mx-auto w-full">
            <Outlet />
          </div>
        </main>
      </div>
      <MobileNav />
      <ToastContainer />
    </div>
  );
};
