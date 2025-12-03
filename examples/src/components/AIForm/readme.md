Schema Form Engine - 产品需求与技术实现方案文档

版本号: V8.0 文档状态: 正式版 / 开发锁定更新时间: 2025-05-20 作者: 产品经理 (PM) & 系统架构师

第一部分：产品需求文档 (PRD)

1. 产品愿景 (Vision)

构建一套企业级、低代码、元数据驱动的动态表单引擎。通过将“表单结构设计”与“业务代码开发”分离，赋能非技术人员（运营/产品）在几分钟内完成复杂业务表单的搭建、发布与数据采集，彻底解决研发资源在简单表单开发上的浪费。

2. 核心用户角色 (Personas)

角色

场景

核心诉求

表单设计者 (研发/产品)

后台配置

需要灵活定义字段（含嵌套结构），自定义字段 Key 以对接后端，配置复杂的校验规则（正则/长度），并管理表单的发布元数据。

表单使用者 (运营/用户)

前台填写

需要流畅的填写体验，实时的错误提示，支持动态增删列表项，并在提交前能直观预览数据，防止填错。

系统管理员

数据治理

需要规范表单的归属（目标系统），统一管理配置 ID，确保数据结构标准化。

3. 功能需求详述 (Functional Requirements)

3.1 研发侧：可视化设计器 (Form Builder)

核心设计理念：所见即所得 (WYSIWYG) + 深度配置能力。

组件生态

基础类：单行文本、多行文本、数字输入。

选择类：下拉选择、单选框、多选框、开关。支持 可视化 Key-Value 选项编辑器（显示 Label，存储 Value）。

高级类：日期时间、滑块、评分。

布局类 (核心)：对象列表 (Array)。支持嵌套定义子字段，实现 [{}, {}] 结构的复杂录入。

画布与操作

拖拽/点击添加：组件自动追加到底部。

选中编辑：点击组件高亮，右侧面板加载对应属性。

层级导航：在编辑“对象列表”时，属性面板支持“进入子级配置”模式，避免无限嵌套 UI，保持界面清爽。

快捷操作：支持一键删除组件。

深度属性配置

字段标识 (Key)：完全开放编辑。默认为随机 ID，用户可修改为业务字段名（如 user_phone）。

校验规则：

必填开关。

正则预设库：下拉选择常用正则（手机/邮箱/身份证/URL/密码/IP等），选择后自动填充表达式和错误文案，支持二次修改。

自定义正则与错误提示。

输入限制：字符串支持 minLength/maxLength（显示字数统计），数值支持 min/max。

试运行 (Try Run)

在设计器顶部提供“试运行”按钮。

点击后，设计器变为模拟填写模式，完全复用渲染引擎逻辑，允许设计者在不发布的情况下测试交互和校验。

发布与元数据管理

前置校验：点击发布时，系统自动扫描所有字段，若存在 Key 为空 或 Key 重复（含嵌套层级），阻断发布并显示错误列表。

配置元数据：校验通过后弹出模态框，需填写：

目标系统（下拉：CRM/营销/客服）。

配置 ID 后缀（自动拼接：SYSTEM_Suffix）。

配置名称（50字内）。

配置描述（200字内）。

标签（多选）及 灰度开关。

3.2 运营侧：表单渲染引擎 (Form Runner)

核心设计理念：容错、引导、确认。

智能初始化 (Hydration)

加载 Schema 时，根据字段类型自动生成默认值（Array=[], Bool=false, Number=0），防止 UI 报错。

空状态处理：若未读取到配置，显示“暂无发布表单”的友好插画提示。

交互与校验

实时反馈：输入时/失焦时触发校验，错误信息显示在输入框下方。

深度递归渲染：完美支持多层嵌套的“对象列表”，每项均独立渲染子表单，支持动态添加/删除行。

输入阻断：对于配置了 maxLength 的字段，强制阻断超出长度的输入。

提交与预览

全量深度校验：点击提交时，递归检查所有层级字段。若有错，阻断提交。

数据预览 (Data Preview)：

校验通过后，弹出预览模态框。

可视化视图：只读展示填写的表单内容（Value 自动映射为 Label）。

JSON 视图：展示最终提交给后端的原始 JSON 数据结构。

用户需再次点击“确认提交”才真正入库。

4. 详细交互设计与按钮行为定义

4.1 设计器 (Builder) 交互矩阵

按钮/区域

触发行为

系统逻辑与反馈

业务价值

添加组件

点击左侧图标

1. 生成唯一默认ID。

2. fields 数组 push 新对象。

3. 自动选中新组件。

快速搭建骨架。

修改 Key

输入右侧 Key 框

1. 更新当前字段 id。

2. 同步更新 selectedFieldId 保证焦点不丢失。

3. 清除之前的校验错误提示。

对接后端数据结构的核心入口。

正则预设

选择下拉菜单

1. 获取预设的 pattern 和 message。

2. 覆盖当前字段的 validationRegex 和 errorMsg。

降低正则使用门槛，减少错误。

列表-添加子字段

点击子项类型

1. 在当前 Array 组件的 subFields 数组中追加新字段。

2. UI 刷新显示新子项。

定义复杂嵌套结构。

列表-编辑子字段

