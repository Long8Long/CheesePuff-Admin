import { type ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/components/ui/badge'
import { DataTableColumnHeader } from '@/components/data-table'
import { statusColorMap, statusLabelMap } from '../data/data'
import type { BreedingRecord } from '../models/breeding.types'
import { BreedingRowActions } from './breeding-row-actions'

export const breedingColumns: ColumnDef<BreedingRecord>[] = [
  {
    accessorKey: 'queenName',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='母猫' />
    ),
    cell: ({ row }) => (
      <div className='font-medium'>
        {row.original.queenName}
        <span className='text-muted-foreground ml-1 text-xs'>
          {row.original.queenCatId.slice(0, 8)}
        </span>
      </div>
    ),
  },
  {
    accessorKey: 'kingName',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='公猫' />
    ),
    cell: ({ row }) => (
      <div>
        {row.original.kingName}
        <span className='text-muted-foreground ml-1 text-xs'>
          {row.original.kingCatId.slice(0, 8)}
        </span>
      </div>
    ),
  },
  {
    accessorKey: 'matingDate',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='配种日期' />
    ),
    cell: ({ row }) => (
      <span>
        {row.original.matingDate}
        {row.original.matingCount > 1 && (
          <span className='text-muted-foreground ml-1 text-xs'>
            ×{row.original.matingCount}
          </span>
        )}
      </span>
    ),
  },
  {
    accessorKey: 'dueDate',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='预产期' />
    ),
    cell: ({ row }) =>
      row.original.dueDate ?? (
        <span className='text-muted-foreground'>-</span>
      ),
  },
  {
    accessorKey: 'birthDate',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='实产日期' />
    ),
    cell: ({ row }) =>
      row.original.birthDate ?? (
        <span className='text-muted-foreground'>-</span>
      ),
  },
  {
    accessorKey: 'kittenCount',
    meta: { className: 'text-center' },
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='幼猫数' />
    ),
    cell: ({ row }) =>
      row.original.kittenCount ?? (
        <span className='text-muted-foreground'>-</span>
      ),
  },
  {
    accessorKey: 'status',
    meta: { className: 'text-center' },
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='状态' />
    ),
    cell: ({ row }) => (
      <Badge className={statusColorMap[row.original.status]}>
        {statusLabelMap[row.original.status]}
      </Badge>
    ),
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    id: 'actions',
    meta: {
      className:
        'sticky right-0 z-20 bg-background shadow-[-12px_0_8px_-8px_rgba(0,0,0,0.15)]',
      thClassName: 'text-right',
    },
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='操作' />
    ),
    cell: ({ row }) => <BreedingRowActions row={row} />,
    enableSorting: false,
  },
]
