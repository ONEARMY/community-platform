import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface IProps {
  title: string;
  value: number;
  detail: string;
}

export function StatCard({ title, value, detail }: IProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{detail}</CardDescription>
      </CardHeader>
      <CardContent>
        <span className="text-3xl font-semibold">{value.toLocaleString('en-GB')}</span>
      </CardContent>
    </Card>
  );
}
