import React from 'react';
import { Settings, Shield, Key } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export const SettingsPage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center">
            <Settings className="w-5 h-5 text-zinc-300" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Account & Platform Settings</h1>
            <p className="text-xs text-[#71717a]">Manage user security credentials and gateway routing settings</p>
          </div>
        </div>
        <Badge variant="master_admin">master_admin</Badge>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-400" />
              <CardTitle>User Profile & Security</CardTitle>
            </div>
            <CardDescription>JWT Auth & Refresh Token rotation managed by auth-user-service.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Full Name" defaultValue="Alex Developer" />
              <Input label="Email Address" defaultValue="alex@aurora.stream" disabled />
            </div>
            <div className="flex justify-end pt-2">
              <Button variant="brand" size="sm">Save Profile</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-purple-400" />
              <CardTitle>API Gateway Status</CardTitle>
            </div>
            <CardDescription>Targeting port 8080 with Redis rate limiting and trusted identity propagation.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="active">Gateway Connected</Badge>
              <span className="text-xs text-[#71717a]">http://localhost:8080</span>
            </div>
            <Button variant="ghost" size="sm">Test Gateway Ping</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
