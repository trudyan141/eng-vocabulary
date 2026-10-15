import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import InstallPWA from '@/components/InstallPWA';
import { Smartphone } from 'lucide-react';

export default function AppInstallation() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone size={20} className="text-accent" />
          App Installation
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted mb-4">
          Install CoachMyEnglish on your home screen for a better experience and quick access.
        </p>
        <InstallPWA />
      </CardContent>
    </Card>
  );
}