点击子项编辑图标

1. 进入专注模式。

2. 属性面板只显示该子字段的属性。

3. 显示“返回”按钮。

保持界面整洁，避免无限层级导致的混乱。

试运行

点击顶部按钮

1. 隐藏设计器 UI。

2. 挂载 FormRunner 组件，传入当前设计数据。

3. 设置 previewMode=true (禁用提交)。

缩短“设计-验证”闭环时间。

发布表单

点击保存图标

1. 遍历检查所有 Key 的唯一性和非空性。

2. 失败：顶部显示红色错误条。

3. 成功：打开元数据配置弹窗。

质量门禁，防止坏数据上线。

确认发布

点击弹窗确认

1. 拼接最终 ConfigID。

2. 写入 Firestore (/schemas/{formId})。

3. 提示成功。

完成上线流程。

4.2 渲染器 (Runner) 交互矩阵

按钮/区域

触发行为

系统逻辑与反馈

业务价值

列表-添加一项

点击底部虚线框

1. 根据 subFields 结构生成初始对象 (Hydration)。

2. 插入数据数组。

3. 渲染新的一行卡片。

支持不定长数据录入。

列表-删除

点击卡片右上角 X

1. 从数据数组中移除对应索引项。

2. UI 移除该卡片。

数据修正。

数据预览

点击底部按钮

1. 执行 validate()。

2. 若通过，打开模态框展示 formData。

提交前的最后检查，给予用户安全感。

确认提交

点击底部按钮

1. 执行 validate() (深度递归)。

2. 失败：阻断，并定位错误。

3. 成功：写入 Firestore (/submissions)，显示成功页。

核心业务闭环。

第二部分：技术实现方案 (Technical Specs)

1. 系统架构图

graph TD User[用户] --> Frontend[React SPA]

    subgraph Frontend
        Builder[Form Builder]
        Runner[Form Runner]
        Engine[Render Engine]
    end

    Builder -->|Generate| Schema[JSON Schema]
    Builder -->|Configure| Meta[Meta Data]

    Schema --> Engine
    Runner --> Engine

    Frontend -->|Read/Write| Firebase[Firestore DB]

    subgraph Firestore
        C_Schemas[Collection: schemas]
        C_Subs[Collection: submissions]
    end

    Schema & Meta --> C_Schemas
    Runner -->|Submit Data| C_Subs

2. 数据结构定义

2.1 JSON Schema (存储于 public/data/schemas/{formId})

我们使用标准的 JSON Schema 规范，并扩展 uiWidget 用于前端渲染提示。

{ "type": "object", "title": "GeneratedForm", "properties": { "user_name": { "type": "string", "title": "姓名", "uiWidget": "text", "minLength": 2, "maxLength": 10, "pattern": "^[\\u4e00-\\u9fa5]+$", "errorMessage": "请输入中文姓名" }, "contact_info": { "type": "array", "title": "联系方式", "uiWidget": "array", "items": { "type": "object", "properties": { "phone": { "type": "string", "title": "电话" }, "type": { "type": "string", "enum": ["home", "work"], "enumNames": ["家庭", "工作"] // 扩展字段：用于UI显示 } }, "required": ["phone"] } } }, "required": ["user_name"] }

2.2 元数据 Meta (同文档存储)

{ "configId": "CRM_survey_2024", "targetSystem": "CRM", "idSuffix": "survey_2024", "configName": "2024客户调研", "configDesc": "用于Q1季度...", "tags": ["调研", "高优"], "isCanary": false, "updatedAt": "Timestamp", "author": "uid_123" }

3. 核心算法与逻辑

3.1 递归渲染 (Recursive Rendering)

组件 DynamicInput 必须支持递归调用以渲染 array 类型。

输入：field (当前Schema节点), value (当前数据), path (数据路径 string, e.g. list.0.name).

逻辑：

若 type === 'array'：遍历 value 数组，为每个 item 创建容器，并根据 items.properties 递归调用 DynamicInput，传入新的路径 path + '.' + index + '.' + subKey。

若 type === 'string/number/...'：渲染对应的 Atom 组件 (Input, Select...)。

3.2 深度校验 (Deep Validation)

校验器不能只看第一层，必须“展平”数据或递归检查。

校验函数签名：validate(schema, formData) -> errorsMap

错误 Map 结构：键为路径，值为错误信息。

{ "user_name": "必填项", "contact_info.0.phone": "格式错误", // 精确到数组第0项的phone字段 "contact_info.2.type": "必填项" }

UI 响应：输入组件接收 errors 对象，根据自己的 path 查找是否有对应的错误信息并展示。

3.3 自动注水 (Auto-Hydration)

在 FormRunner 加载 Schema 后，立即执行初始化：

遍历 Schema properties。

array -> []

boolean -> false

string -> ""

目的：确保 React 组件始终是 Controlled Component，避免 undefined 错误。

4. 样式与视觉规范

布局：Tailwind CSS Grid/Flex。

容器：卡片式设计 (bg-white shadow rounded-xl)，区分层级。

颜色：

主色：Indigo-600 (按钮、激活态)。

辅助色：Gray-500 (次要文本)。

警示色：Red-500 (错误提示、删除)。

背景：Gray-50 (页面底色)。
