import { useQueryClient } from '@tanstack/react-query'
import { useBreeding } from './breeding-provider'
import { BreedingMutateDialog } from './breeding-mutate-dialog'
import {
  CancelBreedingDialog,
  ConfirmPregnantDialog,
  DeleteBreedingDialog,
  RegisterBirthDialog,
} from './breeding-action-dialogs'

export function BreedingDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useBreeding()
  const queryClient = useQueryClient()

  const handleSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['breeding-records'] })
    queryClient.invalidateQueries({ queryKey: ['breeding-stats'] })
  }

  const closeRowDialog = () => {
    setOpen('edit')
    setTimeout(() => {
      setCurrentRow(null)
    }, 500)
  }

  return (
    <>
      <BreedingMutateDialog
        key='breeding-create'
        open={open === 'create'}
        onOpenChange={() => setOpen('create')}
        onSuccess={handleSuccess}
      />

      {currentRow && (
        <>
          <BreedingMutateDialog
            key={`breeding-edit-${currentRow.id}`}
            open={open === 'edit'}
            onOpenChange={closeRowDialog}
            currentRow={currentRow}
            onSuccess={handleSuccess}
          />

          <ConfirmPregnantDialog
            key={`breeding-pregnant-${currentRow.id}`}
            open={open === 'confirm-pregnant'}
            onOpenChange={closeRowDialog}
            currentRow={currentRow}
            onSuccess={handleSuccess}
          />

          <RegisterBirthDialog
            key={`breeding-birth-${currentRow.id}`}
            open={open === 'register-birth'}
            onOpenChange={closeRowDialog}
            currentRow={currentRow}
            onSuccess={handleSuccess}
          />

          <CancelBreedingDialog
            key={`breeding-cancel-${currentRow.id}`}
            open={open === 'cancel'}
            onOpenChange={closeRowDialog}
            currentRow={currentRow}
            onSuccess={handleSuccess}
          />

          <DeleteBreedingDialog
            key={`breeding-delete-${currentRow.id}`}
            open={open === 'delete'}
            onOpenChange={closeRowDialog}
            currentRow={currentRow}
            onSuccess={handleSuccess}
          />
        </>
      )}
    </>
  )
}
