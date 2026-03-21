import { useRef, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { analyzeMaterial } from '../services/geminiApi';

export default function MaterialSelector() {
  const { state, dispatch } = useAppContext();
  const fileInputRef = useRef(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleMaterialClick = (material) => {
    dispatch({ type: 'SET_SELECTED_MATERIAL', payload: material });
    
    // If structure is also selected, merge them
    if (state.selectedStructureId) {
      setTimeout(() => {
        dispatch({ type: 'MERGE_MATERIAL_TO_STRUCTURE' });
      }, 50);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith('image/')) return;

    if (!state.apiKey) {
      dispatch({ type: 'SET_ACTION_STATUS', payload: '❌ 请先输入 API Key' });
      return;
    }

    setIsAnalyzing(true);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const dataUrl = event.target.result;
        const base64Data = dataUrl.split(',')[1];
        const mimeType = file.type;

        const result = await analyzeMaterial(state.apiKey, base64Data, mimeType);
        
        const newMaterial = {
          id: `mat_custom_${Date.now()}`,
          name: result.name,
          props: {
            color_desc: result.properties?.color_desc || '未知',
            material: result.properties?.material || '未知',
            texture_ref: dataUrl
          },
          display_thumb: dataUrl
        };

        dispatch({ type: 'ADD_MATERIAL', payload: newMaterial });
        dispatch({ type: 'SET_ACTION_STATUS', payload: `✅ 已添加材质「${result.name}」` });
      } catch (error) {
        dispatch({ type: 'SET_ACTION_STATUS', payload: `❌ 材质分析失败: ${error.message}` });
      } finally {
        setIsAnalyzing(false);
        // Reset input
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="glass-panel rounded-2xl p-5">
      <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <i className="fa-solid fa-swatchbook text-pink-500"></i>
        材质选择
      </h2>
      
      {/* Add material button */}
      <div className="mb-4">
        <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-pink-400 hover:bg-pink-50/50 transition-all">
          {isAnalyzing ? (
            <>
              <span className="loader"></span>
              <span className="text-sm text-gray-600">分析材质中...</span>
            </>
          ) : (
            <>
              <i className="fa-solid fa-plus text-gray-400"></i>
              <span className="text-sm text-gray-600">上传自定义材质</span>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            disabled={isAnalyzing}
            className="hidden"
          />
        </label>
      </div>
      
      {/* Material grid */}
      <div className="grid grid-cols-2 gap-3">
        {state.materials.map((material) => {
          const isSelected = state.selectedMaterialData?.id === material.id;
          
          return (
            <button
              key={material.id}
              onClick={() => handleMaterialClick(material)}
              className={`p-2 rounded-xl border-2 text-left transition-all duration-200 ${
                isSelected 
                  ? 'selected-item' 
                  : 'border-gray-100 bg-white hover:border-gray-200 hover:shadow-md'
              }`}
            >
              <div className="aspect-square rounded-lg overflow-hidden mb-2 bg-gray-100">
                <img
                  src={material.display_thumb}
                  alt={material.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="%23ddd" width="100" height="100"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23999" font-size="12">No Image</text></svg>';
                  }}
                />
              </div>
              <div className="px-1">
                <div className="font-medium text-gray-700 text-sm line-clamp-2">
                  {material.name}
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  {material.props.material}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
