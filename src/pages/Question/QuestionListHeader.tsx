import { SearchField, Select } from 'oa-components';
import type { Category } from 'oa-shared';
import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { FieldContainer } from 'src/common/Form/FieldContainer';
import { useClickOutside } from 'src/common/hooks/useClickOutside';
import { UserAction } from 'src/common/UserAction';
import { CategoryHorizontalList } from 'src/pages/common/Category/CategoryHorizontalList';
import type { FilterSection } from 'src/pages/common/Layout/MobileSortModal';
import { MobileSortModal } from 'src/pages/common/Layout/MobileSortModal';
import { contentLabels } from 'src/pages/common/labels';
import { categoryService } from 'src/services/categoryService';
import { Flex } from 'theme-ui';
import { useDebouncedCallback } from 'use-debounce';
import { Button } from '@/components/ui/button';
import SearchIcon from '@/components/ui/icons/search.svg?react';
import SlidersIcon from '@/components/ui/icons/sliders.svg?react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useReturnPath } from '@/hooks/use-return-path';
import DraftButton from '../common/Drafts/DraftButton';
import { ListHeader } from '../common/Layout/ListHeader';
import { headings, listing } from './labels';
import type { QuestionSortOption } from './QuestionSortOptions';
import { QuestionSortOptions } from './QuestionSortOptions';
import { QuestionSearchParams } from './question.service';

const CREATE = 'Ask a question';

const SEARCH = 'Search for questions';

interface IProps {
  itemCount?: number;
  draftCount?: number;
  handleShowDrafts: () => void;
  showDrafts: boolean;
}

const DEFAULT_SORT: QuestionSortOption = 'Newest';

