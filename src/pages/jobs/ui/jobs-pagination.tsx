import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/shared/ui/pagination';
import { useLoaderData, useNavigate, useSearch } from '@tanstack/react-router';

export function JobsPagination() {
  const { offset, limit } = useSearch({ from: '/_authenticated/_app/jobs/' });
  const { count } = useLoaderData({ from: '/_authenticated/_app/jobs/' });
  const navigate = useNavigate({ from: '/jobs/' });
  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = Math.ceil(count / limit);

  const onPageChange = (page: number) => {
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
    <Pagination className="mt-4">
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
