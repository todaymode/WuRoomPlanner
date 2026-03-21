# API集成指南

<cite>
**本文档引用的文件**
- [geminiApi.js](file://src/services/geminiApi.js)
- [ImageUploader.jsx](file://src/components/ImageUploader.jsx)
- [MaterialSelector.jsx](file://src/components/MaterialSelector.jsx)
- [StructureSelector.jsx](file://src/components/StructureSelector.jsx)
- [OverlayCanvas.jsx](file://src/components/OverlayCanvas.jsx)
- [JsonViewer.jsx](file://src/components/JsonViewer.jsx)
- [ResultPanel.jsx](file://src/components/ResultPanel.jsx)
- [AppContext.jsx](file://src/context/AppContext.jsx)
- [materials.js](file://src/data/materials.js)
- [BananaSubmit.jsx](file://src/components/BananaSubmit.jsx)
- [package.json](file://package.json)
- [Readme.txt](file://Readme.txt)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构概览](#架构概览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考虑](#性能考虑)
8. [故障排除指南](#故障排除指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介

WuRoomPlanner是一个基于React的AI室内设计工具，集成了Google Gemini AI API来实现房间结构分析和材质识别功能。该系统通过AI分析房间照片，提取多边形边界坐标，识别材料属性，并支持用户自定义材质参考。

本指南详细说明了Gemini AI API的集成方式、请求参数配置、响应数据处理、错误处理机制和重试策略，以及认证配置、请求头设置和数据格式转换等关键技术细节。

## 项目结构

项目采用React + Vite的现代前端架构，主要分为以下几个层次：

```mermaid
graph TB
subgraph "界面层"
UI[用户界面组件]
Canvas[画布渲染]
Viewer[JSON查看器]
end
subgraph "业务逻辑层"
Context[应用上下文]
Services[服务层]
end
subgraph "数据层"
Materials[材质数据]
Config[配置信息]
end
subgraph "外部API"
Gemini[Gemini AI API]
Banana[Banana2服务]
end
UI --> Context
Canvas --> Context
Viewer --> Context
Context --> Services
Services --> Gemini
Services --> Banana
Materials --> Context
```

**图表来源**
- [ImageUploader.jsx:1-192](file://src/components/ImageUploader.jsx#L1-L192)
- [AppContext.jsx:1-140](file://src/context/AppContext.jsx#L1-L140)
- [geminiApi.js:1-106](file://src/services/geminiApi.js#L1-L106)

**章节来源**
- [package.json:1-23](file://package.json#L1-L23)
- [Readme.txt:1-499](file://Readme.txt#L1-L499)

## 核心组件

### Gemini API服务层

Gemini API服务层是整个系统的核心，负责与Google Gemini AI进行通信：

```mermaid
classDiagram
class GeminiAPIService {
+string API_ENDPOINT
+string ROOM_ANALYSIS_PROMPT
+string MATERIAL_ANALYSIS_PROMPT
+extractJSON(text) string
+callGeminiAPI(apiKey, prompt, base64Data, mimeType) Promise~Object~
+analyzeRoomStructure(apiKey, base64Data, mimeType) Promise~Object~
+analyzeMaterial(apiKey, base64Data, mimeType) Promise~Object~
}
class APIServiceMethods {
+generateContent() Promise~Response~
+validateResponse() boolean
+parseJSON() Object
}
GeminiAPIService --> APIServiceMethods : "使用"
```

**图表来源**
- [geminiApi.js:1-106](file://src/services/geminiApi.js#L1-L106)

### 应用状态管理

应用使用Redux风格的状态管理模式，通过useReducer管理全局状态：

```mermaid
stateDiagram-v2
[*] --> 初始化
初始化 --> 空闲 : 初始状态
空闲 --> 图片上传 : 用户上传图片
图片上传 --> 分析中 : 调用Gemini API
分析中 --> 成功 : API返回有效数据
分析中 --> 错误 : API调用失败
成功 --> 交互模式 : 解锁用户交互
错误 --> 空闲 : 显示错误信息
交互模式 --> 材质选择 : 用户选择材质
交互模式 --> 结构选择 : 用户选择结构
材质选择 --> 合并中 : 合并材质到结构
结构选择 --> 合并中 : 合并材质到结构
合并中 --> 完成 : 合并成功
完成 --> 空闲 : 重置状态
```

**图表来源**
- [AppContext.jsx:22-121](file://src/context/AppContext.jsx#L22-L121)

**章节来源**
- [geminiApi.js:1-106](file://src/services/geminiApi.js#L1-L106)
- [AppContext.jsx:1-140](file://src/context/AppContext.jsx#L1-L140)

## 架构概览

系统采用分层架构设计，确保关注点分离和模块化：

```mermaid
graph TB
subgraph "用户界面层"
Upload[ImageUploader]
Structure[StructureSelector]
Material[MaterialSelector]
Canvas[OverlayCanvas]
JSON[JsonViewer]
Result[ResultPanel]
Submit[BananaSubmit]
end
subgraph "状态管理层"
Context[AppContext]
Reducer[appReducer]
end
subgraph "服务层"
Gemini[geminiApi]
MaterialService[Material Analysis]
RoomService[Room Structure Analysis]
end
subgraph "数据层"
Materials[defaultMaterials]
Colors[boxColors]
end
subgraph "外部服务"
GeminiAPI[Gemini AI API]
BananaAPI[Banana2 Service]
end
Upload --> Context
Structure --> Context
Material --> Context
Canvas --> Context
JSON --> Context
Result --> Context
Submit --> Context
Context --> Reducer
Reducer --> Gemini
Gemini --> MaterialService
Gemini --> RoomService
MaterialService --> GeminiAPI
RoomService --> GeminiAPI
Materials --> Material
Colors --> Canvas
Colors --> Structure
```

**图表来源**
- [ImageUploader.jsx:1-192](file://src/components/ImageUploader.jsx#L1-L192)
- [AppContext.jsx:1-140](file://src/context/AppContext.jsx#L1-L140)
- [geminiApi.js:1-106](file://src/services/geminiApi.js#L1-L106)

## 详细组件分析

### 房间结构分析组件

ImageUploader组件负责处理房间图片上传和结构分析：

```mermaid
sequenceDiagram
participant User as 用户
participant UI as ImageUploader
participant Context as AppContext
participant Service as GeminiAPI
participant Gemini as Gemini AI
User->>UI : 上传房间图片
UI->>Context : SET_BASE64_IMAGE
User->>UI : 点击分析按钮
UI->>Context : SET_ANALYSIS_STATUS
UI->>Service : analyzeRoomStructure()
Service->>Gemini : POST /generateContent
Gemini-->>Service : 返回JSON数据
Service-->>UI : 解析后的结构数据
UI->>Context : SET_SCENE_DATA
Context-->>UI : 更新状态
UI-->>User : 显示分析结果
```

**图表来源**
- [ImageUploader.jsx:93-111](file://src/components/ImageUploader.jsx#L93-L111)
- [geminiApi.js:93-98](file://src/services/geminiApi.js#L93-L98)

#### 关键实现特性

1. **文件处理**: 支持拖拽上传和点击上传两种方式
2. **尺寸计算**: 自动计算图片渲染尺寸和偏移量
3. **状态管理**: 使用useReducer管理复杂的UI状态
4. **错误处理**: 完善的错误捕获和用户反馈机制

**章节来源**
- [ImageUploader.jsx:1-192](file://src/components/ImageUploader.jsx#L1-L192)

### 材质识别组件

MaterialSelector组件实现材质上传和AI分析功能：

```mermaid
flowchart TD
Start([用户上传材质图片]) --> ValidateFile["验证文件类型<br/>检查API Key"]
ValidateFile --> FileValid{"文件有效?"}
FileValid --> |否| ShowError["显示错误信息"]
FileValid --> |是| ReadFile["读取文件为Base64"]
ReadFile --> CallAPI["调用analyzeMaterial API"]
CallAPI --> ParseResponse["解析AI响应"]
ParseResponse --> CreateMaterial["创建材质对象"]
CreateMaterial --> AddToState["添加到应用状态"]
AddToState --> ShowSuccess["显示成功信息"]
ShowError --> End([结束])
ShowSuccess --> End
```

**图表来源**
- [MaterialSelector.jsx:21-65](file://src/components/MaterialSelector.jsx#L21-L65)
- [geminiApi.js:100-105](file://src/services/geminiApi.js#L100-L105)

#### 数据流处理

组件实现了完整的数据流处理管道：

1. **文件验证**: 检查文件类型和API密钥
2. **数据转换**: 将文件转换为Base64编码
3. **API调用**: 调用Gemini AI进行材质分析
4. **结果处理**: 解析AI输出并创建材质对象
5. **状态更新**: 将新材质添加到应用状态

**章节来源**
- [MaterialSelector.jsx:1-139](file://src/components/MaterialSelector.jsx#L1-L139)

### 结构元素选择组件

StructureSelector组件提供结构元素的交互选择功能：

```mermaid
classDiagram
class StructureSelector {
+Array elements
+handleMouseEnter(id) void
+handleMouseLeave() void
+handleClick(id) void
+getTypeIcon(type) string
+render() JSX.Element
}
class StructureElement {
+string id
+string name
+string type
+Array polygon
+Object current_state
+Object target_modification
}
class BoxColors {
+Array colors
+getColor(index) string
}
StructureSelector --> StructureElement : "渲染"
StructureSelector --> BoxColors : "使用颜色"
```

**图表来源**
- [StructureSelector.jsx:1-97](file://src/components/StructureSelector.jsx#L1-L97)
- [materials.js:44-52](file://src/data/materials.js#L44-L52)

#### 交互特性

组件支持多种交互模式：
- **悬停高亮**: 鼠标悬停时显示结构轮廓
- **点击选择**: 点击锁定选中状态
- **实时预览**: 画布实时显示选中效果
- **状态同步**: 与应用上下文保持状态同步

**章节来源**
- [StructureSelector.jsx:1-97](file://src/components/StructureSelector.jsx#L1-L97)

### 画布渲染组件

OverlayCanvas组件负责在图片上绘制结构多边形：

```mermaid
flowchart TD
Init[初始化画布] --> ClearCanvas["清除画布内容"]
ClearCanvas --> CheckData{"有结构数据?"}
CheckData --> |否| End[结束]
CheckData --> |是| GetActiveId["获取活动元素ID"]
GetActiveId --> LoopElements["遍历所有结构元素"]
LoopElements --> CalcCoords["计算屏幕坐标"]
CalcCoords --> DrawPolygon["绘制多边形"]
DrawPolygon --> SetShadow["设置阴影效果"]
SetShadow --> FillPolygon["填充多边形"]
FillPolygon --> StrokePolygon["描边多边形"]
StrokePolygon --> NextElement{"还有元素?"}
NextElement --> |是| LoopElements
NextElement --> |否| End
```

**图表来源**
- [OverlayCanvas.jsx:12-40](file://src/components/OverlayCanvas.jsx#L12-L40)

#### 渲染优化

画布渲染实现了多项优化：
- **阴影效果**: 悬停时增强视觉效果
- **坐标转换**: 将标准化坐标转换为屏幕坐标
- **动态高亮**: 实时响应用户交互
- **性能优化**: 避免不必要的重绘

**章节来源**
- [OverlayCanvas.jsx:1-71](file://src/components/OverlayCanvas.jsx#L1-L71)

### JSON查看器组件

JsonViewer组件提供结构化的数据查看功能：

```mermaid
stateDiagram-v2
[*] --> 等待数据
等待数据 --> 显示数据 : 有场景数据
显示数据 --> 高亮更新 : JSON Flash
高亮更新 --> 显示数据 : 闪烁结束
显示数据 --> 等待数据 : 数据变更
```

**图表来源**
- [JsonViewer.jsx:7-14](file://src/components/JsonViewer.jsx#L7-L14)

#### 特殊功能

组件具有以下特殊功能：
- **JSON高亮**: 数据更新时自动高亮显示
- **格式化输出**: 美化JSON格式便于阅读
- **响应式布局**: 适配不同屏幕尺寸
- **状态同步**: 与应用状态保持实时同步

**章节来源**
- [JsonViewer.jsx:1-41](file://src/components/JsonViewer.jsx#L1-L41)

### 结果面板组件

ResultPanel组件展示Banana2服务的输出结果：

```mermaid
sequenceDiagram
participant User as 用户
participant Submit as BananaSubmit
participant Context as AppContext
participant Panel as ResultPanel
User->>Submit : 点击提交按钮
Submit->>Context : SET_BANANA_STATUS
Submit->>Context : SET_BANANA_PAYLOAD
Context->>Panel : 更新状态
Panel-->>User : 显示Payload
```

**图表来源**
- [BananaSubmit.jsx:12-34](file://src/components/BananaSubmit.jsx#L12-L34)
- [ResultPanel.jsx:6-8](file://src/components/ResultPanel.jsx#L6-L8)

**章节来源**
- [ResultPanel.jsx:1-38](file://src/components/ResultPanel.jsx#L1-L38)

## 依赖关系分析

系统依赖关系清晰，遵循单一职责原则：

```mermaid
graph LR
subgraph "核心依赖"
React[React 19.2.4]
Vite[Vite 8.0.1]
Tailwind[TailwindCSS 4.2.2]
end
subgraph "开发依赖"
ReactPlugin[@vitejs/plugin-react]
FontAwesome[@fortawesome/fontawesome-free]
end
subgraph "运行时依赖"
GeminiAPI[Google Gemini API]
BananaAPI[Banana2 Service]
end
React --> AppComponents[应用组件]
Vite --> BuildProcess[构建流程]
Tailwind --> Styles[样式系统]
AppComponents --> GeminiAPI
AppComponents --> BananaAPI
```

**图表来源**
- [package.json:11-22](file://package.json#L11-L22)

### 组件间依赖

```mermaid
graph TD
AppContext[AppContext] --> ImageUploader
AppContext --> StructureSelector
AppContext --> MaterialSelector
AppContext --> JsonViewer
AppContext --> ResultPanel
ImageUploader --> OverlayCanvas
StructureSelector --> OverlayCanvas
MaterialSelector --> AppContext
geminiApi --> ImageUploader
geminiApi --> MaterialSelector
materials --> MaterialSelector
materials --> StructureSelector
```

**图表来源**
- [AppContext.jsx:1-140](file://src/context/AppContext.jsx#L1-L140)
- [geminiApi.js:1-106](file://src/services/geminiApi.js#L1-L106)

**章节来源**
- [package.json:1-23](file://package.json#L1-L23)

## 性能考虑

### API调用优化

1. **请求参数优化**
   - 使用temperature=0.4确保结果稳定性
   - 设置topK=32平衡创造性与准确性
   - 限制maxOutputTokens=4096避免超长响应

2. **数据传输优化**
   - Base64编码前进行适当的图片压缩
   - 仅传输必要的元数据和图片数据
   - 使用流式处理减少内存占用

3. **缓存策略**
   - 材质分析结果可缓存以避免重复调用
   - 结构数据可在会话期间缓存
   - API响应可进行本地缓存

### 前端性能优化

1. **渲染优化**
   - Canvas渲染使用requestAnimationFrame
   - 避免不必要的组件重渲染
   - 使用React.memo优化子组件

2. **内存管理**
   - 及时清理事件监听器
   - 释放图片URL对象
   - 控制状态更新频率

3. **网络优化**
   - 批量处理API请求
   - 实现请求去重
   - 使用连接池复用

## 故障排除指南

### 常见错误类型

```mermaid
flowchart TD
Error[API调用错误] --> CheckKey{"检查API Key"}
CheckKey --> KeyValid{"Key有效?"}
KeyValid --> |否| ShowKeyError["显示Key错误"]
KeyValid --> |是| CheckNetwork{"检查网络连接"}
CheckNetwork --> NetworkOK{"网络正常?"}
NetworkOK --> |否| ShowNetworkError["显示网络错误"]
NetworkOK --> |是| CheckResponse{"检查响应格式"}
CheckResponse --> ResponseValid{"响应有效?"}
ResponseValid --> |否| ShowFormatError["显示格式错误"]
ResponseValid --> |是| ShowGenericError["显示通用错误"]
```

### 错误处理策略

1. **API Key错误**
   - 检查Key是否为空
   - 验证Key格式正确性
   - 提供重试机制

2. **网络连接错误**
   - 实现自动重连机制
   - 提供离线模式
   - 显示网络状态指示器

3. **响应格式错误**
   - 验证JSON结构
   - 检查必需字段
   - 提供降级处理方案

### 调试技巧

1. **日志记录**
   - 记录API请求和响应
   - 跟踪状态变化
   - 监控性能指标

2. **错误监控**
   - 实现全局错误边界
   - 收集用户反馈
   - 提供错误报告功能

**章节来源**
- [geminiApi.js:72-90](file://src/services/geminiApi.js#L72-L90)
- [ImageUploader.jsx:94-111](file://src/components/ImageUploader.jsx#L94-L111)

## 结论

WuRoomPlanner项目展示了如何在React应用中集成Google Gemini AI API，实现房间结构分析和材质识别功能。系统采用了现代化的架构设计，包括：

1. **模块化设计**: 清晰的组件分离和职责划分
2. **状态管理**: 基于useReducer的集中状态管理
3. **API集成**: 完整的Gemini AI API集成方案
4. **用户体验**: 流畅的交互和及时的反馈
5. **性能优化**: 多层次的性能优化策略

该系统为类似的应用提供了良好的参考模板，特别是在AI API集成、状态管理和用户体验方面。

## 附录

### API配置参数

| 参数名称 | 类型 | 必需 | 默认值 | 描述 |
|---------|------|------|--------|------|
| temperature | number | 否 | 0.4 | 控制生成文本的随机性 |
| topK | number | 否 | 32 | 采样时考虑的候选数量 |
| topP | number | 否 | 1 | 核采样的概率阈值 |
| maxOutputTokens | number | 否 | 4096 | 最大输出令牌数 |

### 数据格式规范

**房间结构响应格式**:
```json
{
  "scene_id": "string",
  "structural_elements": [
    {
      "id": "string",
      "type": "wall|ceiling|floor",
      "name": "string",
      "polygon": [[number, number], ...],
      "current_state": {
        "material": "string"
      }
    }
  ]
}
```

**材质分析响应格式**:
```json
{
  "name": "string",
  "properties": {
    "color_desc": "string",
    "material": "string"
  }
}
```

### 版本管理建议

1. **API版本控制**
   - 在API端点中包含版本号
   - 实现向后兼容性检查
   - 提供迁移指南

2. **客户端版本管理**
   - 使用语义化版本控制
   - 实现渐进式更新
   - 提供回滚机制

3. **兼容性处理**
   - 兼容旧版响应格式
   - 实现自动转换逻辑
   - 提供降级方案