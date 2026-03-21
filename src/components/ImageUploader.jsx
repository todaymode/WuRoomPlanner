import { useRef, useCallback, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { analyzeRoomStructure } from '../services/geminiApi';
import OverlayCanvas from './OverlayCanvas';

export default function ImageUploader() {
  const { state, dispatch } = useAppContext();
  const fileInputRef = useRef(null);
  const imageRef = useRef(null);
  const containerRef = useRef(null);

  const handleFileSelect = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      const base64Data = dataUrl.split(',')[1];
      const mimeType = file.type;
      
      dispatch({
        type: 'SET_BASE64_IMAGE',
        payload: { data: base64Data, mimeType, dataUrl }
      });
    };
    reader.readAsDataURL(file);
  }, [dispatch]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleInputChange = useCallback((e) => {
    const file = e.target.files[0];
    handleFileSelect(file);
  }, [handleFileSelect]);

  const updateImageDimensions = useCallback(() => {
    const img = imageRef.current;
    const container = containerRef.current;
    if (!img || !container) return;

    const containerRect = container.getBoundingClientRect();
    const imgNaturalWidth = img.naturalWidth;
    const imgNaturalHeight = img.naturalHeight;
    
    // Calculate rendered size with object-contain
    const containerRatio = containerRect.width / containerRect.height;
    const imageRatio = imgNaturalWidth / imgNaturalHeight;
    
    let renderedWidth, renderedHeight, offsetX, offsetY;
    
    if (imageRatio > containerRatio) {
      // Image is wider, fit to width
      renderedWidth = containerRect.width;
      renderedHeight = containerRect.width / imageRatio;
      offsetX = 0;
      offsetY = (containerRect.height - renderedHeight) / 2;
    } else {
      // Image is taller, fit to height
      renderedHeight = containerRect.height;
      renderedWidth = containerRect.height * imageRatio;
      offsetX = (containerRect.width - renderedWidth) / 2;
      offsetY = 0;
    }

    dispatch({
      type: 'SET_IMAGE_DIMENSIONS',
      payload: {
        width: containerRect.width,
        height: containerRect.height,
        renderedWidth,
        renderedHeight,
        offsetX,
        offsetY
      }
    });
  }, [dispatch]);

  useEffect(() => {
    window.addEventListener('resize', updateImageDimensions);
    return () => window.removeEventListener('resize', updateImageDimensions);
  }, [updateImageDimensions]);

  const handleAnalyze = async () => {
    if (!state.base64Image || !state.apiKey) {
      dispatch({ type: 'SET_ERROR', payload: state.apiKey ? '请先上传图片' : '请先输入 API Key' });
      return;
    }

    dispatch({ type: 'SET_ANALYSIS_STATUS', payload: 'analyzing' });

    try {
      const result = await analyzeRoomStructure(
        state.apiKey,
        state.base64Image.data,
        state.base64Image.mimeType
      );
      dispatch({ type: 'SET_SCENE_DATA', payload: result });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-5 h-full flex flex-col">
      <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <i className="fa-solid fa-image text-blue-500"></i>
        场景图片上传
      </h2>
      
      {!state.base64Image ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className="flex-1 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all"
        >
          <i className="fa-solid fa-cloud-arrow-up text-5xl text-gray-300 mb-4"></i>
          <p className="text-gray-500 text-sm">拖拽图片到此处或点击上传</p>
          <p className="text-gray-400 text-xs mt-1">支持 JPG、PNG 格式</p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          <div 
            ref={containerRef}
            className="relative flex-1 bg-gray-100 rounded-xl overflow-hidden"
          >
            <img
              ref={imageRef}
              src={state.base64Image.dataUrl}
              alt="Uploaded room"
              onLoad={updateImageDimensions}
              className="w-full h-full object-contain"
            />
            <OverlayCanvas
              sceneData={state.currentSceneData}
              hoveredId={state.hoveredStructureId}
              selectedId={state.selectedStructureId}
              imageDimensions={state.imageDimensions}
            />
          </div>
          
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
            >
              <i className="fa-solid fa-rotate mr-2"></i>
              重新上传
            </button>
            
            <button
              onClick={handleAnalyze}
              disabled={state.analysisStatus === 'analyzing' || !state.apiKey}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-lg text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {state.analysisStatus === 'analyzing' ? (
                <>
                  <span className="loader mr-2"></span>
                  分析中...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-wand-magic-sparkles mr-2"></i>
                  生成空间多边形坐标
                </>
              )}
            </button>
          </div>
        </div>
      )}
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
      />
    </div>
  );
}
