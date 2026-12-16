import { useMemo } from 'react'
import {
  MaterialReactTable,
  getAllLeafColumnDefs,
  getColumnId,
  useMaterialReactTable,
} from 'material-react-table'
import {
  Alert,
  Box,
  Button,
  LinearProgress,
  Stack,
  TablePagination,
} from '@mui/material'
import { alpha } from '@mui/material/styles'

const PAGE_SIZES = [10, 20, 50]

// Phones: each row becomes a card, so nothing scrolls sideways. The first
// column is the card's title, the row's buttons sit in its top right corner,
// and every other column is a line with its label on the left.
const phoneCardsSx = (actionsWidth) => (t) => ({
  [t.breakpoints.down('sm')]: {
    '&, & tbody, & tr, & td': { display: 'block' },
    '& thead': { display: 'none' },
    '& tbody tr': {
      py: 1.5,
      borderBottom: `1px solid ${t.palette.divider}`,
      '&:last-of-type': { borderBottom: 0 },
    },
    '& tbody td': {
      width: 'auto',
      minWidth: 0,
      maxWidth: 'none',
      px: 2,
      py: 0.75,
      borderBottom: 0,
      overflowWrap: 'anywhere',
    },
    '& tbody td:first-of-type': { pr: `${actionsWidth + 16}px` },
    '& tbody td[data-label]': {
      display: 'flex',
      // Right-aligned cells are reversed by MUI; keep the label on the left.
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      gap: 2,
      textAlign: 'right',
      '&::before': {
        content: 'attr(data-label)',
        flexShrink: 0,
        color: 'text.secondary',
        fontSize: t.typography.caption.fontSize,
      },
    },
    '& tbody td[data-actions]': {
      position: 'absolute',
      top: 8,
      right: 0,
      width: actionsWidth,
      px: 1,
    },
    // Long names wrap instead of being cut off.
    '& td .MuiTypography-noWrap': { whiteSpace: 'normal' },
    '& td .MuiSkeleton-root': { maxWidth: '60%' },
  },
})

