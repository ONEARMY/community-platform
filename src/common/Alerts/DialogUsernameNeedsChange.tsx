import { observer } from 'mobx-react';
import { type FormEvent, useState } from 'react';
import { useToast } from 'src/common/Toast/useToast';
import { profileService } from 'src/services/profileService';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { noSpecialCharacters, required } from 'src/utils/validators';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export const DialogUsernameNeedsChange = observer(() => {
  const profileStore = useProfileStore();
  const toast = useToast();
  const [dismissed, setDismissed] = useState(false);
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  if (!profileStore.profile?.usernameNeedsChange) {
    return null;
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();

    const value = username.trim();
    const validationError = required(value) || noSpecialCharacters(value);

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);

    try {
      const profile = await profileService.updateUsername(value);
      profileStore.update(profile);
      toast.success('Username saved.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!dismissed} onOpenChange={(open) => setDismissed(!open)}>
      <DialogContent data-cy="username-needs-change-dialog">
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <DialogHeader>
            <DialogTitle>Choose a new username</DialogTitle>
            <DialogDescription>
              Someone on another One Army site already has your username. We gave you{' '}
              <strong>{profileStore.profile.username}</strong> for now.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-username">Username</Label>
            <Input
              id="new-username"
              data-cy="new-username"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                setError(undefined);
              }}
              aria-invalid={!!error}
              aria-describedby={error ? 'new-username-error' : undefined}
              autoComplete="username"
            />
            {error && (
              <p id="new-username-error" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="submit" size="lg" disabled={saving} data-cy="save-new-username">
              {saving ? 'Saving…' : 'Save username'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
});
