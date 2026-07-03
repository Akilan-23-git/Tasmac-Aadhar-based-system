import React from 'react';

interface AadhaarDisplayProps {
  aadhaar: string;
}

export const AadhaarDisplay: React.FC<AadhaarDisplayProps> = ({ aadhaar }) => {
  if (aadhaar.length !== 13 && aadhaar.length !== 12) return <span>{aadhaar}</span>;

  // 9876 XXXX XX98 pattern (mask middle 6)
  const first4 = aadhaar.substring(0, 4);
  const last2 = aadhaar.slice(-2);
  
  return (
    <span className="font-mono tracking-wider text-text-primary" aria-label={`Aadhaar ending in ${last2}`}>
      {first4} <span className="opacity-50 text-text-muted" aria-hidden="true">XXXX XX</span>{last2}
    </span>
  );
};
