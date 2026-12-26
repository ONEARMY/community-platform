import { ButtonIcon, ReturnPathLink, SearchField, Select } from 'oa-components';
import type { Category } from 'oa-shared';
import { useCallback, useContext, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { FieldContainer } from 'src/common/Form/FieldContainer';
import { useClickOutside } from 'src/common/hooks/useClickOutside';
import { UserAction } from 'src/common/UserAction';
import { CategoryHorizontalList } from 'src/pages/common/Category/CategoryHorizontalList';
import DraftButton from 'src/pages/common/Drafts/DraftButton';
import { ListHeader } from 'src/pages/common/Layout/ListHeader';
import type { FilterSection } from 'src/pages/common/Layout/MobileSortModal';
import { MobileSortModal } from 'src/pages/common/Layout/MobileSortModal';
import { contentLabels } from 'src/pages/common/labels';
import { TenantContext } from 'src/pages/common/TenantContext';
import { categoryService } from 'src/services/categoryService';
import { Box, Button, Flex } from 'theme-ui';
import { useDebouncedCallback } from 'use-debounce';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { listing } from '../../labels';
import { LibrarySearchParams } from '../../library.service';
import type { LibrarySortOption } from './LibrarySortOptions';
import { LibrarySortOptions } from './LibrarySortOptions';

const SEARCH = 'Search the library';

const CREATE = 'Add your project';

interface IProps {
  itemCount?: number;
  draftCount?: number;
  handleShowDrafts: () => void;
  showDrafts: boolean;
}

const DEFAULT_SORT: LibrarySortOption = 'MostUsefulLastWeek';

export const LibraryListHeader = (props: IProps) => {
  const { itemCount, draftCount, handleShowDrafts, showDrafts } = props;
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get(LibrarySearchParams.q);
  const [searchString, setSearchString] = useState<string>(q ?? '');
  const tenantContext = useContext(TenantContext);

  const categoryParam = Number(searchParams.get(LibrarySearchParams.category));
  const category = categories?.find((x) => x.id === categoryParam) ?? null;
  const sort = searchParams.get(LibrarySearchParams.sort) as LibrarySortOption;

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSortModalOpen, setIsSortModalOpen] = useState(false);
  const [pendingSort, setPendingSort] = useState<LibrarySortOption>(sort || DEFAULT_SORT);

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
      const categories = (await categoryService.getCategories('projects')) || [];
      setCategories(categories);
    };

    initCategories();

    if (!searchParams.get(LibrarySearchParams.sort)) {
      const params = new URLSearchParams(searchParams.toString());
      params.set(LibrarySearchParams.sort, 'MostUsefulLastWeek');
      setSearchParams(params, { replace: true });
    }
  }, []);

  const updateFilter = useCallback(
    (key: LibrarySearchParams, value: string) => {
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
    params.set(LibrarySearchParams.q, value);

    if (value.length > 0 && sort !== 'MostRelevant') {
      params.set(LibrarySearchParams.sort, 'MostRelevant');
    }

    if (value.length === 0 || !value) {
      params.set(LibrarySearchParams.sort, DEFAULT_SORT);
    }

    setSearchParams(params);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    searchValue(searchString);
    setIsSearchOpen(false);
  };

  const sortOptions = LibrarySortOptions.toArray(!!q);

  const effectiveDefaultSort = q ? 'MostRelevant' : DEFAULT_SORT;
  const activeFilterCount =
    (sort && sort !== effectiveDefaultSort ? 1 : 0) + (categoryParam > 0 ? 1 : 0);

  const handleApplySort = () => {
    updateFilter(LibrarySearchParams.sort, pendingSort);
    handleCloseSortModal();
  };

  const handleResetSort = () => {
    updateFilter(LibrarySearchParams.sort, DEFAULT_SORT);
    setPendingSort(DEFAULT_SORT);
  };

  const formRef = useClickOutside(() => {
    setIsSearchOpen(false);
  });

  const sortSections: FilterSection[] = [
    {
      title: contentLabels.sort,
      options: sortOptions,
      selectedValue: pendingSort,
      onSelect: (value) => setPendingSort(value as LibrarySortOption),
    },
  ];

  const categoryComponent = (
    <CategoryHorizontalList
      allCategories={categories}
      activeCategory={category}
      setActiveCategory={(updatedCategory) =>
        updateFilter(LibrarySearchParams.category, (updatedCategory?.id || '').toString())
      }
    />
  );

  const filteringComponents = (
    <Flex
      sx={{
        gap: 2,
        flexDirection: ['column', 'row', 'row'],
        display: ['none', 'none', 'flex'],
      }}
    >
      <Flex sx={{ width: ['100%', '100%', '220px'] }}>
        <FieldContainer>
          <Select
            options={sortOptions}
            placeholder="Sort by category"
            value={sort ? { label: LibrarySortOptions.get(sort), value: sort } : undefined}
            onChange={(sortBy) => updateFilter(LibrarySearchParams.sort, sortBy.value)}
          />
        </FieldContainer>
      </Flex>
      <Flex sx={{ width: ['100%', '100%', '270px'] }}>
        <SearchField
          dataCy="library-search-box"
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

  const actionComponents = (
    <UserAction
      incompleteProfile={
        <Tooltip>
          <TooltipTrigger render={<Link to="/settings" />}>
            <Button type="button" data-cy="complete-profile-project" variant="disabled">
              {CREATE}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{listing.incompleteProfile}</TooltipContent>
        </Tooltip>
      }
      loggedIn={
        <Flex sx={{ gap: 2 }}>
          <DraftButton
            showDrafts={showDrafts}
            draftCount={draftCount}
            handleShowDrafts={handleShowDrafts}
          />
          <Link to="/library/create">
            <Button type="button" sx={{ width: '100%' }} variant="primary" data-cy="create-project">
              {CREATE}
            </Button>
          </Link>
        </Flex>
      }
      loggedOut={
        <ReturnPathLink to="/sign-up">
          <Button type="button" sx={{ width: '100%' }} variant="primary" data-cy="sign-up">
            {CREATE}
          </Button>
        </ReturnPathLink>
      }
    />
  );

  const mobileFilteringComponents = (
    <Flex sx={{ display: ['flex', 'flex', 'none'], gap: '5px' }}>
      <Flex sx={{ position: 'relative' }}>
        <ButtonIcon
          data-cy="mobile-sort"
          onClick={handleOpenSortModal}
          icon="sliders"
          sx={{
            borderRadius: 1,
            padding: '9px',
            '&:hover': {
              backgroundColor: 'background',
            },
          }}
        />
        {activeFilterCount > 0 && (
          <Box
            sx={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              minWidth: '18px',
              height: '18px',
              borderRadius: '50%',
              backgroundColor: 'red',
              color: 'background',
              fontSize: 0,
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {activeFilterCount}
          </Box>
        )}
      </Flex>
      <ButtonIcon
        data-cy="mobile-search"
        onClick={handleToggleSearchOpen}
        icon="search"
        sx={{
          border: 'none',
          background: 'transparent',
          '&:hover': {
            backgroundColor: 'background',
          },
        }}
      />
    </Flex>
  );

  const mobileSearchBar = (
    <Flex sx={{ display: ['flex', 'flex', 'none'], width: '100%' }}>
      <div ref={formRef} style={{ width: '100%' }}>
        <form onSubmit={handleSubmit} style={{ width: '100%' }}>
          <SearchField
            isExpanded
            autoFocus
            dataCy="library-search-box"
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
        showDrafts={showDrafts}
        headingTitle={tenantContext?.libraryHeading || ''}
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
