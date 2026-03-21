import { useEffect, useRef } from 'react';
import { boxColors } from '../data/materials';

export default function OverlayCanvas({ 
  sceneData, 
  hoveredId, 
  selectedId, 
  imageDimensions 
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (!sceneData?.structural_elements || !imageDimensions.renderedWidth) return;
    
    const activeId = hoveredId || selectedId;
    
    sceneData.structural_elements.forEach((element, index) => {
      const color = boxColors[index % boxColors.length];
      const isHighlight = element.id === activeId;
      
      // Set shadow for glow effect
      if (isHighlight) {
        ctx.shadowColor = color.replace('0.5', '1');
        ctx.shadowBlur = hoveredId ? 15 : 5;
      } else {
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
      }
      
      drawPolygonPath(ctx, element.polygon, color, imageDimensions, isHighlight);
    });
  }, [sceneData, hoveredId, selectedId, imageDimensions]);

  function drawPolygonPath(ctx, polygon, color, dims, isHighlight = false) {
    if (!polygon || polygon.length < 3) return;
    
    ctx.beginPath();
    polygon.forEach((pt, index) => {
      const x = dims.offsetX + (pt[0] / 1000 * dims.renderedWidth);
      const y = dims.offsetY + (pt[1] / 1000 * dims.renderedHeight);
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

  return (
    <canvas
      ref={canvasRef}
      width={imageDimensions.width || 800}
      height={imageDimensions.height || 600}
      className="absolute top-0 left-0 w-full h-full pointer-events-none"
    />
  );
}
