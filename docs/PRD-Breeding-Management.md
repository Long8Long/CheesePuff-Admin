# 育种管理动态渲染 PRD 与开发文档
# Breeding Management - Dynamic Rendering PRD & Dev Spec

**Document Version**: 1.1（决策已确认，待开发）
**Date**: 2026-08-14
**Author**: Along + ZCode
**涉及项目**: CheesePuff-Admin（前端）、CheesePuff-Backend（后端）

---

## 1. 背景与现状

### 1.1 现状

育种管理页面（`/breeding`）目前是纯静态演示页：

- 代码位置：`src/features/breeding/`
  - `index.tsx`：页面骨架，挂载 `BreedingCards` + `BreedingRecordsTable`
  - `components/breeding-cards.tsx`：4 个概览卡片，读 mock 常量
  - `components/breeding-records-table.tsx`：记录表格 + 状态筛选（客户端过滤），读 mock 数组
  - `components/breeding-kanban.tsx`：三列看板组件**已写好但未在页面挂载**
  - `data/mock-data.ts`：全部演示数据
- 无 service 层、无类型模型、无 react-query 接入

### 1.2 相关文档现状

- `docs/DEMO-PAGES-PRD.md`：仅覆盖"演示页"阶段的需求，明确说明该页无 service
- `docs/plan-guest-mode.md` 4.5 节：因育种页无 service，游客模式暂未处理；接入真实 API 后需要补 mock 路由
- **不存在**接入后端的 PRD / 开发文档（本文档补齐）
- 后端 `CheesePuff-Backend`（FastAPI）目前**没有育种模块**，现有模块：`ai / auth / cats / configs / stores / uploads / users`

### 1.3 目标

将育种管理页从 mock 演示页升级为可用的业务功能：育种记录全生命周期管理（配种 → 妊娠 → 生产），数据落库、多人共享、实时同步。

---

## 2. 需求范围（PRD）

### 2.1 目标用户

店长 / 猫舍管理员（与猫咪管理一致，需登录 Admin）。

### 2.2 功能分期

#### P0（本期必做）

| # | 功能 | 说明 |
|---|------|------|
| 1 | 育种记录列表 | 从后端分页拉取，支持状态筛选（全部/配种中/妊娠中/已生产/已取消）、按配种日期排序 |
| 2 | 新建配种记录 | 选择母猫、公猫（系统内猫咪），填配种日期、预产期（选填）、备注 |
| 3 | 状态流转操作 | 确认妊娠（mating→pregnant，可改预产期）、登记生产（→born，必填实产日期+幼猫数）、取消记录（→cancelled） |
| 4 | 编辑 / 删除 | 编辑记录基础字段；删除为软删 |
| 5 | 概览卡片动态化 | 4 个指标实时统计（口径见 2.3） |
| 6 | 加载 / 空 / 错误状态 | 骨架屏或 spinner、空态文案、错误重试 |
| 7 | 流程看板 | 挂载已有 `breeding-kanban.tsx`，三列 = 配种中 / 妊娠中 / 育儿期（born 且幼猫未断奶），支持列内卡片点击进入编辑 |

#### P1（本期尽量做）

| # | 功能 | 说明 |
|---|------|------|
| 8 | 游客模式适配 | mock adapter 补 `breeding-records` 路由，演示数据可增删改 |

#### 不做（明确排除）

- 幼猫档案级联创建：本期登记生产只记数量，不自动生成猫咪档案（P2 可考虑）
- 外部借配猫：本期公猫/母猫必须为系统内猫咪（P2 支持标记外部猫）
- 育种提醒 / 推送（预产期临近提醒等）
- 小程序端（CheesePuff-Frontend）展示育种信息：小程序仅展示在售猫咪，育种为内部管理数据，不对外

### 2.3 概览卡片指标口径

