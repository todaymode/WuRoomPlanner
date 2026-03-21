import { createContext, useContext, useReducer } from 'react';
import { defaultMaterials } from '../data/materials';

const AppContext = createContext(null);

const initialState = {
  apiKey: "",
  currentSceneData: null,
  base64Image: null, // { data: string, mimeType: string }
  selectedStructureId: null,
  hoveredStructureId: null,
  selectedMaterialData: null,
  imageDimensions: { width: 0, height: 0, renderedWidth: 0, renderedHeight: 0, offsetX: 0, offsetY: 0 },
  materials: defaultMaterials,
  analysisStatus: 'idle', // 'idle' | 'analyzing' | 'done' | 'error'
  actionStatus: '请先选中一个墙面/吊顶，再选择目标材质',
  bananaPayload: null,
  bananaStatus: 'idle', // 'idle' | 'submitting' | 'done'
  jsonFlash: false,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_API_KEY':
      return { ...state, apiKey: action.payload };
    
    case 'SET_BASE64_IMAGE':
      return { 
        ...state, 
        base64Image: action.payload,
        currentSceneData: null,
        selectedStructureId: null,
        selectedMaterialData: null,
        analysisStatus: 'idle',
        bananaPayload: null,
        bananaStatus: 'idle',
        actionStatus: '请先选中一个墙面/吊顶，再选择目标材质'
      };
    
    case 'SET_IMAGE_DIMENSIONS':
      return { ...state, imageDimensions: action.payload };
    
    case 'SET_ANALYSIS_STATUS':
      return { ...state, analysisStatus: action.payload };
    
    case 'SET_SCENE_DATA':
      return { 
        ...state, 
        currentSceneData: action.payload, 
        analysisStatus: 'done',
        actionStatus: '已生成多边形坐标，请选择结构元素'
      };
    
    case 'SET_SELECTED_STRUCTURE':
      return { 
        ...state, 
        selectedStructureId: action.payload,
        actionStatus: state.selectedMaterialData 
          ? `已选择结构和材质，可以提交` 
          : '已选择结构，请选择材质'
      };
    
    case 'SET_HOVERED_STRUCTURE':
      return { ...state, hoveredStructureId: action.payload };
    
    case 'SET_SELECTED_MATERIAL':
      return { 
        ...state, 
        selectedMaterialData: action.payload,
        actionStatus: state.selectedStructureId 
          ? `已选择结构和材质，可以提交` 
          : '已选择材质，请选择结构元素'
      };
    
    case 'ADD_MATERIAL':
      return { ...state, materials: [...state.materials, action.payload] };
    
    case 'MERGE_MATERIAL_TO_STRUCTURE': {
      if (!state.currentSceneData || !state.selectedStructureId || !state.selectedMaterialData) {
        return state;
      }
      const updatedElements = state.currentSceneData.structural_elements.map(el => {
        if (el.id === state.selectedStructureId) {
          return {
            ...el,
            target_modification: {
              material: state.selectedMaterialData.props.material,
              color_desc: state.selectedMaterialData.props.color_desc,
              texture_ref: state.selectedMaterialData.props.texture_ref || state.selectedMaterialData.display_thumb
            }
          };
        }
        return el;
      });
      return {
        ...state,
        currentSceneData: { ...state.currentSceneData, structural_elements: updatedElements },
        actionStatus: `✅ 已将「${state.selectedMaterialData.name}」应用到选中结构`,
        jsonFlash: true
      };
    }
    
    case 'RESET_JSON_FLASH':
      return { ...state, jsonFlash: false };
    
    case 'SET_BANANA_STATUS':
      return { ...state, bananaStatus: action.payload };
    
    case 'SET_BANANA_PAYLOAD':
      return { ...state, bananaPayload: action.payload, bananaStatus: 'done' };
    
    case 'SET_ACTION_STATUS':
      return { ...state, actionStatus: action.payload };
    
    case 'SET_ERROR':
      return { ...state, analysisStatus: 'error', actionStatus: `❌ ${action.payload}` };
    
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
}
