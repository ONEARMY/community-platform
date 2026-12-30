import { Link } from 'react-router';
import { shortFormatNumber } from 'src/utils/helpers';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface IProps {
  title: string;
  value: number;
  detail: string;
  to?: string;
}

export function StatCard({ title, value, detail, to }: IProps) {
  const card = (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{detail}</CardDescription>
      </CardHeader>
      <CardContent>
        <span className="text-3xl font-semibold">{shortFormatNumber(value)}</span>
      </CardContent>
    </Card>
  );

  return to ? (
    <Link to={to} className="rounded-xl hover:opacity-80">
      {card}
    </Link>
  ) : (
    card
  );
}