// Shared table with our card look, toolbar, paging, loading and error states.
// - `query` is the React Query result for the list (isPending, isFetching, error, refetch).
// - Pass `rowCount` when the API does the paging; leave it out to page in the browser.
// - `filters` goes in the top toolbar; `renderRowActions` returns the row's buttons.
// - `onRowClick(row)` runs when a row is clicked, or Enter is pressed on a cell.
// - `actionsSize` is the width of the actions column; widen it for more buttons.
// - Any other option is passed straight to `useMaterialReactTable`.
function DataTable({
  columns,
  data,
  query,
  noun,
  nounPlural = `${noun}s`,
  pagination,
  onPaginationChange,
  rowCount,
  filters,
  renderRowActions,
  onRowClick,
  emptyState,
  actionsSize = 96,
  pageSizes = PAGE_SIZES,
  ...tableOptions
}) {
  const isServerPaged = rowCount !== undefined
  const total = isServerPaged ? rowCount : data.length
  const hasRowActions = Boolean(renderRowActions)
  // Loading placeholder rows have no record to open.
  const isRowClickable = Boolean(onRowClick) && !query.isPending

  // Set the column order ourselves so the actions column always stays last,
  // even after columns are added or removed.
  const columnOrder = useMemo(
    () => [
      ...getAllLeafColumnDefs(columns).map(getColumnId),
      ...(hasRowActions ? ['mrt-row-actions'] : []),
    ],
    [columns, hasRowActions],
  )

  const table = useMaterialReactTable({
    columns,
    data,
    getRowId: (row) => String(row.id),

    manualPagination: isServerPaged,
    manualFiltering: isServerPaged,
    rowCount,
    onPaginationChange,
    state: {
      columnOrder,
      pagination,
      isLoading: query.isPending,
    },

    // Our own toolbars (below) replace the built-in ones, which don't fit MUI 9.
    enableSorting: false,
    enableColumnFilters: false,
    enableColumnActions: false,
    enableGlobalFilter: false,
    enableToolbarInternalActions: false,
    enableFilterMatchHighlighting: false,
    mrtTheme: { baseBackgroundColor: '#FFFFFF' },

    renderTopToolbar: () => (
      <Box>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ p: 2.5, alignItems: { sm: 'center' } }}
        >
          <Box sx={{ flex: 1, display: { xs: 'none', sm: 'block' } }} />
          {filters}
        </Stack>

        {/* Thin bar while the list reloads; keeps height steady. */}
        <Box sx={{ height: 2 }}>
          {query.isFetching && !query.isPending && (
            <LinearProgress color="secondary" sx={{ height: 2 }} />
          )}
        </Box>

        {query.isError && (
          <Alert
            severity="error"
            sx={{ mx: 2.5, my: 2 }}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => query.refetch()}
              >
                Try again
              </Button>
            }
          >
            Could not load {nounPlural}: {query.error.message}
          </Alert>
        )}
      </Box>
    ),

    renderBottomToolbar: () =>
      total > 0 && (
        <TablePagination
          component="div"
          count={total}
          page={pagination.pageIndex}
          rowsPerPage={pagination.pageSize}
          rowsPerPageOptions={pageSizes}
          onPageChange={(_e, pageIndex) =>
            onPaginationChange((p) => ({ ...p, pageIndex }))
          }
          onRowsPerPageChange={(e) =>
            onPaginationChange({
              pageIndex: 0,
              pageSize: Number(e.target.value),
            })
          }
          sx={{
            borderTop: 1,
            borderColor: 'divider',
            color: 'text.secondary',
            // Phones: drop the "Rows per page" text so the controls fit.
            '& .MuiTablePagination-selectLabel': {
              display: { xs: 'none', sm: 'block' },
            },
          }}
        />
      ),

    enableRowActions: hasRowActions,
    positionActionsColumn: 'last',
    displayColumnDefOptions: {
      'mrt-row-actions': {
        header: '',
        size: actionsSize,
        // Clicks on or around the buttons shouldn't also open the row.
        muiTableBodyCellProps: {
          'data-actions': true,
          onClick: (e) => e.stopPropagation(),
          sx: { py: 1.75, cursor: 'default' },
        },
      },
    },
    renderRowActions: renderRowActions
      ? (props) => (
          <Stack
            direction="row"
            spacing={0.5}
            className="row-actions"
            sx={{ justifyContent: 'flex-end' }}
          >
            {renderRowActions(props)}
          </Stack>
        )
      : undefined,

    renderEmptyRowsFallback: emptyState ? () => emptyState : undefined,

    // Card look from the theme guide: white surface, soft shadow, 12px corners.
    muiTablePaperProps: {
      elevation: 0,
      sx: (t) => ({
        borderRadius: '12px',
        overflow: 'hidden',
        border: `1px solid ${alpha(t.palette.primary.main, 0.05)}`,
        boxShadow: t.customShadows.md,
      }),
    },
    muiTableHeadCellProps: {
      sx: (t) => ({
        py: 1.5,
        // Dark navy header with soft white text, matching the top bar.
        bgcolor: 'primary.main',
        color: alpha(t.palette.common.white, 0.85),
        borderBottom: 0,
      }),
    },
    muiTableProps: { sx: phoneCardsSx(hasRowActions ? actionsSize : 0) },
    muiTableBodyCellProps: ({ column }) => ({
      // Shown beside the value on phones. The title and buttons have none.
      'data-label':
        column.id === columnOrder[0] || column.id === 'mrt-row-actions'
          ? undefined
          : column.columnDef.header,
      sx: { py: 1.75 },
    }),
    muiTableBodyRowProps: ({ row }) => ({
      hover: false,
      ...(isRowClickable && {
        onClick: () => {
          // Selecting text to copy it shouldn't open the row.
          if (window.getSelection()?.toString()) return
          onRowClick(row.original)
        },
        onKeyDown: (e) => {
          // Only when a cell has focus, not a button inside it.
          if (e.key === 'Enter' && e.target.tagName === 'TD') {
            // Keep this Enter from submitting the form that opens.
            e.preventDefault()
            onRowClick(row.original)
          }
        },
      }),
      sx: (t) => ({
        cursor: isRowClickable ? 'pointer' : undefined,
        '& td': { transition: 'background-color 150ms ease' },
        '&:hover td': { bgcolor: alpha(t.palette.secondary.main, 0.05) },
        '&:hover td:after': { backgroundColor: 'transparent' },
        '&:last-of-type td': { borderBottom: 0 },
        // Actions stay visible but quiet until the row is hovered or focused.
        '& .row-actions': { opacity: 0.6, transition: 'opacity 150ms ease' },
        '&:hover .row-actions, &:focus-within .row-actions': { opacity: 1 },
      }),
    }),

    ...tableOptions,
  })

  return <MaterialReactTable table={table} />
}

export default DataTable
