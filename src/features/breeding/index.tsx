import { LayoutDashboard, Table2 } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BreedingCards } from './components/breeding-cards'
import { BreedingWorkbench } from './components/breeding-workbench'
import { BreedingRecordsTable } from './components/breeding-records-table'
import { BreedingDialogs } from './components/breeding-dialogs'
import { BreedingPrimaryButtons } from './components/breeding-primary-buttons'
import { BreedingProvider, useBreeding } from './components/breeding-provider'

export function BreedingContent() {
  const { view, setView } = useBreeding()

  return (
    <BreedingProvider>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>育种管理</h2>
            <p className='text-muted-foreground'>
              管理猫咪育种记录和流程
            </p>
          </div>
          <BreedingPrimaryButtons />
        </div>

        <BreedingCards />

        <Tabs
          value={view}
          onValueChange={(v) => setView(v as 'workbench' | 'records')}
          className='flex flex-1 flex-col gap-4'
        >
          <TabsList className='w-fit'>
            <TabsTrigger value='workbench'>
              <LayoutDashboard className='h-4 w-4' />
              工作台
            </TabsTrigger>
            <TabsTrigger value='records'>
              <Table2 className='h-4 w-4' />
              全部记录
            </TabsTrigger>
          </TabsList>
          <TabsContent value='workbench' className='mt-0 flex-1'>
            <BreedingWorkbench />
          </TabsContent>
          <TabsContent value='records' className='mt-0 flex-1'>
            <BreedingRecordsTable />
          </TabsContent>
        </Tabs>
      </Main>

      <BreedingDialogs />
    </BreedingProvider>
  )
}

export function Breeding() {
  return (
    <BreedingProvider>
      <BreedingContent />
    </BreedingProvider>
  )
}
