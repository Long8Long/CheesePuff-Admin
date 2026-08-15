import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type Row,
} from '@tanstack/react-table'
import {
  Card,
  CardContent,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { DataTablePagination } from '@/components/data-table'
import { breedingService } from '../services/breeding.service'
import { breedingStatuses, statusColorMap, statusLabelMap } from '../data/data'
import type { BreedingRecord } from '../models/breeding.types'
import { breedingColumns as columns } from './breeding-columns'
import { BreedingRowActions } from './breeding-row-actions'
import { useBreeding } from './breeding-provider'

/** 移动端单条记录卡片（<md 替代表格） */
function RecordCard({ row }: { row: Row<BreedingRecord> }) {
  const record = row.original

  const detail =
    record.status === 'born' ? (
      <>
        <span>实产 {record.birthDate ?? '-'}</span>
        <span>幼猫 {record.kittenCount ?? '-'}</span>
      </>
    ) : record.status === 'pregnant' ? (
      <>
        <span>配种 {record.matingDate}</span>
        <span>预产 {record.dueDate ?? '-'}</span>
      </>
    ) : (
      <>
        <span>配种 {record.matingDate}</span>
        {record.matingCount > 1 && <span>×{record.matingCount}</span>}
      </>
    )

  return (
    <div className='flex items-center gap-2 rounded-lg border p-3'>
      <div className='min-w-0 flex-1 space-y-1'>
        <div className='flex items-center gap-2'>
          <span className='truncate text-sm font-medium'>
            {record.queenName} × {record.kingName}
          </span>
          <Badge className={cn('shrink-0', statusColorMap[record.status])}>
            {statusLabelMap[record.status]}
          </Badge>
        </div>
        <div className='flex flex-wrap gap-x-3 text-xs text-muted-foreground'>
          {detail}
        </div>
      </div>
      <BreedingRowActions row={row} />
    </div>
  )
}

export function BreedingRecordsTable() {
  const { statusFilter, setStatusFilter } = useBreeding()
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })

  const {
    data: response,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: [
      'breeding-records',
      pagination.pageIndex + 1,
      pagination.pageSize,
      statusFilter,
    ],
    queryFn: () =>
      breedingService.getList({
        page: pagination.pageIndex + 1,
        pageSize: pagination.pageSize,
        status: statusFilter === 'all' ? undefined : statusFilter,
      }),
  })

  const data = response?.breedingRecords ?? []
  const totalCount = response?.pagination?.total ?? 0

  const table = useReactTable({
    data,
    columns,
    state: { pagination },
    pageCount: Math.ceil(totalCount / pagination.pageSize),
    manualPagination: true,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
  })

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value)
    // 切换筛选时重置到第 1 页
    setPagination((p) => ({ ...p, pageIndex: 0 }))
  }

  const handleRefresh = async () => {
    await refetch()
  }

  return (
    <Card className='gap-4 py-4'>
      <CardContent className='flex flex-col gap-4 px-4'>
        <div className='flex items-center justify-between gap-2'>
          <Tabs
            value={statusFilter}
            onValueChange={handleStatusFilterChange}
            className='min-w-0 flex-1'
          >
            <TabsList className='max-w-full overflow-x-auto'>
              <TabsTrigger value='all'>全部</TabsTrigger>
              {breedingStatuses.map((status) => (
                <TabsTrigger key={status.value} value={status.value}>
                  {status.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Button
            variant='ghost'
            size='sm'
            onClick={handleRefresh}
            disabled={isFetching}
          >
            刷新
          </Button>
        </div>

        {isLoading ? (
          <div className='space-y-2'>
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className='h-14 w-full' />
            ))}
          </div>
        ) : error ? (
          <div className='flex h-40 flex-col items-center justify-center gap-2'>
            <p className='text-destructive'>加载失败: {(error as Error).message}</p>
            <Button variant='outline' size='sm' onClick={handleRefresh}>
              重试
            </Button>
          </div>
        ) : (
          <>
            {/* 移动端：卡片列表 */}
            <div className='space-y-2 md:hidden'>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <RecordCard key={row.id} row={row} />
                ))
              ) : (
                <p className='py-10 text-center text-sm text-muted-foreground'>
                  暂无符合条件的育种记录
                </p>
              )}
            </div>

            {/* 桌面端：表格 */}
            <div className='hidden overflow-hidden rounded-md border md:block'>
              <Table className='min-w-xl'>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <TableHead
                          key={header.id}
                          colSpan={header.colSpan}
                          className={cn(
                            header.column.columnDef.meta?.className,
                            header.column.columnDef.meta?.thClassName
                          )}
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow key={row.id}>
                        {row.getVisibleCells().map((cell) => (
                          <TableCell
                            key={cell.id}
                            className={cn(
                              cell.column.columnDef.meta?.className,
                              cell.column.columnDef.meta?.tdClassName
                            )}
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={columns.length}
                        className='h-24 text-center'
                      >
                        暂无符合条件的育种记录
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <DataTablePagination table={table} />
          </>
        )}
      </CardContent>
    </Card>
  )
}
