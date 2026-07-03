import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { motion } from 'motion/react';

interface RiskGaugeProps {
  score: number;
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({ score }) => {
  const data = [
    { value: 30 },
    { value: 30 },
    { value: 40 },
  ];

  const COLORS = ['#1a6b2e', '#b45309', '#991b1b']; // Using the hex values from variables
  
  let riskLabel = "LOW RISK";
  let riskColor = "text-success";
  if (score > 60) {
    riskLabel = "HIGH RISK";
    riskColor = "text-error";
  } else if (score > 30) {
    riskLabel = "MODERATE RISK";
    riskColor = "text-warning";
  }

  // Calculate rotation for needle
  // Score 0-100 maps to -90 to 90 degrees (or similar depending on SVG orientation)
  // For a semi-circle: 0 is left, 100 is right.
  const needleRotation = (score / 100) * 180 - 90;

  return (
    <div className="flex flex-col items-center">
      <div className="w-48 h-28 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="100%"
              startAngle={180}
              endAngle={0}
              innerRadius={60}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
              isAnimationActive={false}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        
        {/* Needle */}
        <motion.div 
          className="absolute bottom-0 left-1/2 w-1 h-20 bg-text-primary origin-bottom -translate-x-1/2"
          initial={{ rotate: -90 }}
          animate={{ rotate: needleRotation }}
          transition={{ type: "spring", stiffness: 60, damping: 20 }}
          style={{ bottom: '2px' }}
        />
        <div className="absolute bottom-0 left-1/2 w-4 h-4 rounded-full bg-text-primary -translate-x-1/2 translate-y-1/2 border-2 border-bg-surface" />
      </div>
      
      <div className="mt-4 text-center">
        <div className="text-3xl font-bold font-mono">{score}</div>
        <div className={`text-xs font-bold uppercase tracking-widest ${riskColor}`}>{riskLabel}</div>
      </div>
    </div>
  );
};
