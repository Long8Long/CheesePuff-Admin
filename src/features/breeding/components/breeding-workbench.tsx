import { useQuery } from '@tanstack/react-query'
import { ArrowRight, HeartHandshake, Baby } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { breedingService } from '../services/breeding.service'
import type { BreedingRecord, BreedingStatus } from '../models/breeding.types'
import { useBreeding } from './breeding-provider'

/** 每个板块最多展示的卡片数 */
const SECTION_PAGE_SIZE = 6

/** 预计断奶 = 生产日期 + 60 天 */
const WEANING_DAYS = 60

const addDays = (dateStr: string, days: number) => {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

const today = () => new Date().toISOString().slice(0, 10)

/** 孕期周数 = 距配种日期的整周数 */
const pregnancyWeeks = (matingDate: string) => {
  const days = Math.floor(
    (Date.now() - new Date(matingDate).getTime()) / (1000 * 60 * 60 * 24)
  )
  return Math.max(0, Math.floor(days / 7))
}

/** 猫孕期约 9 周（63 天） */
const PREGNANCY_WEEKS = 9

/** 育儿期 = 已生产且幼猫未断奶（生产日期 + 60 天未过） */
const isNursing = (record: BreedingRecord) =>
  record.status === 'born' &&
  !!record.birthDate &&
  addDays(record.birthDate, WEANING_DAYS) >= today()

/** 按状态服务端筛选，只取一页（工作台不承载全量） */
function useSectionData(status: BreedingStatus) {
  const { data: response, isLoading } = useQuery({
    queryKey: ['breeding-records', 'workbench', status],
    queryFn: () =>
      breedingService.getList({
        page: 1,
        pageSize: SECTION_PAGE_SIZE,
        status,
      }),
  })

  return {
    records: response?.breedingRecords ?? [],
    total: response?.pagination?.total ?? 0,
    isLoading,
  }
}

function Field({ label, value }: { label: string; value: string | number }) {
  return (
    <div className='flex items-baseline gap-2'>
      <span className='shrink-0 text-muted-foreground/70'>{label}</span>
      <span className='tabular-nums'>{value}</span>
    </div>
  )
}

function WorkbenchCard({ record }: { record: BreedingRecord }) {
  const { setOpen, setCurrentRow } = useBreeding()
  const weeks = pregnancyWeeks(record.matingDate)

  // 快捷操作：推进到下一状态（born 为终态，无快捷操作，点卡片仍可编辑）
  const action =
    record.status === 'mating'
      ? { label: '确认妊娠', dialog: 'confirm-pregnant' as const, icon: HeartHandshake }
      : record.status === 'pregnant'
        ? { label: '登记生产', dialog: 'register-birth' as const, icon: Baby }
        : null

  return (
    <Card
      className='cursor-pointer gap-2 py-3 transition-shadow hover:shadow-md'
      onClick={() => {
        setCurrentRow(record)
        setOpen('edit')
      }}
    >
      <CardContent className='flex items-center justify-between gap-2 px-3'>
        <div className='min-w-0 flex-1 space-y-2'>
          <h4 className='text-sm font-medium'>
            {record.queenName}
            <span className='text-muted-foreground'> × </span>
            {record.kingName}
          </h4>
          <div className='space-y-1 text-xs text-muted-foreground'>
            {record.status === 'mating' ? (
              <>
                <Field label='配种日期' value={record.matingDate} />
                <Field
                  label='预计确认'
                  value={addDays(record.matingDate, 15)}
                />
              </>
            ) : record.status === 'pregnant' ? (
              <>
                <Field label='配种日期' value={record.matingDate} />
                <Field label='预产期' value={record.dueDate ?? '-'} />
                <div className='space-y-1 pt-0.5'>
                  <div className='flex items-baseline gap-2'>
                    <span className='text-muted-foreground/70'>孕期</span>
                    <span className='tabular-nums'>{weeks} 周</span>
                  </div>
                  <div className='h-1.5 overflow-hidden rounded-full bg-muted'>
                    <div
                      className='h-full rounded-full bg-pink-500'
                      style={{
                        width: `${Math.min(100, (weeks / PREGNANCY_WEEKS) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <Field label='生产日期' value={record.birthDate ?? '-'} />
                <Field label='幼猫数' value={record.kittenCount ?? '-'} />
                <Field
                  label='预计断奶'
                  value={
                    record.birthDate ? addDays(record.birthDate, WEANING_DAYS) : '-'
                  }
                />
              </>
            )}
          </div>
        </div>
        {action && (
          <Button
            variant='outline'
            size='sm'
            className='h-7 shrink-0 px-2 text-xs'
            onClick={(e) => {
              e.stopPropagation()
              setCurrentRow(record)
              setOpen(action.dialog)
            }}
          >
            <action.icon className='size-3.5' />
            {action.label}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

function WorkbenchSection({
  title,
  dotClassName,
  status,
  data,
  visible,
  hasMore,
  count,
  nursingOnly = false,
}: {
  title: string
  dotClassName: string
  /** 服务端筛选状态；nursingOnly 时为 born，跳转“全部记录”用 */
  status: BreedingStatus
  data: ReturnType<typeof useSectionData>
  /** 实际展示的记录（nursingOnly 已过滤未断奶） */
  visible: BreedingRecord[]
  hasMore: boolean
  /** 徽章计数（nursingOnly 显示未断奶数而非 born 总数） */
  count: number
  nursingOnly?: boolean
}) {
  const { setView, setStatusFilter } = useBreeding()

  // 空板块不占位，工作台只保留有事可做的流程
  if (!data.isLoading && visible.length === 0) return null

  const jumpToRecords = () => {
    setStatusFilter(nursingOnly ? 'born' : status)
    setView('records')
  }

  return (
    <section className='space-y-2'>
      <div className='flex items-center gap-2'>
        <span className={cn('h-2 w-2 rounded-full', dotClassName)} />
        <span className='text-sm font-medium'>{title}</span>
        <Badge variant='secondary'>
          {data.isLoading ? '…' : count}
        </Badge>
      </div>
      <div className='grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3'>
        {data.isLoading ? (
          <>
            <Skeleton className='h-32 w-full' />
            <Skeleton className='h-32 w-full' />
            <Skeleton className='h-32 w-full' />
          </>
        ) : (
          visible.map((record) => (
            <WorkbenchCard key={record.id} record={record} />
          ))
        )}
      </div>
      {hasMore && (
        <Button
          variant='ghost'
          size='sm'
          className='w-full'
          onClick={jumpToRecords}
        >
          查看更多
          <ArrowRight className='h-4 w-4' />
        </Button>
      )}
    </section>
  )
}

export function BreedingWorkbench() {
  const mating = useSectionData('mating')
  const pregnant = useSectionData('pregnant')
  const born = useSectionData('born')

  const nursingVisible = born.records.filter(isNursing)

  // 列表按配种日期倒序，未断奶的记录必在前缀：
  // 已取满 6 条且全部未断奶、服务端总数又大于 6，才可能还有未断奶记录
  const nursingHasMore =
    born.total > SECTION_PAGE_SIZE &&
    born.records.length === SECTION_PAGE_SIZE &&
    born.records.every(isNursing)

  const allEmpty =
    !mating.isLoading &&
    !pregnant.isLoading &&
    !born.isLoading &&
    mating.records.length === 0 &&
    pregnant.records.length === 0 &&
    nursingVisible.length === 0

  return (
    <div className='space-y-5'>
      <WorkbenchSection
        title='配种中'
        dotClassName='bg-blue-500'
        status='mating'
        data={mating}
        visible={mating.records}
        hasMore={mating.total > SECTION_PAGE_SIZE}
        count={mating.total}
      />
      <WorkbenchSection
        title='妊娠中'
        dotClassName='bg-pink-500'
        status='pregnant'
        data={pregnant}
        visible={pregnant.records}
        hasMore={pregnant.total > SECTION_PAGE_SIZE}
        count={pregnant.total}
      />
      <WorkbenchSection
        title='育儿期（未断奶）'
        dotClassName='bg-green-500'
        status='born'
        data={born}
        visible={nursingVisible}
        hasMore={nursingHasMore}
        count={nursingVisible.length}
        nursingOnly
      />
      {allEmpty && (
        <p className='py-10 text-center text-sm text-muted-foreground'>
          暂无进行中的育种流程，点击「添加记录」开始记录
        </p>
      )}
    </div>
  )
}
