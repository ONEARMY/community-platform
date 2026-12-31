import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatImpactValue, type ImpactSeries } from './series';

interface Props {
  id: string;
  series: ImpactSeries[];
}

export const ImpactYearsTable = ({ id, series }: Props) => {
  const years = [...new Set(series.flatMap(({ points }) => points.map(({ year }) => year)))].sort(
    (a, b) => b - a,
  );

  return (
    <Table id={id}>
      <TableHeader>
        <TableRow>
          <TableHead>Year</TableHead>
          {series.map(({ metric }) => (
            <TableHead key={metric.id} className="text-right">
              {metric.label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {years.map((year) => (
          <TableRow key={year}>
            <TableCell>{year}</TableCell>
            {series.map(({ metric, points }) => {
              const point = points.find((point) => point.year === year);
              return (
                <TableCell key={metric.id} className="text-right">
                  {point ? formatImpactValue(point.value, metric.unit) : '-'}
                </TableCell>
              );
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
