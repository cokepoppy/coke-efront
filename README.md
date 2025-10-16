私募运营系统（MVP）

概述
- 前端：Vite + React（`client/`），对齐 doc 里的主要模块（基金、LP、项目管线、估值、资本调用、分配等）。
- 后端：Express + MySQL（`server/`），提供 REST API，含初始化 schema 与示例数据。
- 数据库：MySQL 8（Docker 编排）。

本地开发（推荐：DB 用 Docker，后端本地）
1) 只运行数据库容器
   - 停掉容器内后端（若已运行）：`docker compose stop server && docker compose rm -f server`
   - 仅启动数据库：`docker compose up -d db`（宿主机暴露 `127.0.0.1:3310`）
2) 配置并启动后端（本机 Node）
   - `cp server/.env.example server/.env`（示例已默认指向 `127.0.0.1:3310`）
   - `cd server && npm i`
   - 首次初始化：`npm run init` → 可选：`npm run seed`
   - 开发启动（热重载）：`npm run dev`（监听 `http://localhost:3001/api`）
3) 启动前端
   - `cd client && npm i && npm run dev` → 打开 `http://localhost:5173`
   - 前端默认调用 `http://localhost:3001/api`，如需自定义：设置环境 `VITE_API_BASE`

快速开始（推荐 Docker）
1) 启动数据库与后端
   - 在仓库根目录执行：`docker compose up -d --build`
   - 首次启动会自动：建库表（schema.sql）+ 写入样例数据（seed.sql）。
   - 后端监听：`http://localhost:3001/api`（`/health` 可探活）。

2) 启动前端
   - 进入 `client/`，执行：`npm i && npm run dev`
   - 打开浏览器访问：`http://localhost:5173`
   - 如需自定义后端地址，可在前端设置 `VITE_API_BASE`（见 `client/src/api.js`）。

主要 API（节选）
- `GET /api/summary` 概览统计
- 基金：`GET/POST/PUT/DELETE /api/funds`
- 管线：`GET/POST/PUT/DELETE /api/deals`
- LP：`GET/POST/PUT/DELETE /api/lps`
- 估值：`GET/POST/PUT/DELETE /api/valuations`
- 资本调用：`GET/POST/DELETE /api/capital-calls`
- 分配：`GET/POST/DELETE /api/distributions`

前端页面（对齐 doc）
- 概览、基金、项目管线、LP 管理、估值
- 资本调用、分配（新增）
- 绩效、报表/Portal、工作流、权限、VDR、审计、对接、设置（占位页，可逐步落地）

本地开发（不使用 Docker）
1) MySQL 自行准备数据库，并创建 `.env`（可参考 `server/.env.example`）。
2) 后端
   - 进入 `server/`：`npm i`
   - 初始化：`npm run init && npm run seed`
   - 开发启动：`npm run dev`（默认 `:3001`）
3) 前端
   - 进入 `client/`：`npm i && npm run dev`

后续可拓展
- Capital Call 分摊明细（按 LP 承诺比例生成）、PDF 通知与审批流
- Distribution 结算/税务口径、回单对账
- 文档库签名 URL/下载水印、审计日志、权限 RLS/ABAC
- 银行/托管/ERP 等数据对接
