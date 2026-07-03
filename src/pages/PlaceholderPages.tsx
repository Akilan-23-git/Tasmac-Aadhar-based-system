import React from 'react';
import { Card } from '../components/Card';

const PagePlaceholder: React.FC<{ title: string }> = ({ title }) => (
  <div className="space-y-6 animate-in fade-in duration-500">
    <div className="flex flex-col gap-1">
      <h1 className="text-3xl font-bold text-text-primary tracking-tight">{title}</h1>
      <p className="text-text-secondary text-sm">Foundation initialized. Implementing specific page logic in next step.</p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card className="h-48 flex items-center justify-center border-dashed border-2">
        <span className="text-text-muted text-sm font-mono uppercase tracking-tighter">Module Loading...</span>
      </Card>
      <Card className="h-48 flex items-center justify-center border-dashed border-2">
        <span className="text-text-muted text-sm font-mono uppercase tracking-tighter">Syncing Terminal...</span>
      </Card>
      <Card className="h-48 flex items-center justify-center border-dashed border-2">
        <span className="text-text-muted text-sm font-mono uppercase tracking-tighter">Verifying Quota State...</span>
      </Card>
    </div>
  </div>
);

export const SettingsPage = () => <PagePlaceholder title="Settings" />;
