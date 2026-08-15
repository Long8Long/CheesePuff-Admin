/**
 * Breeding display constants / 育种展示常量
 *
 * 状态选项、文案与颜色映射（自原 mock-data 迁移）
 */
import type { BreedingStatus } from '../models/breeding.types'

export const breedingStatuses: { label: string; value: BreedingStatus }[] = [
  { label: '配种中', value: 'mating' },
  { label: '妊娠中', value: 'pregnant' },
  { label: '已生产', value: 'born' },
  { label: '已取消', value: 'cancelled' },
]

export const statusLabelMap: Record<BreedingStatus, string> = {
  mating: '配种中',
  pregnant: '妊娠中',
  born: '已生产',
  cancelled: '已取消',
}

export const statusColorMap: Record<BreedingStatus, string> = {
  mating: 'bg-blue-100/30 text-blue-900 dark:text-blue-200 border-blue-200',
  pregnant: 'bg-pink-100/30 text-pink-900 dark:text-pink-200 border-pink-200',
  born: 'bg-green-100/30 text-green-900 dark:text-green-200 border-green-200',
  cancelled: 'bg-neutral-300/40 border-neutral-300',
}

/**
 * 状态可执行的操作（状态机，PRD §2.4）
 * born / cancelled 为终态；born 的生产信息仍可编辑
 */
export const canConfirmPregnant = (status: BreedingStatus) =>
  status === 'mating'
export const canRegisterBirth = (status: BreedingStatus) =>
  status === 'mating' || status === 'pregnant'
export const canCancel = (status: BreedingStatus) =>
  status === 'mating' || status === 'pregnant'

/**
 * 猫孕期约 63 天：预产期默认 = 配种日期 + 63 天
 */
export const PREGNANCY_DAYS = 63
