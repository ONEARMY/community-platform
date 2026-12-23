import { Link } from 'react-router';

interface IProps {
  member: { username: string | null; display_name: string | null };
}

export function MemberName({ member }: IProps) {
  const name = member.display_name || member.username || '-';

  if (!member.username) {
    return <>{name}</>;
  }

  return (
    <Link to={`/u/${member.username}`} className="hover:underline">
      {name}
    </Link>
  );
}