| 卡片 | 口径 | 推荐实现 |
|------|------|----------|
| 在册种猫 | 系统内全部未删除猫咪数。不设种猫资格限制，所有猫均视为种猫；后续如需精确口径，再改为按记录参与猫去重 | stats 接口 |
| 本年新生幼猫 | 当前自然年内状态为 born 的记录 `kittenCount` 之和 | stats 接口 |
| 待产母猫 | 状态为 pregnant 的记录数 | stats 接口 |
| 配种记录 | 全部未删除记录总数 | stats 接口 |

> 口径由后端 stats 接口统一计算，前端只渲染，避免前端全量拉取推导。

### 2.4 状态机与业务规则

```
mating（配种中）──确认妊娠──> pregnant（妊娠中）──登记生产──> born（已生产）
   │                              │
   └────────── 取消 ──────────────┴────> cancelled（已取消）
```

规则：

1. 新建记录初始状态为 `mating`；`dueDate` 建议自动 = 配种日期 + 63 天（猫孕期约 9 周），允许手动修改
2. 确认妊娠：可同时修改 `dueDate`
3. 登记生产：必填 `birthDate`、`kittenCount`（≥1），状态置为 `born`
4. `born` 为终态：生产信息仍可编辑（改日期/数量），状态不可回退
5. `cancelled` 为终态：不可重新激活，如重新配种请新建记录
6. 同一母猫允许同时存在多条进行中记录（复配场景，不做提示拦截）
7. 每条记录带 `matingCount`（本窝配种次数，整数，默认 1，最小 1），复配时可编辑
8. 母猫/公猫不能是同一只猫（后端校验 422）

### 2.5 交互与 UI 要求

- 表格列沿用现状：母猫（名字 + 小字 ID）、公猫（名字 + 小字 ID）、配种日期、配种次数（并入配种日期列展示，如 `2026-06-10 ×2`）、预产期、实产日期（空显 `-`）、幼猫数（空显 `-`）、状态徽章、**新增操作列**
- 操作列按状态动态显示：确认妊娠（mating）/ 登记生产（pregnant）/ 编辑 / 取消 / 删除
- 状态筛选保留现有按钮组样式，切换时重新拉取（服务端过滤）
- 日期展示 `YYYY-MM-DD`
- 概览卡片：加载中显示 `-`，失败可重试，不影响下方表格

### 2.6 非功能需求

- 权限：与 `/admin/cats` 相同的管理员鉴权
- 游客模式下页面可用（P1，走 mock）
- 响应式：与现有页面一致（卡片 4/2/1 列栅格，表格横向滚动）

---

## 3. 后端设计（CheesePuff-Backend）

新建 `app/modules/breeding/`，完全参照 cats 模块结构（`models.py / daos.py / services.py / schemas/{admin_schema}.py / api/admin_api.py`）。

### 3.1 前置依赖：cats 表新增 gender 字段

cats 模型目前没有性别字段，无法区分母猫/公猫候选。需在 `cats` 模块增加：

- `gender`: `String(10)`，可选值 `male / female / unknown`，默认 `unknown`，可空（兼容存量数据）
- 品种枚举接口风格不变；如需性别选项，可加 `GET /api/v1/public/configs/enums/genders`（或前端写死三值，**推荐前端写死**，减少接口）
- Admin 猫咪编辑表单同步补充该字段

### 3.2 数据模型 `BreedingRecord`

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String(36) PK | UUID |
| queen_cat_id | String(36) FK cats.id | 母猫 |
| king_cat_id | String(36) FK cats.id | 公猫 |
| mating_date | Date, required | 配种日期（本窝首次配种日期） |
| mating_count | Integer, default 1 | 本窝配种次数（≥1） |
| due_date | Date, nullable | 预产期 |
| birth_date | Date, nullable | 实产日期 |
| kitten_count | Integer, nullable | 幼猫数 |
| status | String(20), default 'mating' | mating / pregnant / born / cancelled |
| note | Text, nullable | 备注 |
| is_deleted | Boolean, default False | 软删 |
| created_at / updated_at | DateTime | 同 cats |

