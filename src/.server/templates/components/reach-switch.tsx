import type { EmailReach } from 'oa-shared';
import { contentReachSettings } from 'oa-shared';
import { Link, Text } from 'react-email';

interface IProps {
  current: EmailReach;
  reachPath: (reach: EmailReach) => string;
  preferencesPath: string;
}

const choices = contentReachSettings.map((setting) => setting.value);

const titleOf: Record<EmailReach, string> = {
  important: contentReachSettings.find((setting) => setting.value === 'important')!
    .preferencesLabel,
  all: contentReachSettings.find((setting) => setting.value === 'all')!.preferencesLabel,
  none: 'No news updates',
};

const detailOf: Record<EmailReach, string> = {
  important: 'Only the highlights',
  all: 'Also the small updates',
  none: 'Keep your other emails',
};

const optionStyle = {
  display: 'block',
  padding: '8px 16px',
  color: '#27272c',
  fontSize: '14px',
  fontWeight: 'normal',
  textDecoration: 'none',
};

const detailStyle = { color: '#696969', fontSize: '12px', fontWeight: 'normal' };

export const ReachSwitch = ({ current, reachPath, preferencesPath }: IProps) => (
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
                {isCurrent ? (
                  <span data-reach={reach} style={{ ...optionStyle, fontWeight: 'bold' }}>
                    {`✓ ${titleOf[reach]}`}
                    <br />
                    <span style={detailStyle}>{detailOf[reach]}</span>
                  </span>
                ) : (
                  <Link href={reachPath(reach)} data-reach={reach} style={optionStyle}>
                    {titleOf[reach]}
                    <br />
                    <span style={detailStyle}>{detailOf[reach]}</span>
                  </Link>
                )}
              </td>
            );
          })}
        </tr>
      </tbody>
    </table>
    <Text style={{ fontSize: '14px', margin: '12px 0 0' }}>
      <Link
        href={preferencesPath}
        style={{ color: '#27272c', fontWeight: 'bold', textDecoration: 'underline' }}
      >
        Unsubscribe or update your email preferences.
      </Link>
    </Text>
  </>
);
