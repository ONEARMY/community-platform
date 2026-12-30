import { shortFormatNumber } from 'src/utils/helpers';

interface IProps {
  count: number;
  one: string;
  many?: string;
}

export function CountFact({ count, one, many = one }: IProps) {
  return (
    <>
      <strong className="font-semibold">{shortFormatNumber(count)}</strong>{' '}
      {count === 1 ? one : many}
    </>
  );
}