响应中冗余 `queen_name / king_name`（join 查询返回），避免前端逐条再查猫名。

### 3.3 API 设计（统一 ApiResponse 信封，管理员鉴权）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/v1/admin/breeding-records` | 分页列表。Query：`page`（默认1）、`page_size`（默认20，max100）、`status`、`year`（按配种日期年份过滤，选填） |
| GET | `/api/v1/admin/breeding-records/stats` | 概览统计（§2.3 四指标）。**注意注册在 `/{record_id}` 之前**避免路径冲突 |
| GET | `/api/v1/admin/breeding-records/{record_id}` | 详情 |
| POST | `/api/v1/admin/breeding-records` | 创建。Body：`queen_cat_id`、`king_cat_id`、`mating_date` 必填；`mating_count`（默认 1）、`due_date`、`note` 选填。201 |
| PATCH | `/api/v1/admin/breeding-records/{record_id}` | 部分更新 + 状态流转。后端校验状态机（非法流转返回 422/400），登记生产时校验 `birth_date + kitten_count` 必填 |
| DELETE | `/api/v1/admin/breeding-records/{record_id}` | 软删 |

列表响应 `data` 结构（对齐 cats 的 `{ cats, pagination }` 风格）：

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "breeding_records": [
      {
        "id": "uuid",
        "queen_cat_id": "uuid", "queen_name": "咪咪",
        "king_cat_id": "uuid", "king_name": "小白",
        "mating_date": "2026-06-10",
        "mating_count": 2,
        "due_date": "2026-08-12",
        "birth_date": null,
        "kitten_count": null,
        "status": "mating",
        "note": null,
        "created_at": "2026-06-10T08:00:00Z",
        "updated_at": "2026-06-10T08:00:00Z"
      }
    ],
    "pagination": { "page": 1, "page_size": 20, "total": 28, "pages": 2 }
  }
}
```

stats 响应 `data`：

```json
{
  "breeding_cats": 18,
  "newborn_kittens_this_year": 34,
  "pregnant_queens": 6,
  "total_records": 28
}
```

### 3.4 后端测试

参照 `app/tests/test_cats_admin_api.py`：CRUD、状态机非法流转、分页/筛选、stats 口径、软删后不可见。

---

## 4. 前端开发方案（CheesePuff-Admin）

严格遵循 `docs/API-SERVICE-PATTERNS.md`（拦截器已自动解包 `data` 并做 snake_case↔camelCase 双向转换，service 直接写 camelCase 泛型）。

### 4.1 目录结构（参照 cats feature）

```
src/features/breeding/
├── index.tsx                          # 挂载 Cards / Table（P1: + Kanban）
├── models/
│   └── breeding.types.ts              # BreedingRecord、BreedingStatus、GetBreedingRecordsParams、Stats
├── services/
│   └── breeding.service.ts            # getList / getStats / getById / create / update / delete
├── data/
│   └── schema.ts                      # zod 表单校验（创建/编辑/生产登记三套 schema）
└── components/
    ├── breeding-cards.tsx             # useQuery(['breeding-stats'])，加载态显示 '-'
    ├── breeding-records-table.tsx     # 重构：TanStack Table + useQuery + 服务端分页筛选 + 操作列
    ├── breeding-provider.tsx          # dialog 状态上下文（create/edit/confirm-pregnant/register-birth/cancel/delete）
    ├── breeding-mutate-dialog.tsx     # 新建/编辑表单（含母猫/公猫选择器、日期、配种次数）
    ├── breeding-action-dialogs.tsx    # 确认妊娠 / 登记生产 / 取消 / 删除
    ├── breeding-kanban.tsx            # P1 挂载，数据源同列表接口（status 过滤）
    └── data-table-row-actions.tsx     # 按状态渲染操作项
