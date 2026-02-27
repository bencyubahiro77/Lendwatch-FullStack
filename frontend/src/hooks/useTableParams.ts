import { useSearchParams } from 'react-router-dom';
import { useCallback } from 'react';
import type { UseTableParamsOptions } from '@/types/hooks.types';

export function useTableParams(options: UseTableParamsOptions = {}) {
    const [searchParams, setSearchParams] = useSearchParams();

    // Get current values from URL or defaults
    const page = Number(searchParams.get('page')) || options.initialPage || 1;
    const limit = Number(searchParams.get('limit')) || options.initialLimit || 10;
    const search = searchParams.get('search') || '';
    const sortBy = searchParams.get('sortBy') || options.initialSortBy || 'created_at';
    const sortOrder = (searchParams.get('sortOrder') as 'asc' | 'desc') || options.initialSortOrder || 'desc';

    // Helper to update params while preserving others
    const updateParams = useCallback((updates: Record<string, string | number | null | undefined>) => {
        setSearchParams((prev) => {
            const newParams = new URLSearchParams(prev);

            Object.entries(updates).forEach(([key, value]) => {
                if (value === null || value === undefined || value === '') {
                    newParams.delete(key);
                } else {
                    newParams.set(key, String(value));
                }
            });

            // Reset page to 1 if we're filtering or searching (unless page is explicitly updated)
            if (
                !Object.prototype.hasOwnProperty.call(updates, 'page') &&
                (Object.prototype.hasOwnProperty.call(updates, 'search') || Object.prototype.hasOwnProperty.call(updates, 'roleFilter'))
            ) {
                newParams.set('page', '1');
            }

            return newParams;
        });
    }, [setSearchParams]);

    const setPage = (newPage: number) => updateParams({ page: newPage });
    const setLimit = (newLimit: number) => updateParams({ limit: newLimit, page: 1 });
    const setSearch = (newSearch: string) => updateParams({ search: newSearch, page: 1 });

    const handleSort = (field: string) => {
        const isAsc = sortBy === field && sortOrder === 'asc';
        updateParams({
            sortBy: field,
            sortOrder: isAsc ? 'desc' : 'asc',
            page: 1
        });
    };

    const setFilter = (key: string, value: string | null) => {
        updateParams({ [key]: value, page: 1 });
    };
    const getFilter = (key: string) => searchParams.get(key);

    return {
        // State
        page,
        limit,
        search,
        sortBy,
        sortOrder,
        searchParams,

        setPage,
        setLimit,
        setSearch,
        handleSort,
        setFilter,
        getFilter,
        updateParams,
    };
}
