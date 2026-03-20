<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>硬装配置器 - 多边形定位与材质垫图版</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        .glass-panel { background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(10px); border: 1px solid rgba(229, 231, 235, 0.5); box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05); }
        .selected-item { border-color: #3b82f6 !important; background-color: #eff6ff !important; transform: translateY(-2px); box-shadow: 0 4px 12px -2px rgba(59, 130, 246, 0.25); }
        .loader { border: 3px solid #f3f3f3; border-top: 3px solid #3b82f6; border-radius: 50%; width: 24px; height: 24px; animation: spin 1s linear infinite; display: inline-block; vertical-align: middle; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: #1f2937; border-radius: 4px;}
        ::-webkit-scrollbar-thumb { background: #4b5563; border-radius: 4px; }
        .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .color-dot { width: 12px; height: 12px; border-radius: 50%; display: inline-block; border: 1px solid rgba(0,0,0,0.1); }
    </style>
</head>
<body class="bg-slate-50 min-h-screen font-sans text-slate-800 p-4 md:p-8">

    <header class="max-w-7xl mx-auto mb-8 flex justify-between items-center">
        <div>
            <h1 class="text-3xl font-bold text-slate-900 flex items-center gap-3">
                <i class="fa-solid fa-layer-group text-blue-600"></i> AI 硬装智能配置器 <span class="text-sm bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-2 py-1 rounded ml-2">PRO 终极版</span>
            </h1>
            <p class="text-slate-500 mt-1">多边形定位 -> 动态色块激活 -> 自定义垫图 -> JSON 合并</p>
        </div>
    </header>

    <main class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        <!-- 左侧：图像上传与可视化定位 -->
        <div class="lg:col-span-5 space-y-6 flex flex-col">
            <div class="glass-panel rounded-2xl p-6 relative overflow-hidden flex-shrink-0">
                <h2 class="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
                    <span class="bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center text-sm">1</span> 
                    上传并识别结构边界
                </h2>
                
                <div id="upload-area" class="border-2 border-dashed border-slate-300 rounded-xl p-0 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all group relative h-72 flex flex-col items-center justify-center bg-white overflow-hidden">
                    <input type="file" id="scene-image-input" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" accept="image/jpeg, image/png, image/webp">
                    
                    <div id="upload-placeholder" class="z-10 absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <i class="fa-solid fa-camera-retro text-4xl text-slate-300 group-hover:text-blue-400 mb-3 transition-colors"></i>
                        <p class="text-slate-600 font-medium">点击上传照片提取视觉蒙版</p>
                    </div>

                    <div class="relative w-full h-full hidden" id="preview-container">
                        <img id="scene-preview" src="" class="w-full h-full object-contain absolute inset-0 z-0" alt="Preview">
                        <canvas id="overlay-canvas" class="w-full h-full absolute inset-0 z-10 pointer-events-none"></canvas>
                    </div>
                </div>

                <button id="analyze-btn" class="w-full mt-4 bg-slate-900 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2" disabled>
                    <i class="fa-solid fa-draw-polygon"></i> 生成空间多边形坐标
                </button>
            </div>

            <!-- JSON 预览 -->
            <div class="glass-panel rounded-2xl p-6 bg-slate-900 text-slate-300 flex-1 min-h-[300px] flex flex-col shadow-xl">
                <h2 class="text-lg font-bold mb-3 text-white flex items-center justify-between">
                    <span><i class="fa-solid fa-code text-blue-400 mr-2"></i> 坐标化 JSON</span>
                </h2>
                <pre id="json-viewer" class="text-xs font-mono overflow-auto flex-1 leading-relaxed text-emerald-400 bg-slate-950 p-4 rounded-xl border border-slate-800">等待提取 polygon 坐标...</pre>
            </div>
        </div>

        <!-- 右侧：交互区 -->
        <div class="lg:col-span-7 space-y-6 flex flex-col">
            <div class="glass-panel rounded-2xl p-6 relative flex-1 flex flex-col min-h-[500px]">
                <div id="interaction-overlay" class="absolute inset-0 bg-white/70 backdrop-blur-sm z-20 rounded-2xl flex flex-col items-center justify-center transition-opacity duration-500">
                    <i class="fa-solid fa-lock text-4xl text-slate-300 mb-3"></i>
                    <p class="text-slate-500 font-medium">解析完成后解锁交互</p>
                </div>

                <div class="space-y-6 flex-1 flex flex-col">
                    <div class="flex-1">
                        <h2 class="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800 border-b pb-2">
                            <span class="bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center text-sm">2</span> 
                            选择结构激活色块蒙版
                        </h2>
                        <div id="structure-container" class="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[200px] overflow-y-auto pr-2">
                            <!-- 动态生成 -->
                        </div>
                    </div>

                    <div>
                        <div class="flex items-center justify-between mb-4 border-b pb-2">
                            <h2 class="text-lg font-bold flex items-center gap-2 text-slate-800">
                                <span class="bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center text-sm">3</span> 
                                自定义或选择材质参考
                            </h2>
                        </div>
                        <div id="material-container" class="grid grid-cols-3 sm:grid-cols-5 gap-3">
                            <!-- 材质缩略图 -->
                        </div>
                    </div>

                    <!-- 底部合并操作区 -->
                    <div class="pt-4 bg-slate-50 -mx-6 -mb-6 p-6 border-t rounded-b-2xl mt-auto">
                        <button id="banana-btn" class="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 px-4 rounded-xl shadow-lg shadow-blue-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg" disabled>
                            <i class="fa-solid fa-wand-magic-sparkles"></i> 携带参考图提交 Banana2
                        </button>
                        <p id="action-status" class="text-center text-sm font-medium text-slate-500 mt-3 h-5">请先选中一个墙面/吊顶，再选择目标材质</p>
                    </div>
                </div>
            </div>

            <!-- Banana2 结果展示区 -->
            <div id="result-panel" class="glass-panel rounded-2xl p-6 hidden animate-fade-in">
                <h2 class="text-lg font-bold mb-4 text-emerald-600"><i class="fa-solid fa-server"></i> Banana2 节点已接收请求</h2>
                <div class="flex flex-col sm:flex-row gap-4">
                    <div class="flex-1">
                        <p class="text-sm text-slate-500 mb-2 font-medium">包含垫图文件名的最终 Payload：</p>
                        <pre id="payload-viewer" class="bg-slate-900 text-blue-300 p-4 rounded-xl text-xs font-mono h-48 overflow-auto border border-slate-800"></pre>
                    </div>
                </div>
            </div>
        </div>
    </main>

    <script>
        const apiKey = ""; 
        let currentSceneData = null;
        let base64Image = null;
        let selectedStructureId = null;
        let selectedMaterialData = null;
        let imageDimensions = { width: 0, height: 0, renderedWidth: 0, renderedHeight: 0, offsetX: 0, offsetY: 0 };
        
        const boxColors = [
            "rgba(255, 99, 132, 0.5)", "rgba(54, 162, 235, 0.5)", "rgba(255, 206, 86, 0.5)",
            "rgba(75, 192, 192, 0.5)", "rgba(153, 102, 255, 0.5)", "rgba(255, 159, 64, 0.5)"
        ];

        let hardFitMaterials = [
            { id: "mat_art_01", name: "高级灰微水泥", props: { color_desc: "高级灰", material: "微水泥", texture_ref: "microcement_gray.jpg" }, display_thumb: "https://images.unsplash.com/photo-1604147706283-d7119b5b822c?q=80&w=200&auto=format&fit=crop" },
            { id: "mat_wood_01", name: "黑胡桃木", props: { color_desc: "深棕色", material: "木饰面", texture_ref: "walnut_wood.jpg" }, display_thumb: "https://images.unsplash.com/photo-1546484396-fb3fc6f95f98?q=80&w=200&auto=format&fit=crop" }
        ];

        const imageInput = document.getElementById('scene-image-input');
        const imagePreview = document.getElementById('scene-preview');
        const previewContainer = document.getElementById('preview-container');
        const uploadPlaceholder = document.getElementById('upload-placeholder');
        const overlayCanvas = document.getElementById('overlay-canvas');
        const ctx = overlayCanvas.getContext('2d');
        const analyzeBtn = document.getElementById('analyze-btn');
        const jsonViewer = document.getElementById('json-viewer');
        const structureContainer = document.getElementById('structure-container');
        const materialContainer = document.getElementById('material-container');
        const interactionOverlay = document.getElementById('interaction-overlay');
        const bananaBtn = document.getElementById('banana-btn');
        const actionStatus = document.getElementById('action-status');
        const resultPanel = document.getElementById('result-panel');
        const payloadViewer = document.getElementById('payload-viewer');

        imageInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function(event) {
                imagePreview.onload = () => {
                    imageDimensions.width = imagePreview.naturalWidth;
                    imageDimensions.height = imagePreview.naturalHeight;
                    resizeCanvas();
                };
                imagePreview.src = event.target.result;
                previewContainer.classList.remove('hidden');
                uploadPlaceholder.classList.add('hidden');
                base64Image = { data: event.target.result.split(',')[1], mimeType: file.type };
                analyzeBtn.disabled = false;
            };
            reader.readAsDataURL(file);
        });

        window.addEventListener('resize', resizeCanvas);

        function resizeCanvas() {
            if(!imagePreview.src) return;
            const containerRect = previewContainer.getBoundingClientRect();
            const imgRatio = imageDimensions.width / imageDimensions.height;
            const containerRatio = containerRect.width / containerRect.height;
            
            overlayCanvas.width = containerRect.width;
            overlayCanvas.height = containerRect.height;

            if (imgRatio > containerRatio) {
                imageDimensions.renderedWidth = containerRect.width;
                imageDimensions.renderedHeight = containerRect.width / imgRatio;
                imageDimensions.offsetX = 0;
                imageDimensions.offsetY = (containerRect.height - imageDimensions.renderedHeight) / 2;
            } else {
                imageDimensions.renderedHeight = containerRect.height;
                imageDimensions.renderedWidth = containerRect.height * imgRatio;
                imageDimensions.offsetY = 0;
                imageDimensions.offsetX = (containerRect.width - imageDimensions.renderedWidth) / 2;
            }
            updateCanvasDisplay();
        }

        analyzeBtn.addEventListener('click', async () => {
            if (!base64Image) return;
            analyzeBtn.disabled = true;
            analyzeBtn.innerHTML = '<span class="loader mr-2"></span> 提取多边形顶点坐标...';

            const systemPrompt = `As an expert in interior design and computer vision, analyze the provided room photo.
Core Requirements:
1. Identify all independent walls, ceiling, and floor.
2. For each element, provide a 'polygon' representing its exact visible 2D boundaries to perfectly trace perspective and corners. Output this as an array of [x, y] coordinates. Example: [[100, 200], [500, 220], [500, 800], [100, 750]]. Values MUST be normalized between 0 and 1000.
3. Output ONLY valid JSON in CHINESE.

Template:
{
  "scene_id": "scene_polygon_01",
  "structural_elements": [
    {
      "id": "struct_wall_01",
      "type": "wall",
      "name": "左侧墙面",
      "polygon": [[100, 200], [500, 220], [500, 800], [100, 750]],
      "current_state": { "material": "乳胶漆" }
    }
  ]
}`;

            try {
                const payload = {
                    contents: [{ role: "user", parts: [{ text: systemPrompt }, { inlineData: { mimeType: base64Image.mimeType, data: base64Image.data } }] }],
                    generationConfig: { temperature: 0.1 }
                };

                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
                });
                
                const result = await response.json();
                const textResponse = result.candidates[0].content.parts[0].text;
                
                const regex = new RegExp("\\x60{3}(?:json)?\\s*([\\s\\S]*?)\\s*\\x60{3}");
                const jsonMatch = textResponse.match(regex);
                const jsonString = jsonMatch ? jsonMatch[1] : textResponse;
                
                currentSceneData = JSON.parse(jsonString.trim());
                
                currentSceneData.structural_elements.forEach((struct, index) => {
                    struct.display_color = boxColors[index % boxColors.length];
                });

                jsonViewer.textContent = JSON.stringify(currentSceneData, null, 2);
                analyzeBtn.innerHTML = '<i class="fa-solid fa-check"></i> 多边形解析完成';
                interactionOverlay.classList.add('opacity-0', 'pointer-events-none');
                
                selectedStructureId = null; // 重置选中状态
                renderInteractiveUI();
                updateCanvasDisplay(); // 初始状态，没有选中，所以画布清空

            } catch (error) {
                console.error(error);
                jsonViewer.textContent = "// 解析失败\n" + error;
                analyzeBtn.disabled = false;
            }
        });

        function renderInteractiveUI() {
            structureContainer.innerHTML = '';
            materialContainer.innerHTML = '';
            
            // 1. 渲染墙面结构按钮
            if (currentSceneData && currentSceneData.structural_elements) {
                currentSceneData.structural_elements.forEach(struct => {
                    const btn = document.createElement('div');
                    btn.className = `structure-btn border rounded-xl p-3 cursor-pointer hover:border-blue-400 transition-all bg-white flex items-center gap-3 shadow-sm ${selectedStructureId === struct.id ? 'selected-item' : 'border-slate-200'}`;
                    
                    const colorDot = `<span class="color-dot" style="background-color: ${struct.display_color.replace('0.5', '1')}"></span>`;
                    
                    btn.innerHTML = `
                        <div class="flex-1 min-w-0">
                            <div class="font-bold text-sm text-slate-800 flex items-center gap-2">${colorDot} ${struct.name}</div>
                            <div class="text-xs text-slate-400 mt-1">当前: ${struct.current_state.material}</div>
                        </div>
                    `;
                    
                    // 核心交互：悬停时显示，离开时恢复选中状态，点击时锁定
                    btn.addEventListener('mouseenter', () => updateCanvasDisplay(struct.id));
                    btn.addEventListener('mouseleave', () => updateCanvasDisplay());
                    btn.addEventListener('click', () => {
                        selectStructure(struct.id, btn);
                        updateCanvasDisplay(); // 锁定当前选中的显示
                    });
                    
                    structureContainer.appendChild(btn);
                });
            }

            // 2. 渲染【自定义上传材质】按钮
            const uploadBtn = document.createElement('label');
            uploadBtn.className = 'material-btn border-2 border-dashed border-slate-300 rounded-xl p-2 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all bg-slate-50 flex flex-col items-center justify-center text-center shadow-sm relative';
            uploadBtn.innerHTML = `
                <input type="file" class="hidden" accept="image/jpeg, image/png, image/webp" onchange="handleCustomMaterialUpload(this)">
                <div class="w-10 h-10 rounded-full flex items-center justify-center bg-white shadow-sm border border-slate-200" id="custom-mat-icon-container">
                    <i class="fa-solid fa-plus text-slate-400" id="custom-mat-icon"></i>
                </div>
                <div class="font-bold text-[10px] text-slate-500 mt-2 leading-tight" id="custom-mat-text">添加材质</div>
            `;
            materialContainer.appendChild(uploadBtn);

            // 3. 渲染预设及已添加的材质按钮
            hardFitMaterials.forEach(mat => {
                const btn = document.createElement('div');
                btn.className = `material-btn border rounded-xl p-2 cursor-pointer hover:border-blue-400 transition-all bg-white flex flex-col items-center justify-center text-center shadow-sm ${selectedMaterialData && selectedMaterialData.id === mat.id ? 'selected-item' : 'border-slate-200'}`;
                
                const thumbUrl = mat.display_thumb || mat.props.texture_ref;
                
                btn.innerHTML = `
                    <div class="mat-thumb w-10 h-10 rounded-full shadow-md bg-cover bg-center border border-slate-200 transition-all" style="background-image: url('${thumbUrl}')"></div>
                    <div class="font-bold text-[10px] mt-2 text-slate-700 leading-tight">${mat.name}</div>
                `;
                btn.onclick = () => selectMaterial(mat, btn);
                materialContainer.appendChild(btn);
            });
        }

        // --- 画布控制核心逻辑 ---
        function drawPolygonPath(polygon, color, isHighlight = false) {
            if (!polygon || polygon.length < 3) return;
            
            ctx.beginPath();
            polygon.forEach((pt, index) => {
                const x = imageDimensions.offsetX + (pt[0] / 1000 * imageDimensions.renderedWidth);
                const y = imageDimensions.offsetY + (pt[1] / 1000 * imageDimensions.renderedHeight);
                if (index === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.closePath();
            
            ctx.fillStyle = isHighlight ? color.replace('0.5', '0.7') : color;
            ctx.fill();
            ctx.lineWidth = isHighlight ? 3 : 1;
            ctx.strokeStyle = isHighlight ? '#ffffff' : color.replace('0.5', '1');
            ctx.stroke();
        }

        // 智能显示：只显示 Hover 状态，或者 Selected 状态，否则清空画布
        function updateCanvasDisplay(hoveredId = null) {
            ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
            if (!currentSceneData) return;

            // 优先显示悬停的，如果没有悬停则显示当前选中的
            const targetId = hoveredId || selectedStructureId;
            
            if (targetId) {
                const struct = currentSceneData.structural_elements.find(s => s.id === targetId);
                if (struct && struct.polygon) {
                    ctx.shadowColor = 'rgba(0,0,0,0.5)';
                    ctx.shadowBlur = hoveredId ? 15 : 5; // 悬停时光晕更大
                    drawPolygonPath(struct.polygon, struct.display_color, hoveredId !== null || selectedStructureId !== null);
                    ctx.shadowBlur = 0;
                }
            }
        }

        // --- 自定义材质上传与分析 ---
        async function handleCustomMaterialUpload(input) {
            const file = input.files[0];
            if (!file) return;

            const icon = document.getElementById('custom-mat-icon');
            const text = document.getElementById('custom-mat-text');
            icon.className = "loader"; 
            text.textContent = "AI 提取中...";
            text.classList.replace('text-slate-500', 'text-blue-500');

            const reader = new FileReader();
            reader.onload = async function(event) {
                const base64Data = event.target.result.split(',')[1];
                const fullBase64Ref = event.target.result;

                const systemPrompt = `As a professional material analysis expert, carefully analyze the provided close-up photo of a material.
Requirements:
1. Generate a precise Chinese name for the material (e.g., 深灰微水泥, 哑光白橡木).
2. In the properties object, include color_desc (in CHINESE) and material (exact material type description in CHINESE).
3. Output ONLY valid JSON.
Template:
{ "name": "Name in Chinese", "properties": { "color_desc": "Color", "material": "Material type" } }`;

                try {
                    const payload = {
                        contents: [{ role: "user", parts: [{ text: systemPrompt }, { inlineData: { mimeType: file.type, data: base64Data } }] }],
                        generationConfig: { temperature: 0.1 }
                    };

                    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
                        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
                    });

                    const result = await response.json();
                    const textResponse = result.candidates[0].content.parts[0].text;
                    const regex = new RegExp("\\x60{3}(?:json)?\\s*([\\s\\S]*?)\\s*\\x60{3}");
                    const jsonMatch = textResponse.match(regex);
                    const matData = JSON.parse(jsonMatch ? jsonMatch[1] : textResponse);
                    
                    // JSON payload 仅保留文件名
                    matData.properties.texture_ref = file.name;
                    
                    const newMaterial = {
                        id: "custom_mat_" + Date.now(),
                        name: matData.name,
                        props: matData.properties,
                        display_thumb: fullBase64Ref // UI 展示用的完整图片数据
                    };
                    
                    hardFitMaterials.unshift(newMaterial);
                    
                    actionStatus.innerHTML = `<span class="text-emerald-600 font-bold"><i class="fa-solid fa-check"></i> 材质【${matData.name}】提取成功！</span>`;
                    renderInteractiveUI();

                } catch (error) {
                    console.error("材质解析失败", error);
                    icon.className = "fa-solid fa-xmark text-red-500 text-xl";
                    text.textContent = "解析失败";
                    setTimeout(() => renderInteractiveUI(), 2000); 
                }
            };
            reader.readAsDataURL(file);
        }

        // --- 交互合并逻辑 ---
        function selectStructure(id, el) {
            selectedStructureId = id;
            document.querySelectorAll('.structure-btn').forEach(btn => btn.classList.remove('selected-item'));
            el.classList.add('selected-item');
            attemptMerge();
        }

        function selectMaterial(mat, el) {
            selectedMaterialData = mat;
            document.querySelectorAll('.material-btn').forEach(btn => btn.classList.remove('selected-item'));
            el.classList.add('selected-item');
            attemptMerge();
        }

        function attemptMerge() {
            if (selectedStructureId && selectedMaterialData) {
                const targetStruct = currentSceneData.structural_elements.find(s => s.id === selectedStructureId);
                if (targetStruct) {
                    targetStruct.target_modification = JSON.parse(JSON.stringify(selectedMaterialData.props));
                    updateJSONViewer();
                    bananaBtn.disabled = false;
                    actionStatus.innerHTML = `<span class="text-emerald-600 font-bold"><i class="fa-solid fa-check"></i> JSON 已合并：【${targetStruct.name}】应用【${selectedMaterialData.name}】垫图</span>`;
                    jsonViewer.classList.add('ring-2', 'ring-emerald-400');
                    setTimeout(() => jsonViewer.classList.remove('ring-2', 'ring-emerald-400'), 500);
                }
            } else if (!selectedStructureId && selectedMaterialData) {
                actionStatus.textContent = "已选中材质，请选择要应用的墙面或吊顶";
            }
        }

        function updateJSONViewer() {
            if(currentSceneData) {
                jsonViewer.textContent = JSON.stringify(currentSceneData, null, 2);
            }
        }

        // --- Banana2 提交模拟 ---
        bananaBtn.addEventListener('click', () => {
            bananaBtn.disabled = true;
            bananaBtn.innerHTML = '<span class="loader mr-2"></span> 封装原图与材质垫图...';
            actionStatus.textContent = "正在构建多图输入 Payload...";
            resultPanel.classList.add('hidden');

            setTimeout(() => {
                bananaBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> 再次提交 Banana2';
                bananaBtn.disabled = false;
                actionStatus.textContent = "等待下一次操作...";
                
                resultPanel.classList.remove('hidden');
                
                const targetStruct = currentSceneData.structural_elements.find(s => s.id === selectedStructureId);
                
                const mockPayload = {
                    task_type: "architectural_inpainting_with_reference",
                    inputs: {
                        original_scene_image: "data:image/jpeg;base64,[...]",
                        target_structure_mask: `[System generated polygon mask for: ${targetStruct.id}]`,
                        material_reference_image: targetStruct.target_modification.texture_ref 
                    },
                    text_prompt: `Apply ${targetStruct.target_modification.material} finish in ${targetStruct.target_modification.color_desc} color to the masked area. Strictly match the provided reference image texture.`,
                    configuration_data: currentSceneData
                };
                
                payloadViewer.textContent = JSON.stringify(mockPayload, null, 2);
                resultPanel.scrollIntoView({ behavior: 'smooth', block: 'end' });
            }, 1500);
        });

    </script>
</body>
</html>