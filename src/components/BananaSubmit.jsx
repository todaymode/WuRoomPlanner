import { useAppContext } from '../context/AppContext';

export default function BananaSubmit() {
  const { state, dispatch } = useAppContext();

  const selectedStructure = state.currentSceneData?.structural_elements?.find(
    el => el.id === state.selectedStructureId
  );
  
  const canSubmit = selectedStructure?.target_modification && state.base64Image;

  const handleSubmit = async () => {
    if (!canSubmit) return;

    dispatch({ type: 'SET_BANANA_STATUS', payload: 'submitting' });

    // Simulate 1.5s delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const targetStruct = selectedStructure;
    
    const payload = {
      task_type: "architectural_inpainting_with_reference",
      inputs: {
        original_scene_image: `data:${state.base64Image.mimeType};base64,[...${state.base64Image.data.substring(0, 50)}...]`,
        target_structure_mask: `[System generated polygon mask for: ${targetStruct.id}]`,
        material_reference_image: targetStruct.target_modification.texture_ref
      },
      text_prompt: `Apply ${targetStruct.target_modification.material} finish in ${targetStruct.target_modification.color_desc} color to the masked area. Strictly match the provided reference image texture.`,
      configuration_data: state.currentSceneData
    };

    dispatch({ type: 'SET_BANANA_PAYLOAD', payload });
  };

  return (
    <div className="glass-panel rounded-2xl p-5">
      <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <i className="fa-solid fa-paper-plane text-green-500"></i>
        提交生成
      </h2>
      
      <button
        onClick={handleSubmit}
        disabled={!canSubmit || state.bananaStatus === 'submitting'}
        className={`w-full py-4 rounded-xl font-semibold text-white transition-all ${
          canSubmit && state.bananaStatus !== 'submitting'
            ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-lg hover:shadow-xl hover:-translate-y-0.5'
            : 'bg-gray-300 cursor-not-allowed'
        }`}
      >
        {state.bananaStatus === 'submitting' ? (
          <span className="flex items-center justify-center gap-2">
            <span className="loader"></span>
            提交中...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <i className="fa-solid fa-rocket"></i>
            携带参考图提交 Banana2
          </span>
        )}
      </button>
      
      {!canSubmit && (
        <p className="text-xs text-gray-400 text-center mt-3">
          <i className="fa-solid fa-info-circle mr-1"></i>
          请先选择结构元素并配置材质
        </p>
      )}
    </div>
  );
}
