import { formatCount } from './Audience/formatCount';

interface IProps {
  count: number;
  one: string;
  many?: string;
}

export function CountFact({ count, one, many = one }: IProps) {
  return (
    <>
      <strong className="font-semibold">{formatCount(count)}</strong> {count === 1 ? one : many}
    </>
  );
}
