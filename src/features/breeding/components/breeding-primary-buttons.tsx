import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useBreeding } from './breeding-provider'

export function BreedingPrimaryButtons() {
  const { setOpen } = useBreeding()

  return (
    <div className='flex gap-2'>
      <Button onClick={() => setOpen('create')}>
        <Plus className='h-4 w-4' /> 添加记录
      </Button>
    </div>
  )
}
