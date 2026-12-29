import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useRevalidator } from 'react-router';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { UserPanel } from './UserPanel';
import { UserPanelContext } from './UserPanelContext';

type Target = { profileId: number; isEditing: boolean };

export function UserPanelProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<Target | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { pathname } = useLocation();
  const revalidator = useRevalidator();

  const openUserPanel = useCallback((profileId: number, options?: { isEditing?: boolean }) => {
    setTarget({ profileId, isEditing: !!options?.isEditing });
    setIsOpen(true);
  }, []);

  useEffect(() => setIsOpen(false), [pathname]);

  const value = useMemo(
    () => ({ openProfileId: isOpen ? (target?.profileId ?? null) : null, openUserPanel }),
    [isOpen, target, openUserPanel],
  );

  return (
    <UserPanelContext.Provider value={value}>
      {children}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent size="lg">
          {target && (
            <UserPanel
              key={target.profileId}
              profileId={target.profileId}
              startInEdit={target.isEditing}
              onChanged={() => revalidator.revalidate()}
              onRemoved={() => {
                setIsOpen(false);
                revalidator.revalidate();
              }}
            />
          )}
        </SheetContent>
      </Sheet>
    </UserPanelContext.Provider>
  );
}
