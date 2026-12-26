import { Alert, AlertDescription } from '@/components/ui/alert';
import { adminLabels } from './labels';

export function AdminLoadError() {
  return (
    <Alert variant="destructive">
      <AlertDescription>{adminLabels.loadError}</AlertDescription>
    </Alert>
  );
}