```

删除 `data/mock-data.ts`（状态枚举、颜色映射迁入 `models` / 组件内）。

### 4.2 数据获取（react-query）

```typescript
// 列表
useQuery({
  queryKey: ['breeding-records', page, pageSize, statusFilter],
  queryFn: () => breedingService.getList({ page, pageSize, status: statusFilter }),
})
// 统计卡片
useQuery({ queryKey: ['breeding-stats'], queryFn: breedingService.getStats })
```

- 写操作成功后 `queryClient.invalidateQueries({ queryKey: ['breeding-records'] })` 与 `['breeding-stats']`
- 状态筛选变化重置到第 1 页

### 4.3 猫咪选择器

复用现有 cats 数据：`useQuery(['cats', …])` 拉取后按 `gender` 过滤候选（母猫选择器只列 female，公猫只列 male；`unknown` 两边都显示）。交互参照现有 `breed-combobox.tsx` 的 Combobox 模式。

### 4.4 游客模式（P1）

在 `src/lib/mock/` 的 mock-db 中生成演示育种记录，mock adapter 增加 `/admin/breeding-records`（含 stats 与 PATCH 状态流转）路由，行为对齐 plan-guest-mode.md。

### 4.5 状态展示映射

```typescript
const statusLabel = { mating: '配种中', pregnant: '妊娠中', born: '已生产', cancelled: '已取消' }
```

颜色映射沿用 mock-data 中的 `statusColorMap`。

---

## 5. 实施计划

| 阶段 | 内容 | 依赖 |
|------|------|------|
| 1 | 后端：cats 加 gender + 育种表迁移 + breeding 模块 CRUD/stats + 测试 | 无 |
| 2 | Admin：service/types/provider + 表格接入（列表/筛选/分页）+ 卡片 stats | 阶段1 |
| 3 | Admin：CRUD 弹窗（新建/编辑/确认妊娠/登记生产/取消/删除）+ 猫咪选择器 + 看板挂载 | 阶段2 |
| 4 | 游客模式 mock + 猫咪表单补 gender 字段 | 阶段3 |

阶段 2-3 可在阶段 1 提供接口文档（或先出 Apifox mock）后并行。

---

## 6. 测试与验收标准

### 6.1 验收清单（Admin 页面）

- [ ] 列表展示后端数据，分页、状态筛选、排序正确
- [ ] 新建配种记录：选猫（按性别过滤）、预产期默认 +63 天、保存成功后列表与卡片即时刷新
- [ ] 确认妊娠 / 登记生产 / 取消：状态徽章正确流转；非法操作入口不出现
- [ ] 登记生产未填实产日期或幼猫数时前端拦截，后端同样校验
- [ ] 编辑、删除（软删后列表不再出现）正常
- [ ] 概览卡片四指标与手工统计一致；加载显示 `-`，失败可重试
- [ ] 配种次数默认 1，可编辑，列表以 `日期 ×N` 形式展示
- [ ] 同一母猫可新建多条进行中记录（复配），无拦截
- [ ] 看板三列数据与列表一致，卡片可点击进入编辑
- [ ] 列表空态 / 错误态 / 加载态正常
- [ ] 游客模式（若做 P1）：演示数据可完整走通状态流转

### 6.2 回归

- [ ] 猫咪管理列表/编辑不受 gender 字段影响（存量猫 gender 为 unknown）
- [ ] 登录鉴权、游客模式入口行为不变

---

## 7. 已确认决策（2026-08-14 审阅）

| # | 问题 | 决策 |
|---|------|------|
| 1 | "在册种猫"口径 | 不设种猫资格限制，所有猫均视为种猫，指标 = 系统未删除猫咪总数；后续需要再收紧口径 |
| 2 | cats 加 `gender` 字段 | 确认增加，`male / female / unknown`，默认 `unknown`，兼容存量数据 |
| 3 | 同一母猫复配 | 允许，不做拦截；记录增加 `matingCount` 字段记录本窝配种次数 |
| 4 | 看板 | 本期挂载（已列入 P0） |
| 5 | 登记生产 | 只记录幼猫数量，不级联创建猫咪档案 |
| 6 | 统计实现 | 独立 stats 接口 |
