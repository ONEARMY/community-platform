import type { News } from 'oa-shared';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { logger } from 'src/logger';
import { newsContentService } from 'src/pages/News/newsContent.service';
import { Flex, Heading } from 'theme-ui';
import { Pagination } from '@/components/ui/pagination';
import { Spinner } from '@/components/ui/spinner';
import { usePageHref } from '@/hooks/use-page-href';
import useDrafts from '../common/Drafts/useDraftsSupabase';
import { ITEMS_PER_PAGE } from './constants';
import { NewMemberChecklist } from './NewMemberChecklist';
import { NewsListHeader } from './NewsListHeader';
import { NewsListItem } from './NewsListItem';
import type { NewsSortOption } from './NewsSortOptions';

export const NewsListing = () => {
  const [isFetching, setIsFetching] = useState<boolean>(true);
  const [news, setNews] = useState<News[]>([]);
  const { draftCount, isFetchingDrafts, drafts, showDrafts, handleShowDrafts } = useDrafts<News>({
    getDraftCount: newsContentService.getDraftCount,
    getDrafts: newsContentService.getDrafts,
  });
  const [total, setTotal] = useState<number>(0);
  const [newsFilter, setNewsFilter] = useState<string>('');

  const [searchParams, setSearchParams] = useSearchParams();
  const getPageHref = usePageHref();
  const q = searchParams.get('q') || '';
  const sort = searchParams.get('sort') as NewsSortOption;
  const pageNumber = Math.max(1, parseInt(searchParams.get('page') || '1') || 1);

  useEffect(() => {
    if (!sort) {
      const params = new URLSearchParams(searchParams.toString());

      if (q) {
        params.set('sort', 'MostRelevant');
      } else {
        params.set('sort', 'Newest');
      }
      setSearchParams(params, { replace: true });
    } else {
      // search only when sort is set (avoids duplicate requests)
      const skip = (pageNumber - 1) * ITEMS_PER_PAGE;
      fetchNews(skip);
    }
  }, [q, sort, pageNumber]);

  const fetchNews = async (skip: number = 0) => {
    setIsFetching(true);

    try {
      const result = await newsContentService.search(q, sort, skip);
      if (result) {
        setNews(result.items);
        setTotal(result.total);
      }
    } catch (error) {
      logger.error('error fetching news', error);
    }

    setIsFetching(false);
  };

  const showLoadMore = !isFetching && news && news.length > 0;

  const newsList = showDrafts ? drafts : news;

  const filteredNewsList: News[] =
    newsFilter === 'Members'
      ? newsList.filter((item: News) => item.profileBadges!.length > 0)
      : newsFilter === 'Public'
        ? newsList.filter((item: News) => item.profileBadges!.length === 0)
        : [];

  return (
    <Flex sx={{ flexDirection: 'column', alignItems: 'center', padding: [2, 0, 0] }}>
      <NewsListHeader
        draftCount={draftCount}
        handleShowDrafts={handleShowDrafts}
        showDrafts={showDrafts}
        filter={setNewsFilter}
      />

      <div className="flex w-full flex-col items-center xl:flex-row xl:items-start">
        <div className="hidden xl:block xl:flex-1" />

        {newsList && newsList.length > 0 && (
          <Flex
            as="ul"
            sx={{
              listStyle: 'none',
              padding: 0,
              margin: 0,
              flexDirection: 'column',
              gap: [2, 4],
            }}
            variant="responsive"
          >
            {filteredNewsList.length > 0
              ? filteredNewsList.map((news, index) => (
                  <NewsListItem key={index} news={news} query={q} />
                ))
              : newsList.map((news, index) => <NewsListItem key={index} news={news} query={q} />)}
          </Flex>
        )}
        <Flex
          sx={{
            flexDirection: 'column',
            gap: [2, 4],
            width: '100%',
            maxWidth: '650px',
          }}
        >
          {news?.length === 0 && !isFetching && (
            <Heading as="h1" sx={{ marginTop: 4 }}>
              No news yet. Check back soon.
            </Heading>
          )}

          {newsList && newsList.length > 0 && (
            <Flex
              as="ul"
              sx={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
                flexDirection: 'column',
                gap: [2, 4],
              }}
              variant="responsive"
            >
              {newsList.map((news, index) => (
                <NewsListItem key={index} news={news} query={q} />
              ))}
            </Flex>
          )}

          {showLoadMore && (
            <Pagination
              totalPages={Math.ceil(total / ITEMS_PER_PAGE)}
              getPageHref={getPageHref}
              page={pageNumber}
            />
          )}
        </Flex>

        <div className="order-first w-full max-w-130 xl:order-none xl:max-w-none xl:flex-1">
          <NewMemberChecklist className="mb-2 sm:mb-3 xl:mx-4 xl:mb-0 xl:min-w-60 xl:max-w-66" />
        </div>
      </div>
      {(isFetching || isFetchingDrafts) && <Spinner />}
    </Flex>
  );
};
