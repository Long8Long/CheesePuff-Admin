import { useEffect, useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { SelectDropdown } from '@/components/select-dropdown'
import { catsService } from '@/features/cats/services/cats.service'
import type { Cat } from '@/features/cats/models'
import {
  breedingFormSchema,
  type BreedingForm,
} from '../data/schema'
import { PREGNANCY_DAYS } from '../data/data'
import { breedingService } from '../services/breeding.service'
import type { BreedingRecord } from '../models/breeding.types'

type BreedingMutateDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow?: BreedingRecord | null
  onSuccess?: () => void
}

const toDateString = (d: Date) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** 预产期默认 = 配种日期 + 63 天 */
const defaultDueDate = (matingDate: string) => {
  const d = new Date(matingDate)
  d.setDate(d.getDate() + PREGNANCY_DAYS)
  return toDateString(d)
}

export function BreedingMutateDialog({
  open,
  onOpenChange,
  currentRow,
  onSuccess,
}: BreedingMutateDialogProps) {
  const isUpdate = !!currentRow
  const [isSubmitting, setIsSubmitting] = useState(false)
  // 上一次自动计算出的预产期；当前值等于它说明用户未手动改过，可继续跟随配种日期
  const autoDueRef = useRef('')

  // 猫咪候选列表（母猫 = female/unknown，公猫 = male/unknown）
  const { data: catsResponse, isPending: isCatsPending } = useQuery({
    queryKey: ['cats', 'breeding-selector'],
    queryFn: () =>
      catsService.getList({ page: 1, pageSize: 100, includeHidden: true }),
  })

  const cats = useMemo(() => catsResponse?.cats ?? [], [catsResponse])
  const toItems = (list: Cat[]) =>
    list.map((c) => ({ label: `${c.name ?? '未命名'}（${c.breed}）`, value: c.id }))
  const queenItems = useMemo(
    () => toItems(cats.filter((c) => c.gender !== 'male')),
    [cats]
  )
  const kingItems = useMemo(
    () => toItems(cats.filter((c) => c.gender !== 'female')),
    [cats]
  )

  const form = useForm<BreedingForm>({
    resolver: zodResolver(breedingFormSchema),
    defaultValues: {
      queenCatId: '',
      kingCatId: '',
      matingDate: toDateString(new Date()),
      matingCount: '1',
      dueDate: '',
      note: '',
    },
  })

  // 打开时回填编辑数据
  useEffect(() => {
    if (open) {
      const due = currentRow?.dueDate ?? ''
      autoDueRef.current =
        currentRow && due === defaultDueDate(currentRow.matingDate) ? due : ''
      form.reset({
        queenCatId: currentRow?.queenCatId ?? '',
        kingCatId: currentRow?.kingCatId ?? '',
        matingDate: currentRow?.matingDate ?? toDateString(new Date()),
        matingCount: String(currentRow?.matingCount ?? 1),
        dueDate: currentRow?.dueDate ?? '',
        note: currentRow?.note ?? '',
      })
    }
  }, [open, currentRow, form])

  // 配种日期变化时自动带出默认预产期（仅当预产期为空或仍是自动计算值时）
  const matingDate = form.watch('matingDate')
  useEffect(() => {
    if (!open || !matingDate) return
    const currentDue = form.getValues('dueDate')
    if (!currentDue || currentDue === autoDueRef.current) {
      const computed = defaultDueDate(matingDate)
      autoDueRef.current = computed
      form.setValue('dueDate', computed)
    }
  }, [matingDate, open, form])

  const onSubmit = async (values: BreedingForm) => {
    setIsSubmitting(true)
    try {
      const payload = {
        queenCatId: values.queenCatId,
        kingCatId: values.kingCatId,
        matingDate: values.matingDate,
        matingCount: Number(values.matingCount),
        dueDate: values.dueDate || null,
        note: values.note || null,
      }
      if (isUpdate && currentRow) {
        await breedingService.update(currentRow.id, payload)
        toast.success('育种记录更新成功')
      } else {
        await breedingService.create(payload)
        toast.success('育种记录创建成功')
      }
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      toast.error((error as Error).message || '保存失败')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>{isUpdate ? '编辑育种记录' : '新建配种记录'}</DialogTitle>
          <DialogDescription>
            {isUpdate
              ? '修改育种记录的基础信息'
              : '选择母猫与公猫，记录配种信息（初始状态：配种中）'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
            <FormField
              control={form.control}
              name='queenCatId'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>母猫</FormLabel>
                  <SelectDropdown
                    isControlled
                    defaultValue={field.value}
                    onValueChange={field.onChange}
                    items={queenItems}
                    isPending={isCatsPending}
                    placeholder='选择母猫'
                  />
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='kingCatId'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>公猫</FormLabel>
                  <SelectDropdown
                    isControlled
                    defaultValue={field.value}
                    onValueChange={field.onChange}
                    items={kingItems}
                    isPending={isCatsPending}
                    placeholder='选择公猫'
                  />
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='matingDate'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>配种日期</FormLabel>
                    <FormControl>
                      <Input type='date' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='matingCount'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>配种次数</FormLabel>
                    <FormControl>
                      <Input type='number' min={1} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name='dueDate'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>预产期（默认配种日 +{PREGNANCY_DAYS} 天）</FormLabel>
                  <FormControl>
                    <Input type='date' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='note'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>备注</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='选填'
                      className='h-16'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className='gap-2 pt-2'>
              <Button
                type='button'
                variant='outline'
                onClick={() => onOpenChange(false)}
              >
                取消
              </Button>
              <Button type='submit' disabled={isSubmitting}>
                {isSubmitting ? '保存中...' : '保存'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
