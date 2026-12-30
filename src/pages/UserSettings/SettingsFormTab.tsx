import { Card } from '@/components/ui/card';
import { TabsContent } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

import type { ISettingsTab } from './types';

interface IProps {
  tab: ISettingsTab;
  value: string;
}

const CARD = 'mb-4 rounded-card border-2 border-outline p-2 sm:p-4';

export const SettingsFormTab = (props: IProps) => {
  const { tab, value } = props;

  return (
    <TabsContent value={value} className="flex flex-col">
      {tab.header && <div className={cn(CARD, 'bg-softblue p-3 sm:p-5')}>{tab.header}</div>}
      {tab.preBody && <tab.preBody />}
      {tab.bare ? (
        <tab.body />
      ) : (
        <Card variant="panel" className="-mx-2 sm:mx-0">
          <tab.body />
        </Card>
      )}
    </TabsContent>
  );
};
