import { useEffect } from 'react';
import { useAppContext } from '../context/AppContext';

export default function JsonViewer() {
  const { state, dispatch } = useAppContext();

  useEffect(() => {
    if (state.jsonFlash) {
      const timer = setTimeout(() => {
        dispatch({ type: 'RESET_JSON_FLASH' });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [state.jsonFlash, dispatch]);

  const jsonString = state.currentSceneData 
    ? JSON.stringify(state.currentSceneData, null, 2) 
    : '{\n  "message": "等待分析结果..."\n}';

  return (
    <div className={`glass-panel rounded-2xl p-5 h-full flex flex-col transition-all duration-300 ${state.jsonFlash ? 'ring-2 ring-green-400' : ''}`}>
      <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <i className="fa-solid fa-code text-purple-500"></i>
        场景配置 JSON
        {state.jsonFlash && (
          <span className="ml-2 text-xs text-green-500 font-normal animate-pulse">
            <i className="fa-solid fa-check-circle mr-1"></i>
            已更新
          </span>
        )}
      </h2>
      
      <div className="flex-1 bg-gray-900 rounded-xl p-4 overflow-auto">
        <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap break-words">
          {jsonString}
        </pre>
      </div>
    </div>
  );
}