export const QuestionListHeader = (props: IProps) => {
  const signUpPath = useReturnPath('/sign-up');
  const { itemCount, draftCount, handleShowDrafts, showDrafts } = props;

  const [categories, setCategories] = useState<Category[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get(QuestionSearchParams.q);
  const [searchString, setSearchString] = useState<string>(() => q ?? '');

  const categoryParam = Number(searchParams.get(QuestionSearchParams.category));
  const category: Category | null = categoryParam
    ? (categories?.find((x) => x.id === +categoryParam) ?? null)
    : null;
  const sort = searchParams.get(QuestionSearchParams.sort) as QuestionSortOption;

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSortModalOpen, setIsSortModalOpen] = useState(false);
  const [pendingSort, setPendingSort] = useState<QuestionSortOption>(sort || DEFAULT_SORT);

  const handleOpenSortModal = () => {
    setPendingSort(sort || DEFAULT_SORT);
    setIsSortModalOpen(true);
  };

  const handleCloseSortModal = () => {
    setIsSortModalOpen(false);
  };

  const handleToggleSearchOpen = () => {
    setIsSearchOpen((x) => !x);
  };

  useEffect(() => {
    const initCategories = async () => {
      const categories = (await categoryService.getCategories('questions')) || [];
      setCategories(categories);
    };

    initCategories();

    if (!searchParams.get(QuestionSearchParams.sort)) {
      const params = new URLSearchParams(searchParams.toString());
      params.set(QuestionSearchParams.sort, 'Newest');
      setSearchParams(params, { replace: true });
    }
  }, []);

  const updateFilter = useCallback(
    (key: QuestionSearchParams, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('page');
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      setSearchParams(params);
    },
    [searchParams],
  );

  const onSearchInputChange = useDebouncedCallback((value: string) => {
    searchValue(value);
  }, 500);

  const searchValue = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    params.set('q', value);

    if (value.length > 0 && sort !== 'MostRelevant') {
      params.set('sort', 'MostRelevant');
    }

    if (value.length === 0 || !value) {
      params.set('sort', 'Newest');
    }

    setSearchParams(params);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    searchValue(searchString);
    setIsSearchOpen(false);
  };

  const sortOptions = QuestionSortOptions.toArray(!!q);

  const effectiveDefaultSort = q ? 'MostRelevant' : DEFAULT_SORT;
  const activeFilterCount =
    (sort && sort !== effectiveDefaultSort ? 1 : 0) + (categoryParam > 0 ? 1 : 0);

  const handleApplySort = () => {
    updateFilter(QuestionSearchParams.sort, pendingSort);
    handleCloseSortModal();
  };

  const handleResetSort = () => {
    updateFilter(QuestionSearchParams.sort, DEFAULT_SORT);
    setPendingSort(DEFAULT_SORT);
  };

  const sortSections: FilterSection[] = [
    {
      title: contentLabels.sort,
      options: sortOptions,
      selectedValue: pendingSort,
      onSelect: (value) => setPendingSort(value as QuestionSortOption),
    },
  ];

  const formRef = useClickOutside(() => {
    setIsSearchOpen(false);
  });

  const actionComponents = (
    <UserAction
      incompleteProfile={
        <Tooltip>
          <TooltipTrigger render={<Link to="/settings" />}>
            <Button
              type="button"
              data-cy="complete-profile-question"
              aria-disabled="true"
              size="lg"
            >
              {CREATE}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{listing.incompleteProfile}</TooltipContent>
        </Tooltip>
      }
      loggedIn={
        <>
          <DraftButton
            showDrafts={showDrafts}
            draftCount={draftCount}
            handleShowDrafts={handleShowDrafts}
          />
          <Link to="/questions/create">
            <Button type="button" data-cy="create-question" size="lg">
              {CREATE}
            </Button>
          </Link>
        </>
      }
      loggedOut={
        <Link to={signUpPath}>
          <Button type="button" data-cy="sign-up" size="lg">
            {CREATE}
          </Button>
        </Link>
      }
    />
  );

  const categoryComponent = (
    <CategoryHorizontalList
      allCategories={categories}
      activeCategory={category}
      setActiveCategory={(updatedCategory) =>
        updateFilter(
          QuestionSearchParams.category,
          updatedCategory ? (updatedCategory as Category).id.toString() : '',
        )
      }
    />
  );

  const filteringComponents = (
    <Flex
      sx={{
        gap: 2,
        flexDirection: ['column', 'column', 'row'],
        flexWrap: 'wrap',
        display: ['none', 'none', 'flex'],
      }}
    >
      <Flex sx={{ width: ['100%', '100%', '230px'] }}>
        <FieldContainer>
          <Select
            options={QuestionSortOptions.toArray(!!q)}
            placeholder="Sort by"
            value={sort ? { label: QuestionSortOptions.get(sort), value: sort } : undefined}
            onChange={(sortBy) => updateFilter(QuestionSearchParams.sort, sortBy.value)}
          />
        </FieldContainer>
      </Flex>
      <Flex sx={{ width: ['100%', '100%', '300px'] }}>
        <SearchField
          dataCy="questions-search-box"
          placeHolder={SEARCH}
          value={searchString}
          onChange={(value) => {
            setSearchString(value);
            onSearchInputChange(value);
          }}
          onClear={() => {
            setSearchString('');
            searchValue('');
          }}
          onClickSearch={() => searchValue(searchString)}
        />
      </Flex>
    </Flex>
  );

  const mobileFilteringComponents = (
    <div className="flex items-center gap-1 desktop-nav:hidden">
      <div className="relative">
        <Button
          type="button"
          variant="filter"
          size="icon"
          aria-label={contentLabels.filter}
          aria-expanded={isSortModalOpen}
          data-cy="mobile-sort"
          onClick={handleOpenSortModal}
        >
          <SlidersIcon aria-hidden="true" />
        </Button>
        {activeFilterCount > 0 && (
          <span className="pointer-events-none absolute -top-1 -right-1 flex size-3.5 items-center justify-center rounded-full bg-destructive text-xs font-bold text-background">
            {activeFilterCount}
          </span>
        )}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={contentLabels.search}
        data-cy="mobile-search"
        onClick={handleToggleSearchOpen}
      >
        <SearchIcon aria-hidden="true" />
      </Button>
    </div>
  );

  const mobileSearchBar = (
    <Flex sx={{ display: ['flex', 'flex', 'none'], width: '100%' }}>
      <div ref={formRef} style={{ width: '100%' }}>
        <form onSubmit={handleSubmit} style={{ width: '100%' }}>
          <SearchField
            isExpanded
            autoFocus
            dataCy="questions-search-box"
            placeHolder={SEARCH}
            value={searchString}
            onChange={(value) => {
              setSearchString(value);
              onSearchInputChange(value);
            }}
            onClear={() => {
              setSearchString('');
              searchValue('');
            }}
            onClickSearch={() => searchValue(searchString)}
            onBack={() => {
              setIsSearchOpen(false);
            }}
          />
        </form>
      </div>
    </Flex>
  );

  return (
    <>
      <ListHeader
        itemCount={(showDrafts ? draftCount : itemCount) || 0}
        actionComponents={isSearchOpen ? null : actionComponents}
        showDrafts={false}
        headingTitle={headings.list || ''}
        categoryComponent={categoryComponent}
        filteringComponents={filteringComponents}
        mobileFilteringComponents={isSearchOpen ? mobileSearchBar : mobileFilteringComponents}
        searchString={q || undefined}
      />
      <MobileSortModal
        isOpen={isSortModalOpen}
        onDismiss={handleCloseSortModal}
        title={contentLabels.sort}
        sections={sortSections}
        onApply={handleApplySort}
        onReset={handleResetSort}
      />
    </>
  );
};
