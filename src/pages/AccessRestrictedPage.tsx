import React from 'react';
import { motion } from 'motion/react';
import { Lock, ChevronLeft } from 'lucide-react';
import { Button } from '../components/Button';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { UserRole } from '../types';

interface AccessRestrictedPageProps {
  requiredRole?: string;
}

export const AccessRestrictedPage: React.FC<AccessRestrictedPageProps> = ({ requiredRole }) => {
  const navigate = useNavigate();
  const { user } = useAppContext();

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-20 h-20 bg-error/10 text-error rounded-full flex items-center justify-center mb-6"
      >
        <Lock size={40} />
      </motion.div>

      <h1 className="text-3xl font-bold text-text mb-4">Access Restricted</h1>
      
      <div className="max-w-md space-y-4 mb-8">
        <p className="text-text-muted">
          Your current role (<span className="font-bold text-text">{user?.role || 'Guest'}</span>) 
          does not have permission to view this page.
        </p>
        
        {requiredRole && (
          <div className="inline-block px-4 py-2 bg-text/5 rounded-lg border border-text/10 text-sm">
            Required role: <span className="font-bold">{requiredRole} or above</span>
          </div>
        )}
        
        <p className="text-sm text-text-muted">
          Contact your supervisor or district administrator to request higher level access.
        </p>
      </div>

      <Button 
        variant="outline" 
        onClick={() => navigate(-1)}
        className="gap-2"
      >
        <ChevronLeft size={18} />
        Go Back
      </Button>
    </div>
  );
};
