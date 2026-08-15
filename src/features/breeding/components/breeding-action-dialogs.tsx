import { useEffect, useState } from 'react'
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
import { ConfirmDialog } from '@/components/confirm-dialog'
import {
  confirmPregnantSchema,
  registerBirthSchema,
  type ConfirmPregnantForm,
  type RegisterBirthForm,
} from '../data/schema'
import { statusLabelMap } from '../data/data'
import { breedingService } from '../services/breeding.service'
import type { BreedingRecord } from '../models/breeding.types'

type ActionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: BreedingRecord
  onSuccess?: () => void
}

const useSubmitting = () => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  return { isSubmitting, setIsSubmitting }
}

/**
 * 确认妊娠：mating → pregnant，可顺带修改预产期
 */
export function ConfirmPregnantDialog({
  open,
  onOpenChange,
  currentRow,
  onSuccess,
}: ActionDialogProps) {
  const { isSubmitting, setIsSubmitting } = useSubmitting()
  const form = useForm<ConfirmPregnantForm>({
    resolver: zodResolver(confirmPregnantSchema),
    defaultValues: { dueDate: '' },
  })

  useEffect(() => {
    if (open) form.reset({ dueDate: currentRow.dueDate ?? '' })
  }, [open, currentRow, form])

  const onSubmit = async (values: ConfirmPregnantForm) => {
    setIsSubmitting(true)
    try {
      await breedingService.update(currentRow.id, {
        status: 'pregnant',
        dueDate: values.dueDate,
      })
      toast.success('已确认妊娠')
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      toast.error((error as Error).message || '操作失败')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-sm'>
        <DialogHeader>
          <DialogTitle>确认妊娠</DialogTitle>
          <DialogDescription>
            {currentRow.queenName} × {currentRow.kingName}
            ：状态将由「
            {statusLabelMap[currentRow.status]}」变更为「妊娠中」
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
            <FormField
              control={form.control}
              name='dueDate'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>预产期</FormLabel>
                  <FormControl>
                    <Input type='date' {...field} />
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
                {isSubmitting ? '提交中...' : '确认妊娠'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

/**
 * 登记生产：→ born，必填实产日期与幼猫数
 */
export function RegisterBirthDialog({
  open,
  onOpenChange,
  currentRow,
  onSuccess,
}: ActionDialogProps) {
  const { isSubmitting, setIsSubmitting } = useSubmitting()
  const form = useForm<RegisterBirthForm>({
    resolver: zodResolver(registerBirthSchema),
    defaultValues: { birthDate: '', kittenCount: '1' },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        birthDate: currentRow.birthDate ?? '',
        kittenCount: String(currentRow.kittenCount ?? 1),
      })
    }
  }, [open, currentRow, form])

  const onSubmit = async (values: RegisterBirthForm) => {
    setIsSubmitting(true)
    try {
      await breedingService.update(currentRow.id, {
        status: 'born',
        birthDate: values.birthDate,
        kittenCount: Number(values.kittenCount),
      })
      toast.success('已登记生产')
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      toast.error((error as Error).message || '操作失败')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-sm'>
        <DialogHeader>
          <DialogTitle>登记生产</DialogTitle>
          <DialogDescription>
            {currentRow.queenName} × {currentRow.kingName}
            ：登记后状态变更为「已生产」（终态，生产信息仍可编辑）
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
            <FormField
              control={form.control}
              name='birthDate'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>实产日期</FormLabel>
                  <FormControl>
                    <Input type='date' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='kittenCount'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>幼猫数</FormLabel>
                  <FormControl>
                    <Input type='number' min={1} {...field} />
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
                {isSubmitting ? '提交中...' : '登记生产'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

/**
 * 取消记录：mating/pregnant → cancelled（终态）
 */
export function CancelBreedingDialog({
  open,
  onOpenChange,
  currentRow,
  onSuccess,
}: ActionDialogProps) {
  const { isSubmitting, setIsSubmitting } = useSubmitting()

  const handleConfirm = async () => {
    setIsSubmitting(true)
    try {
      await breedingService.update(currentRow.id, { status: 'cancelled' })
      toast.success('已取消该育种记录')
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      toast.error((error as Error).message || '操作失败')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title='取消育种记录'
      desc={`确定取消 ${currentRow.queenName} × ${currentRow.kingName} 的记录吗？取消后不可恢复，如需重新配种请新建记录。`}
      destructive
      isLoading={isSubmitting}
      confirmText='确认取消记录'
      handleConfirm={handleConfirm}
    />
  )
}

/**
 * 删除记录（软删除）
 */
export function DeleteBreedingDialog({
  open,
  onOpenChange,
  currentRow,
  onSuccess,
}: ActionDialogProps) {
  const { isSubmitting, setIsSubmitting } = useSubmitting()

  const handleConfirm = async () => {
    setIsSubmitting(true)
    try {
      await breedingService.delete(currentRow.id)
      toast.success('育种记录已删除')
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      toast.error((error as Error).message || '删除失败')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title='删除育种记录'
      desc={`确定删除 ${currentRow.queenName} × ${currentRow.kingName}（${currentRow.matingDate}）的育种记录吗？`}
      destructive
      isLoading={isSubmitting}
      confirmText='删除'
      handleConfirm={handleConfirm}
    />
  )
}
