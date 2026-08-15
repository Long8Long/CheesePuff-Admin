/**
 * Breeding form schemas / 育种表单校验 schema
 */
import { z } from 'zod'

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '日期格式错误，应为 YYYY-MM-DD')

/**
 * 新建/编辑育种记录表单
 *
 * 数字字段（配种次数）用字符串接收，提交时转换为 number，
 * 与 cats 表单（price）处理方式一致，规避 coerce 与 RHF 泛型不兼容问题。
 */
export const breedingFormSchema = z
  .object({
    queenCatId: z.string().min(1, '请选择母猫'),
    kingCatId: z.string().min(1, '请选择公猫'),
    matingDate: dateSchema,
    matingCount: z
      .string()
      .min(1, '请填写配种次数')
      .refine(
        (v) => Number.isInteger(Number(v)) && Number(v) >= 1,
        '配种次数必须为不小于 1 的整数'
      ),
    dueDate: dateSchema,
    note: z.string().optional(),
  })
  .refine((d) => d.queenCatId !== d.kingCatId, {
    message: '母猫和公猫不能是同一只猫',
    path: ['kingCatId'],
  })

export type BreedingForm = z.infer<typeof breedingFormSchema>

/**
 * 确认妊娠表单（可修改预产期）
 */
export const confirmPregnantSchema = z.object({
  dueDate: dateSchema,
})

export type ConfirmPregnantForm = z.infer<typeof confirmPregnantSchema>

/**
 * 登记生产表单（实产日期 + 幼猫数必填）
 */
export const registerBirthSchema = z.object({
  birthDate: dateSchema,
  kittenCount: z
    .string()
    .min(1, '请填写幼猫数')
    .refine(
      (v) => Number.isInteger(Number(v)) && Number(v) >= 1,
      '幼猫数必须为不小于 1 的整数'
    ),
})

export type RegisterBirthForm = z.infer<typeof registerBirthSchema>
