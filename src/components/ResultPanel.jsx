import { useAppContext } from '../context/AppContext';

export default function ResultPanel() {
  const { state } = useAppContext();

  if (state.bananaStatus === 'idle') {
    return null;
  }

  return (
    <div className="glass-panel rounded-2xl p-5 mt-4">
      <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <i className="fa-solid fa-clipboard-check text-blue-500"></i>
        Banana2 Payload
        {state.bananaStatus === 'done' && (
          <span className="ml-2 px-2 py-1 text-xs bg-green-100 text-green-600 rounded-full">
            <i className="fa-solid fa-check mr-1"></i>
            已生成
          </span>
        )}
      </h2>
      
      {state.bananaStatus === 'submitting' ? (
        <div className="flex items-center justify-center py-8">
          <span className="loader mr-3"></span>
          <span className="text-gray-500">正在构建 Payload...</span>
        </div>
      ) : (
        <div className="bg-gray-900 rounded-xl p-4 overflow-auto max-h-80">
          <pre className="text-sm text-cyan-400 font-mono whitespace-pre-wrap break-words">
            {JSON.stringify(state.bananaPayload, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
