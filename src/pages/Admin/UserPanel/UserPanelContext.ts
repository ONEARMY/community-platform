import { createContext, useContext } from 'react';

interface IUserPanelContext {
  openProfileId: number | null;
  openUserPanel: (profileId: number, options?: { isEditing?: boolean }) => void;
}

export const UserPanelContext = createContext<IUserPanelContext>({
  openProfileId: null,
  openUserPanel: () => {},
});

export const useUserPanel = () => useContext(UserPanelContext);
