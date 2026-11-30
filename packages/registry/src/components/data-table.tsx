/**
 * DataTable — TanStack Table-powered data grid with row selection,
 * sorting, column visibility, and pagination.
 *
 * Composes the registry's `Table`, `Checkbox`, `DropdownMenu`, and `Button`
 * primitives into a drop-in pattern for resource lists. Provide `columns`
 * (`DataTableColumnDef`) and `data`; all interactive state is managed
 * internally. Pass a `toolbar` node (e.g. `FilterBar`) to render controls
 * above the table.
 *
 * @example
 * ```tsx
 * const columns: DataTableColumnDef<Row>[] = [{ accessorKey: "name", header: "Name" }];
 * <DataTable columns={columns} data={rows} toolbar={<FilterBar ... />} />
 * ```
 */
'use client';

import * as React from 'react';
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  flexRender,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ColumnVisibilityState,
  type RowData,
  type SortingState,
} from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { Table } from '@/components/ui/table';

/** Feature set wired into every DataTable instance. */
export const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { alphanumeric: sortFn_alphanumeric },
});

export type DataTableFeatures = typeof dataTableFeatures;
export type DataTableColumnDef<TData extends RowData, TValue = any> = ColumnDef<
  DataTableFeatures,
  TData,
  TValue
>;

/** DataTable component props. */
interface DataTableProps<TData extends RowData> {
  /** Column definitions typed against the DataTable feature set */
  columns: DataTableColumnDef<TData, any>[];
  /** Row data; selection, sorting, filtering, and pagination derive from this array */
  data: TData[];
  /** Optional controls rendered left of the Columns menu (e.g. `FilterBar`) */
  toolbar?: React.ReactNode;
}

/**
 * Renders a data grid with a toolbar row, selectable rows, sortable headers,
 * a column-visibility menu, and Previous/Next pagination.
 */
export function DataTable<TData extends RowData>({
  columns,
  data,
  toolbar,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<ColumnVisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  const table = useTable({
    features: dataTableFeatures,
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
    },
    enableRowSelection: true,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
  });

  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        {toolbar}
        <DropdownMenu>
          <DropdownMenu.Trigger>
            <Button variant="outline" className="ml-auto">
              Columns
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content align="end">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => (
                <DropdownMenu.CheckboxItem
                  key={column.id}
                  checked={column.getIsVisible()}
                  onCheckedChange={(value) => column.toggleVisibility(!!value)}
                >
                  <span className="capitalize">{column.id}</span>
                </DropdownMenu.CheckboxItem>
              ))}
          </DropdownMenu.Content>
        </DropdownMenu>
      </div>
      <div className="overflow-x-auto rounded-lg ring ring-kumo-line">
        <Table>
          <Table.Header>
            {table.getHeaderGroups().map((headerGroup) => (
              <Table.Row key={headerGroup.id}>
                <Table.Head className="w-10">
                  <div className="leading-none">
                    <Checkbox
                      checked={table.getIsAllPageRowsSelected()}
                      indeterminate={
                        table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()
                      }
                      onCheckedChange={(checked) => table.toggleAllPageRowsSelected(!!checked)}
                      aria-label="Select all"
                    />
                  </div>
                </Table.Head>
                {headerGroup.headers.map((header) => (
                  <Table.Head key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </Table.Head>
                ))}
              </Table.Row>
            ))}
          </Table.Header>
          <Table.Body>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <Table.Row key={row.id} variant={row.getIsSelected() ? 'selected' : 'default'}>
                  <Table.Cell className="w-10">
                    <div className="leading-none">
                      <Checkbox
                        checked={row.getIsSelected()}
                        onCheckedChange={(checked) => row.toggleSelected(!!checked)}
                        aria-label="Select row"
                      />
                    </div>
                  </Table.Cell>
                  {row.getVisibleCells().map((cell) => (
                    <Table.Cell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </Table.Cell>
                  ))}
                </Table.Row>
              ))
            ) : (
              <Table.Row>
                <Table.Cell colSpan={columns.length + 1} className="h-24 text-center">
                  No results.
                </Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table>
      </div>
      <div className="flex items-center justify-end gap-2 py-4">
        <div className="flex-1 text-sm text-kumo-subtle">
          Page {table.state.pagination.pageIndex + 1} of {table.getPageCount()}
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
