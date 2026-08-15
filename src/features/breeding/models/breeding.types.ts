/**
 * Breeding Models / 育种模型
 *
 * Core breeding record types used across the breeding feature
 * 育种功能使用的核心类型定义（对应后端 /api/v1/admin/breeding-records）
 */

/**
 * 育种记录状态 / Breeding record status
 *
 * 状态机: mating → pregnant → born；mating/pregnant → cancelled
 * born / cancelled 为终态（born 的生产信息仍可编辑）
 */
export type BreedingStatus = 'mating' | 'pregnant' | 'born' | 'cancelled'

/**
 * 育种记录实体 / Breeding record entity
 *
 * queenName / kingName 为后端冗余字段，避免前端逐条查询猫名
 */
export interface BreedingRecord {
  id: string
  queenCatId: string
  queenName: string | null
  kingCatId: string
  kingName: string | null
  /** 配种日期（本窝首次），YYYY-MM-DD */
  matingDate: string
  /** 本窝配种次数（≥1） */
  matingCount: number
  /** 预产期 */
  dueDate: string | null
  /** 实产日期 */
  birthDate: string | null
  /** 幼猫数 */
  kittenCount: number | null
  status: BreedingStatus
  note: string | null
  createdAt?: string
  updatedAt?: string
}

/**
 * 育种概览统计 / Breeding overview stats
 *
 * 口径见 PRD §2.3：在册种猫 = 全部未删除猫咪数
 */
export interface BreedingStats {
  breedingCats: number
  newbornKittensThisYear: number
  pregnantQueens: number
  totalRecords: number
}

/**
 * 列表查询参数 / List query params
 */
export interface GetBreedingRecordsParams {
  page?: number
  pageSize?: number
  status?: string
  year?: number
}

/**
 * 创建参数 / Create payload
 */
export interface BreedingRecordCreate {
  queenCatId: string
  kingCatId: string
  matingDate: string
  matingCount?: number
  dueDate?: string | null
  note?: string | null
}

/**
 * 更新参数（部分更新 + 状态流转）/ Update payload
 */
export interface BreedingRecordUpdate {
  queenCatId?: string
  kingCatId?: string
  matingDate?: string
  matingCount?: number
  dueDate?: string | null
  birthDate?: string | null
  kittenCount?: number | null
  status?: BreedingStatus
  note?: string | null
}

/**
 * 分页信息 / Pagination info
 */
export interface BreedingPagination {
  page: number
  pageSize: number
  total: number
  pages: number
}

export interface PaginatedBreedingResponse {
  breedingRecords: BreedingRecord[]
  pagination: BreedingPagination
}
