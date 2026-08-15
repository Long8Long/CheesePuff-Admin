import { useQuery } from '@tanstack/react-query'
import { Baby, Cat, ClipboardList, HeartPulse, RotateCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { breedingService } from '../services/breeding.service'

const cards = [
  {
    title: '在册种猫',
    key: 'breedingCats' as const,
    icon: Cat,
    iconClassName: 'text-muted-foreground',
  },
  {
    title: '本年新生幼猫',
    key: 'newbornKittensThisYear' as const,
    icon: Baby,
    iconClassName: 'text-pink-600 dark:text-pink-400',
  },
  {
    title: '待产母猫',
    key: 'pregnantQueens' as const,
    icon: HeartPulse,
    iconClassName: 'text-amber-600 dark:text-amber-400',
  },
  {
    title: '配种记录',
    key: 'totalRecords' as const,
    icon: ClipboardList,
    iconClassName: 'text-blue-600 dark:text-blue-400',
  },
]

export function BreedingCards() {
  const { data: stats, isLoading, isError, refetch } = useQuery({
    queryKey: ['breeding-stats'],
    queryFn: breedingService.getStats,
  })

  return (
    <div className='grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-4'>
      {cards.map((card) => (
        <div key={card.title} className='flex flex-col gap-1 bg-background p-4'>
          <div className='flex items-center gap-1.5 text-muted-foreground'>
            <card.icon className={cn('h-4 w-4', card.iconClassName)} />
            <span className='text-xs'>{card.title}</span>
          </div>
          <div className='text-2xl font-bold tabular-nums'>
            {isLoading ? '-' : (stats?.[card.key] ?? '-')}
          </div>
        </div>
      ))}
      {isError && (
        <div className='col-span-2 flex items-center justify-center gap-2 bg-background p-2 text-sm text-muted-foreground sm:col-span-4'>
          统计加载失败
          <Button
            variant='ghost'
            size='sm'
            onClick={() => refetch()}
          >
            <RotateCw className='h-3.5 w-3.5' /> 重试
          </Button>
        </div>
      )}
    </div>
  )
}
