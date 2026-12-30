import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/shared/ui/pagination';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { jobsQueryOptions } from '@/entities/jobs/api/jobs.queries';
import { getJobsView } from '@/pages/jobs/model/jobs-search-results';
import { useEffect, useState } from 'react';

export function JobsPagination() {
  const search = useSearch({
    from: '/_authenticated/_app/jobs/',
  });
  const { data: jobs, isPlaceholderData } = useQuery({
    ...jobsQueryOptions(search),
    placeholderData: keepPreviousData,
  });
  const [previousSearch, setPreviousSearch] = useState(search);
  useEffect(() => {
    if (!isPlaceholderData && jobs) {
      setPreviousSearch({
        q: search.q,
        stage: search.stage,
        view: search.view,
        offset: search.offset,
        limit: search.limit,
      });
    }
  }, [
    isPlaceholderData,
    jobs,
    search.limit,
    search.offset,
    search.q,
    search.stage,
    search.view,
  ]);
  const paginationSearch = isPlaceholderData ? previousSearch : search;
  const { offset, limit } = paginationSearch;
  const navigate = useNavigate({ from: '/jobs/' });
  const { count } = getJobsView(jobs, paginationSearch);
  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = Math.ceil(count / limit);

  const onPageChange = (page: number) => {
    if (isPlaceholderData) return;

    navigate({
      search: (current) => ({
        ...current,
        offset: (page - 1) * limit,
        limit,
      }),
    });
  };

  if (totalPages <= 1) return null;

  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages;

  return (
    <Pagination
      aria-busy={isPlaceholderData}
      className={
        isPlaceholderData ? 'pointer-events-none mt-4 opacity-50' : 'mt-4'
      }
    >
      <PaginationContent className="gap-1">
        <PaginationItem>
          <PaginationPrevious
            href="#"
            onClick={(e) => {
              e.preventDefault();
              if (!isFirstPage) onPageChange(currentPage - 1);
            }}
            aria-disabled={isFirstPage}
            className={
              isFirstPage
                ? 'pointer-events-none opacity-40'
                : 'cursor-pointer text-muted-foreground hover:text-foreground'
            }
          />
        </PaginationItem>

        {getPageNumbers(currentPage, totalPages).map((page, index) => (
          <PaginationItem key={`${page}-${index}`}>
            {page === 'ellipsis' ? (
              <PaginationEllipsis className="text-muted-foreground" />
            ) : (
              <PaginationLink
                href="#"
                isActive={page === currentPage}
                onClick={(e) => {
                  e.preventDefault();
                  onPageChange(page);
                }}
                className={
                  page === currentPage
                    ? 'border border-primary/30 bg-primary/15 text-indigo-300 hover:bg-primary/20 hover:text-indigo-200 tabular-nums'
                    : 'cursor-pointer text-muted-foreground hover:bg-muted/50 hover:text-foreground tabular-nums'
                }
              >
                {page}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}

        <PaginationItem>
          <PaginationNext
            href="#"
            onClick={(e) => {
              e.preventDefault();
              if (!isLastPage) onPageChange(currentPage + 1);
            }}
            aria-disabled={isLastPage}
            className={
              isLastPage
                ? 'pointer-events-none opacity-40'
                : 'cursor-pointer text-muted-foreground hover:text-foreground'
            }
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

function getPageNumbers(
  current: number,
  total: number,
): (number | 'ellipsis')[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  if (current <= 3) {
    return [1, 2, 3, 'ellipsis', total];
  }

  if (current >= total - 2) {
    return [1, 'ellipsis', total - 2, total - 1, total];
  }

  return [1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total];
}
