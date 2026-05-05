import type { ReactNode } from 'react';
import { Edit, Trash2, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';

export interface ColumnDef<T> {
  key: string;
  label: string;
  sortable?: boolean;
  className?: string;
  render?: (item: T) => ReactNode;
}

interface GenericDataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  onEdit?: (item: T) => void;
  onDelete?: (id: string | number) => void;
  loading?: boolean;
  onSort?: (field: string) => void;
  sortField?: string;
  emptyMessage?: string;
  getItemId: (item: T) => string | number;
  showActions?: boolean;
  customActions?: (item: T) => ReactNode;
  disableRowActions?: (item: T) => boolean;
}

export function GenericDataTable<T>({
  data,
  columns,
  onEdit,
  onDelete,
  loading = false,
  onSort,
  sortField,
  emptyMessage = 'No data found',
  getItemId,
  showActions = true,
  customActions,
  disableRowActions,
}: GenericDataTableProps<T>) {
  const SortIcon = ({ field }: { field: string }) => (
    <ArrowUpDown
      className={`ml-2 h-4 w-4 inline-block ${sortField === field ? 'text-primary' : 'text-muted-foreground opacity-50'
        }`}
    />
  );

  const totalColumns = columns.length + (showActions ? 1 : 0);

  return (
    <>
      {/* Desktop Table View (hidden on mobile) */}
      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-[hsl(var(--table-header))] dark:bg-[#0d1b2a] border-b border-border hover:bg-[hsl(var(--table-header))]">
              {columns.map((column) => (
                <TableHead key={column.key} className={`text-muted-foreground font-medium ${column.className || ''}`}>
                  {column.sortable && onSort ? (
                    <Button
                      variant="ghost"
                      onClick={() => onSort(column.key)}
                      className="font-medium hover:text-foreground -ml-4"
                    >
                      {column.label}
                      <SortIcon field={column.key} />
                    </Button>
                  ) : (
                    column.label
                  )}
                </TableHead>
              ))}
              {showActions && (
                <TableHead className="text-right text-muted-foreground text-sm">
                  Action
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, rowIndex) => (
                <TableRow key={`skeleton-row-${rowIndex}`} className="border-b border-border">
                  {columns.map((_column, colIndex) => (
                    <TableCell key={`skeleton-cell-${rowIndex}-${colIndex}`} className="py-4">
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                  {showActions && (
                    <TableCell className="text-right py-4">
                      <div className="flex justify-end gap-1">
                        <Skeleton className="h-8 w-8 rounded-md" />
                        <Skeleton className="h-8 w-8 rounded-md" />
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={totalColumns} className="text-center py-12 text-muted-foreground">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              data.map((item) => {
                const itemId = getItemId(item);
                return (
                  <TableRow
                    key={itemId}
                    className="border-b border-border hover:bg-secondary/50 transition-colors"
                  >
                    {columns.map((column) => (
                      <TableCell
                        key={`${itemId}-${column.key}`}
                        className={column.className || 'text-muted-foreground text-sm'}
                      >
                        {column.render
                          ? column.render(item)
                          : String((item as any)[column.key] || 'N/A')}
                      </TableCell>
                    ))}
                    {showActions && (
                      <TableCell className="text-right">
                        {disableRowActions?.(item) ? null : (
                          customActions ? (
                            customActions(item)
                          ) : (
                            <div className="flex justify-end gap-1">
                              {onEdit && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => onEdit(item)}
                                  className="h-8 w-8 p-0 hover:bg-primary/10 hover:text-primary"
                                  title="Edit"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              )}
                              {onDelete && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => onDelete(itemId)}
                                  className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
                                  title="Delete"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          )
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View (visible on mobile only) */}
      <div className="md:hidden space-y-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div
              key={`skeleton-card-${i}`}
              className="bg-card border border-border rounded-lg p-4 space-y-3 shadow-sm"
            >
              {columns.map((column, colIndex) => (
                <div key={`skeleton-card-row-${i}-${colIndex}`} className="flex items-start gap-3">
                  <span className="text-sm font-medium text-muted-foreground/80 min-w-[100px] flex-shrink-0">
                    {column.label}:
                  </span>
                  <Skeleton className="h-4 flex-1" />
                </div>
              ))}
              {showActions && (
                <div className="pt-3 border-t border-border flex gap-2 justify-end">
                  <Skeleton className="h-11 flex-1 rounded-md" />
                  <Skeleton className="h-11 flex-1 rounded-md" />
                </div>
              )}
            </div>
          ))
        ) : data.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            {emptyMessage}
          </div>
        ) : (
          data.map((item) => {
            const itemId = getItemId(item);
            return (
              <div
                key={itemId}
                className="bg-card border border-border rounded-lg p-4 space-y-3 shadow-sm hover:shadow-md transition-shadow"
              >
                {columns.map((column) => (
                  <div key={`${itemId}-${column.key}`} className="flex items-start gap-3">
                    <span className="text-sm font-medium text-muted-foreground/80 min-w-[100px] flex-shrink-0">
                      {column.label}:
                    </span>
                    <span className="text-sm text-muted-foreground flex-1">
                      {column.render
                        ? column.render(item)
                        : String((item as any)[column.key] || 'N/A')}
                    </span>
                  </div>
                ))}
                {showActions && !disableRowActions?.(item) && (
                  <div className="pt-3 border-t border-border flex gap-2 justify-end">
                    {customActions ? (
                      customActions(item)
                    ) : (
                      <>
                        {onEdit && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onEdit(item)}
                            className="flex-1 min-h-[44px]"
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </Button>
                        )}
                        {onDelete && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onDelete(itemId)}
                            className="flex-1 min-h-[44px] text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </>
  );
}
