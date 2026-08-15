/* eslint-disable react-refresh/only-export-components */

import React from 'react'
import useDialogState from '@/hooks/use-dialog-state'
import type { BreedingRecord } from '../models/breeding.types'

type BreedingDialogType =
  | 'create'
  | 'edit'
  | 'confirm-pregnant'
  | 'register-birth'
  | 'cancel'
  | 'delete'

type BreedingView = 'workbench' | 'records'

type BreedingContextType = {
  open: BreedingDialogType | null
  setOpen: (str: BreedingDialogType | null) => void
  currentRow: BreedingRecord | null
  setCurrentRow: React.Dispatch<React.SetStateAction<BreedingRecord | null>>
  /** 页面主视图：工作台 / 全部记录（供“查看更多”跨 Tab 跳转） */
  view: BreedingView
  setView: (view: BreedingView) => void
  /** 全部记录的状态筛选（'all' | BreedingStatus），供工作台联动设置 */
  statusFilter: string
  setStatusFilter: (status: string) => void
}

const BreedingContext = React.createContext<BreedingContextType | null>(null)

export function BreedingProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [open, setOpen] = useDialogState<BreedingDialogType>(null)
  const [currentRow, setCurrentRow] = React.useState<BreedingRecord | null>(
    null
  )
  const [view, setView] = React.useState<BreedingView>('workbench')
  const [statusFilter, setStatusFilter] = React.useState<string>('all')

  return (
    <BreedingContext
      value={{
        open,
        setOpen,
        currentRow,
        setCurrentRow,
        view,
        setView,
        statusFilter,
        setStatusFilter,
      }}
    >
      {children}
    </BreedingContext>
  )
}

export const useBreeding = () => {
  const breedingContext = React.useContext(BreedingContext)
  if (!breedingContext) {
    throw new Error('useBreeding has to be used within <BreedingProvider>')
  }
  return breedingContext
}
