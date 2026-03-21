import { AppProvider, useAppContext } from './context/AppContext';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import JsonViewer from './components/JsonViewer';
import StructureSelector from './components/StructureSelector';
import MaterialSelector from './components/MaterialSelector';
import BananaSubmit from './components/BananaSubmit';
import ResultPanel from './components/ResultPanel';

function AppContent() {
  const { state } = useAppContext();
  const isLocked = state.analysisStatus !== 'done';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        <Header />
        
        <div className="grid grid-cols-12 gap-6">
          {/* Left Side - 5 columns */}
          <div className="col-span-12 lg:col-span-5 space-y-6">
            <div className="h-[400px]">
              <ImageUploader />
            </div>
            <div className="h-[300px]">
              <JsonViewer />
            </div>
          </div>
          
          {/* Right Side - 7 columns */}
          <div className="col-span-12 lg:col-span-7 relative">
            {/* Locked Overlay */}
            {isLocked && (
              <div className="absolute inset-0 bg-white/80 backdrop-blur-sm rounded-2xl z-10 flex flex-col items-center justify-center">
                <i className="fa-solid fa-lock text-5xl text-gray-300 mb-4"></i>
                <p className="text-gray-400 text-center">
                  请先上传图片并生成多边形坐标
                  <br />
                  <span className="text-sm">完成分析后解锁交互区域</span>
                </p>
              </div>
            )}
            
            <div className="space-y-4">
              <StructureSelector />
              <MaterialSelector />
              <BananaSubmit />
              <ResultPanel />
            </div>
          </div>
        </div>
        
        {/* Footer */}
        <footer className="mt-8 text-center text-sm text-gray-400">
          <p>AI 硬装智能配置器 PRO · Powered by Gemini API</p>
        </footer>
      </div>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
