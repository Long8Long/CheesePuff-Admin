/**
 * Breeding API Service / 育种 API 服务
 *
 * Breeding-related API calls for v1 admin endpoints
 * v1 管理端育种相关 API 调用
 */

import api from '@/lib/api'
import type {
  BreedingRecord,
  BreedingRecordCreate,
  BreedingRecordUpdate,
  BreedingStats,
  GetBreedingRecordsParams,
  PaginatedBreedingResponse,
} from '../models/breeding.types'

// ============================================
// API Service Functions / API 服务函数
// ============================================

/**
 * Breeding Service / 育种管理服务
 */
export const breedingService = {
  /**
   * Get breeding records list / 获取育种记录列表
   * GET /api/v1/admin/breeding-records
   */
  getList: async (
    params: GetBreedingRecordsParams
  ): Promise<PaginatedBreedingResponse> => {
    const { data } = await api.get<PaginatedBreedingResponse>(
      '/api/v1/admin/breeding-records',
      { params }
    )
    return data
  },

  /**
   * Get breeding overview stats / 获取育种概览统计
   * GET /api/v1/admin/breeding-records/stats
   */
  getStats: async (): Promise<BreedingStats> => {
    const { data } = await api.get<BreedingStats>(
      '/api/v1/admin/breeding-records/stats'
    )
    return data
  },

  /**
   * Get breeding record by ID / 根据 ID 获取育种记录
   * GET /api/v1/admin/breeding-records/:id
   */
  getById: async (id: string): Promise<BreedingRecord> => {
    const { data } = await api.get<BreedingRecord>(
      `/api/v1/admin/breeding-records/${id}`
    )
    return data
  },

  /**
   * Create a breeding record / 创建育种记录（初始状态 mating）
   * POST /api/v1/admin/breeding-records
   */
  create: async (data: BreedingRecordCreate): Promise<BreedingRecord> => {
    const { data: responseData } = await api.post<BreedingRecord>(
      '/api/v1/admin/breeding-records',
      data
    )
    return responseData
  },

  /**
   * Update a breeding record / 更新育种记录（含状态流转）
   * PATCH /api/v1/admin/breeding-records/:id
   */
  update: async (
    id: string,
    data: BreedingRecordUpdate
  ): Promise<BreedingRecord> => {
    const { data: responseData } = await api.patch<BreedingRecord>(
      `/api/v1/admin/breeding-records/${id}`,
      data
    )
    return responseData
  },

  /**
   * Delete a breeding record / 删除育种记录（软删除）
   * DELETE /api/v1/admin/breeding-records/:id
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/admin/breeding-records/${id}`)
  },
}
