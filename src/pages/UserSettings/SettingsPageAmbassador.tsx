import { useEffect, useState } from 'react';
import { logger } from 'src/logger';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/spinner';
import { SettingsCardHeading } from './content/elements';
import { ambassadorService } from './services/ambassador.service';

export const SettingsPageAmbassador = () => {
  const [code, setCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const code = await ambassadorService.getCode();
        setCode(code);
      } catch (error) {
        logger.error(error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <SettingsCardHeading>Ambassador</SettingsCardHeading>
        <p className="text-muted-foreground">Share your link to invite new supporters.</p>
      </div>

      {loading && <Spinner />}

      {!loading && code && (
        <p data-cy="AmbassadorLink" className="break-all">
          {`${window.location.origin}/support?ref=${code}`}
        </p>
      )}

      {!loading && !code && (
        <Alert variant="destructive" className="text-left">
          <AlertDescription>
            We couldn't load your link. Refresh the page to try again.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};
