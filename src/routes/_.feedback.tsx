import { useEffect, useState } from 'react';
import Main from 'src/pages/common/Layout/Main';
import { FeedbackPage } from 'src/pages/Feedback/FeedbackPage';
import { useFeedback } from 'src/pages/Feedback/useFeedback';
import { getReportedPage } from 'src/services/problemReports';
import { pageMeta } from 'src/utils/seo.utils';

export const meta = pageMeta(() => ({ title: 'Report a problem' }));

export default function Index() {
  const [page, setPage] = useState('');
  const feedback = useFeedback();

  useEffect(() => {
    setPage(getReportedPage(window.location));
  }, []);

  return (
    <Main style={{ flex: 1 }}>
      <FeedbackPage page={page} {...feedback} />
    </Main>
  );
}
