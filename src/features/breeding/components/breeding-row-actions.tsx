import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { type Row } from '@tanstack/react-table'
import { Baby, Ban, HeartHandshake, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useBreeding } from './breeding-provider'
import {
  canCancel,
  canConfirmPregnant,
  canRegisterBirth,
} from '../data/data'
import type { BreedingRecord } from '../models/breeding.types'

interface BreedingRowActionsProps {
  row: Row<BreedingRecord>
}

export function BreedingRowActions({ row }: BreedingRowActionsProps) {
  const { setOpen, setCurrentRow } = useBreeding()
  const record = row.original

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          className='flex h-8 w-8 p-0 data-[state=open]:bg-muted'
        >
          <DotsHorizontalIcon className='h-4 w-4' />
          <span className='sr-only'>打开菜单</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-[160px]'>
        {canConfirmPregnant(record.status) && (
          <DropdownMenuItem
            onClick={() => {
              setCurrentRow(record)
              setOpen('confirm-pregnant')
            }}
          >
            确认妊娠
            <DropdownMenuShortcut>
              <HeartHandshake size={14} />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        )}
        {canRegisterBirth(record.status) && (
          <DropdownMenuItem
            onClick={() => {
              setCurrentRow(record)
              setOpen('register-birth')
            }}
          >
            登记生产
            <DropdownMenuShortcut>
              <Baby size={14} />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        )}
        {canCancel(record.status) && (
          <DropdownMenuItem
            onClick={() => {
              setCurrentRow(record)
              setOpen('cancel')
            }}
          >
            取消记录
            <DropdownMenuShortcut>
              <Ban size={14} />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onClick={() => {
            setCurrentRow(record)
            setOpen('edit')
          }}
        >
          编辑
          <DropdownMenuShortcut>
            <Pencil size={14} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => {
            setCurrentRow(record)
            setOpen('delete')
          }}
          className='text-destructive focus:text-destructive'
        >
          删除
          <DropdownMenuShortcut>
            <Trash2 size={14} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
