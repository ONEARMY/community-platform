import { Link } from 'react-router';
import { type Ambassador, AmbassadorPass } from './AmbassadorPass';
import { results } from './labels';

interface IProps {
  ambassador: Ambassador | null;
  visits: number;
}

export const AmbassadorResults = ({ ambassador, visits }: IProps) => {
  const hasResults = visits > 0 || (ambassador?.members ?? 0) > 0;

  return (
    <section
      id="results"
      aria-labelledby="grow-results-heading"
      tabIndex={-1}
      className="bg-primary-soft outline-none"
    >
      <div className="mx-auto flex max-w-232 flex-col gap-8 px-3 py-8 lg:grid lg:grid-cols-3 lg:items-center lg:gap-10 lg:px-8 lg:py-14">
        <div className="min-w-0 lg:col-span-2">
          <AmbassadorPass ambassador={ambassador} visits={visits} />
        </div>
        <div className="flex flex-col gap-3 text-base leading-relaxed">
          <h2 id="grow-results-heading" className="font-heading text-3xl leading-tight lg:text-4xl">
            {hasResults ? results.heading : results.emptyHeading}
          </h2>
          <p>Members keep the platform free for everyone. You help us find more of them.</p>
          <p>You earn a point for every month that someone you invited supports us.</p>
        </div>
      </div>
      {ambassador && (
        <div className="border-t border-outline/15">
          <p className="mx-auto max-w-232 px-3 py-4 text-sm lg:px-8">
            Looking for your membership? It's in{' '}
            <Link to="/settings/account" className="underline underline-offset-4">
              Settings › Account
            </Link>
            .
          </p>
        </div>
      )}
    </section>
  );
};
