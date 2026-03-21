import { useAppContext } from '../context/AppContext';
import { boxColors } from '../data/materials';

export default function StructureSelector() {
  const { state, dispatch } = useAppContext();
  
  const elements = state.currentSceneData?.structural_elements || [];

  const handleMouseEnter = (id) => {
    dispatch({ type: 'SET_HOVERED_STRUCTURE', payload: id });
  };

  const handleMouseLeave = () => {
    dispatch({ type: 'SET_HOVERED_STRUCTURE', payload: null });
  };

  const handleClick = (id) => {
    dispatch({ type: 'SET_SELECTED_STRUCTURE', payload: id });
    
    // If material is also selected, merge them
    if (state.selectedMaterialData) {
      setTimeout(() => {
        dispatch({ type: 'MERGE_MATERIAL_TO_STRUCTURE' });
      }, 50);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'wall': return 'fa-grip-lines-vertical';
      case 'ceiling': return 'fa-square';
      case 'floor': return 'fa-square-full';
      default: return 'fa-cube';
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-5">
      <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <i className="fa-solid fa-layer-group text-orange-500"></i>
        结构元素选择
      </h2>
      
      {elements.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <i className="fa-solid fa-cube text-4xl mb-3 opacity-50"></i>
          <p className="text-sm">请先分析房间图片</p>
        </div>
      ) : (
        <div className="space-y-2">
          {elements.map((element, index) => {
            const color = boxColors[index % boxColors.length];
            const isSelected = state.selectedStructureId === element.id;
            const hasModification = element.target_modification;
            
            return (
              <button
                key={element.id}
                onClick={() => handleClick(element.id)}
                onMouseEnter={() => handleMouseEnter(element.id)}
                onMouseLeave={handleMouseLeave}
                className={`w-full p-3 rounded-xl border-2 text-left transition-all duration-200 ${
                  isSelected 
                    ? 'selected-item' 
                    : 'border-gray-100 bg-white hover:border-gray-200 hover:shadow-md'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span 
                    className="color-dot flex-shrink-0" 
                    style={{ backgroundColor: color }}
                  ></span>
                  <i className={`fa-solid ${getTypeIcon(element.type)} text-gray-400`}></i>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-700 text-sm truncate">
                      {element.name}
                    </div>
                    <div className="text-xs text-gray-400">
                      {element.type} · {element.current_state?.material || '未知'}
                    </div>
                  </div>
                  {hasModification && (
                    <span className="px-2 py-1 text-xs bg-green-100 text-green-600 rounded-full">
                      <i className="fa-solid fa-check mr-1"></i>
                      已配置
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
