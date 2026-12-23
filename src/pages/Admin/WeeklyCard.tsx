import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { weekLabel, weekRange } from 'src/pages/Admin/Notifications/notificationStats';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ChartConfig } from '@/components/ui/chart';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';

interface IProps {
  title: string;
  weekly: { week_start: string }[];
  config: ChartConfig;
}

export function WeeklyCard({ title, weekly, config }: IProps) {
  const series = Object.keys(config);
  const data = weekly.map((week) => ({
    ...week,
    label: weekLabel(week.week_start, false),
    range: weekRange(week.week_start),
  }));

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          Weeks run Monday to Sunday (UTC). The latest week is still in progress.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-64 w-full">
          <BarChart data={data} accessibilityLayer barGap={2}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              interval="preserveEnd"
              minTickGap={12}
            />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  labelFormatter={(_label, payload) => payload?.[0]?.payload.range}
                />
              }
            />
            {series.length > 1 && <ChartLegend content={<ChartLegendContent />} />}
            {series.map((key) => (
              <Bar
                key={key}
                isAnimationActive={false}
                dataKey={key}
                fill={`var(--color-${key})`}
                radius={[4, 4, 0, 0]}
              />
            ))}
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
