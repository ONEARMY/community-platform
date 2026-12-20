import type { EmailReach } from 'oa-shared';
import { contentReachSettings } from 'oa-shared';
import { Link, Text } from 'react-email';

interface IProps {
  current: EmailReach;
  reachPath: (reach: EmailReach) => string;
  unsubscribePath: string;
}

const choices: EmailReach[] = ['important', 'all'];

const detailOf: Record<EmailReach, string> = {
  important: 'Only the highlights',
  all: 'Also the small updates',
};

const labelOf = (reach: EmailReach) =>
  contentReachSettings.find((setting) => setting.value === reach)!.preferencesLabel;

export const ReachSwitch = ({ current, reachPath, unsubscribePath }: IProps) => (
  <>
    <Text style={{ fontSize: '14px', fontWeight: 'bold', margin: '0 0 8px' }}>
      How many updates do you want?
    </Text>
    <table
      role="presentation"
      cellPadding={0}
      cellSpacing={0}
      style={{ margin: '0 auto', borderCollapse: 'separate', borderSpacing: '8px 0' }}
    >
      <tbody>
        <tr>
          {choices.map((reach) => {
            const isCurrent = reach === current;
            return (
              <td
                key={reach}
                style={{
                  border: isCurrent ? '2px solid #27272c' : '2px solid #c4c4c4',
                  borderRadius: '8px',
                  backgroundColor: isCurrent ? '#e2edf7' : '#ffffff',
                }}
              >
                <Link
                  href={reachPath(reach)}
                  data-reach={reach}
                  style={{
                    display: 'block',
                    padding: '8px 16px',
                    color: '#27272c',
                    fontSize: '14px',
                    fontWeight: isCurrent ? 'bold' : 'normal',
                    textDecoration: 'none',
                  }}
                >
                  {isCurrent ? `✓ ${labelOf(reach)}` : labelOf(reach)}
                  <br />
                  <span style={{ color: '#696969', fontSize: '12px', fontWeight: 'normal' }}>
                    {detailOf[reach]}
                  </span>
                </Link>
              </td>
            );
          })}
        </tr>
      </tbody>
    </table>
    <Text style={{ fontSize: '14px', margin: '12px 0 0' }}>
      <Link href={unsubscribePath} style={{ color: '#27272c', textDecoration: 'underline' }}>
        Unsubscribe
      </Link>
    </Text>
  </>
);
