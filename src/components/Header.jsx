import { useAppContext } from '../context/AppContext';

export default function Header() {
  const { state, dispatch } = useAppContext();

  return (
    <header className="glass-panel rounded-2xl p-5 mb-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <i className="fa-solid fa-wand-magic-sparkles text-blue-500"></i>
            AI 硬装智能配置器
            <span className="px-2 py-1 text-xs font-semibold bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full">
              PRO 终极版
            </span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            多边形定位 → 动态色块激活 → 自定义垫图 → JSON 合并
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600 whitespace-nowrap">
            <i className="fa-solid fa-key mr-1"></i>
            API Key:
          </label>
          <input
            type="password"
            value={state.apiKey}
            onChange={(e) => dispatch({ type: 'SET_API_KEY', payload: e.target.value })}
            placeholder="输入 Gemini API Key"
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
          />
        </div>
      </div>
      
      {/* Status Bar */}
      <div className="mt-4 px-4 py-2 bg-gray-50 rounded-lg border border-gray-100">
        <span className="text-sm text-gray-600">
          <i className="fa-solid fa-circle-info mr-2 text-blue-400"></i>
          {state.actionStatus}
        </span>
      </div>
    </header>
  );
}
