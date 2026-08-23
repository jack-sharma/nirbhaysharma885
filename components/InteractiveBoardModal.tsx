import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ExplanationData, TeacherSubject } from '../types';
import { solveMathProblem, generateTeacherExplanation } from '../utils/assistantEngine';

export type BoardType = 'whiteboard' | 'blackboard';
export type ViewMode = 'steps' | 'canvas';
export type DrawTool = 'pen' | 'highlighter' | 'eraser' | 'line' | 'rect' | 'circle' | 'text';

interface InteractiveBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: string;
  initialSubject?: TeacherSubject;
  initialData?: ExplanationData | null;
  initialBoardType?: BoardType;
  initialViewMode?: ViewMode;
  onVoiceExplain?: (text: string) => void;
}

export const InteractiveBoardModal: React.FC<InteractiveBoardModalProps> = ({
  isOpen,
  onClose,
  initialTopic = 'Conversational English & Grammar Fundamentals',
  initialSubject = 'English',
  initialData = null,
  initialBoardType = 'blackboard',
  initialViewMode = 'canvas',
  onVoiceExplain,
}) => {
  // View & Board state
  const [viewMode, setViewMode] = useState<ViewMode>(initialViewMode);
  const [boardType, setBoardType] = useState<BoardType>(initialBoardType);
  const [currentTool, setCurrentTool] = useState<DrawTool>('pen');
  const [penSize, setPenSize] = useState<number>(4);
  const [activeColor, setActiveColor] = useState<string>('#f8fafc'); // Default white chalk for green blackboard

  // Teacher lesson / math state
  const [subject, setSubject] = useState<TeacherSubject>(initialSubject);
  const [topicInput, setTopicInput] = useState<string>(initialTopic);
  const [explanation, setExplanation] = useState<ExplanationData | null>(null);

  // Auto-Draw Animation State
  const [isAutoDrawing, setIsAutoDrawing] = useState<boolean>(false);
  const autoDrawCancelRef = useRef<boolean>(false);
  const [autoDrawProgress, setAutoDrawProgress] = useState<number>(0);

  // User freehand text stamping on canvas
  const [textToStamp, setTextToStamp] = useState('');
  const [isAddingText, setIsAddingText] = useState(false);
  const [isDraggingOnBoard, setIsDraggingOnBoard] = useState(false);

  // Canvas refs & Undo/Redo history
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const historyIndexRef = useRef<number>(-1);
  const snapshotBeforeShapeRef = useRef<ImageData | null>(null);

  // Drop image onto board handler
  const handleDropImageOnBoard = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const dpr = window.devicePixelRatio || 1;
        const maxW = (canvas.width / dpr) * 0.75;
        const maxH = (canvas.height / dpr) * 0.75;
        let drawW = img.width;
        let drawH = img.height;
        if (drawW > maxW || drawH > maxH) {
          const ratio = Math.min(maxW / drawW, maxH / drawH);
          drawW *= ratio;
          drawH *= ratio;
        }
        const posX = ((canvas.width / dpr) - drawW) / 2;
        const posY = ((canvas.height / dpr) - drawH) / 2;
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.drawImage(img, posX, posY, drawW, drawH);
        ctx.restore();
        saveSnapshot();
        if (onVoiceExplain) {
          onVoiceExplain("Maine image ko learning board par draw kar diya hai!");
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Color palettes based on board type
  const whiteboardColors = [
    { name: 'Midnight Black', value: '#0f172a', bgClass: 'bg-slate-900' },
    { name: 'Royal Blue', value: '#1d4ed8', bgClass: 'bg-blue-600' },
    { name: 'Crimson Red', value: '#dc2626', bgClass: 'bg-red-600' },
    { name: 'Forest Green', value: '#15803d', bgClass: 'bg-emerald-600' },
    { name: 'Vivid Purple', value: '#7e22ce', bgClass: 'bg-purple-600' },
    { name: 'Sunset Orange', value: '#ea580c', bgClass: 'bg-orange-600' },
  ];

  const blackboardColors = [
    { name: 'White Chalk', value: '#f8fafc', bgClass: 'bg-slate-100' },
    { name: 'Canary Yellow', value: '#fef08a', bgClass: 'bg-yellow-200' },
    { name: 'Cyan Chalk', value: '#67e8f9', bgClass: 'bg-cyan-300' },
    { name: 'Soft Pink Chalk', value: '#f472b6', bgClass: 'bg-pink-300' },
    { name: 'Lime Green Chalk', value: '#a3e635', bgClass: 'bg-lime-300' },
    { name: 'Warm Orange Chalk', value: '#fb923c', bgClass: 'bg-orange-400' },
  ];

  // Initialize active color when switching board type
  useEffect(() => {
    if (boardType === 'whiteboard') {
      setActiveColor('#0f172a');
    } else {
      setActiveColor('#f8fafc');
    }
  }, [boardType]);

  // Handle incoming data & refresh cleanly
  useEffect(() => {
    if (isOpen) {
      if (initialBoardType) setBoardType(initialBoardType);
      if (initialViewMode) setViewMode(initialViewMode);
      if (initialData) {
        setExplanation(initialData);
        setSubject((initialData.subject as TeacherSubject) || 'Mathematics');
        setTopicInput(initialData.topic || '');
      } else {
        const generated = generateTeacherExplanation(initialTopic, (initialSubject || 'Mathematics') as TeacherSubject);
        setExplanation(generated);
        setSubject(initialSubject || 'Mathematics');
        setTopicInput(initialTopic);
      }
    }
  }, [isOpen, initialData, initialTopic, initialSubject, initialBoardType, initialViewMode]);

  // Save snapshot to Undo history
  const saveSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    try {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const newHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
      newHistory.push(imgData);
      if (newHistory.length > 25) newHistory.shift();
      historyRef.current = newHistory;
      historyIndexRef.current = newHistory.length - 1;
    } catch (e) {
      console.warn("Could not save canvas snapshot:", e);
    }
  }, []);

  // Undo / Redo actions
  const handleUndo = () => {
    if (historyIndexRef.current > 0) {
      historyIndexRef.current -= 1;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx && historyRef.current[historyIndexRef.current]) {
        ctx.putImageData(historyRef.current[historyIndexRef.current], 0, 0);
      }
    }
  };

  const handleRedo = () => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyIndexRef.current += 1;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx && historyRef.current[historyIndexRef.current]) {
        ctx.putImageData(historyRef.current[historyIndexRef.current], 0, 0);
      }
    }
  };

  // Clear Canvas to board background color
  const clearBoardBackground = useCallback((saveToHistory = true) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(dpr, dpr);

    if (boardType === 'whiteboard') {
      // Crisp Whiteboard
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
    } else {
      // Classic Authentic Green Chalkboard with subtle texture
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#0d281a');
      grad.addColorStop(0.5, '#133926');
      grad.addColorStop(1, '#0e2b1c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle chalk dust grain
      ctx.fillStyle = 'rgba(255, 255, 255, 0.015)';
      for (let i = 0; i < 400; i++) {
        const rx = (i * 37) % w;
        const ry = (i * 59) % h;
        ctx.fillRect(rx, ry, 2, 2);
      }
    }

    ctx.restore();
    if (saveToHistory) saveSnapshot();
  }, [boardType, saveSnapshot]);

  // Initialize Canvas dimensions on container resize or open
  useEffect(() => {
    if (!isOpen || viewMode !== 'canvas') return;

    const timer = setTimeout(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const width = Math.max(rect.width || 640, 320);
      const height = Math.max(rect.height || 420, 380);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
        clearBoardBackground(false);
        historyRef.current = [];
        historyIndexRef.current = -1;
        saveSnapshot();
      }
    }, 60);

    return () => clearTimeout(timer);
  }, [isOpen, viewMode, boardType, clearBoardBackground, saveSnapshot]);

  // Canvas Coordinate Helper
  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      }
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  // Start Drawing Handler
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (isAddingText) {
      handleStampText(e);
      return;
    }

    const coords = getCanvasCoords(e);
    isDrawingRef.current = true;
    startPosRef.current = coords;
    lastPosRef.current = coords;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Capture snapshot for shape drawing preview
    try {
      snapshotBeforeShapeRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
    } catch (err) {}

    if (currentTool === 'pen' || currentTool === 'eraser' || currentTool === 'highlighter') {
      ctx.beginPath();
      ctx.arc(coords.x, coords.y, penSize / 2, 0, Math.PI * 2);
      if (currentTool === 'eraser') {
        ctx.fillStyle = boardType === 'whiteboard' ? '#ffffff' : '#133926';
      } else if (currentTool === 'highlighter') {
        ctx.fillStyle = boardType === 'whiteboard' ? 'rgba(250, 204, 21, 0.4)' : 'rgba(254, 240, 138, 0.35)';
      } else {
        ctx.fillStyle = activeColor;
      }
      ctx.fill();
    }
  };

  // Draw Movement Handler
  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPosRef.current || !startPosRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getCanvasCoords(e);

    if (currentTool === 'pen' || currentTool === 'eraser' || currentTool === 'highlighter') {
      ctx.beginPath();
      ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
      ctx.lineTo(coords.x, coords.y);

      if (currentTool === 'eraser') {
        ctx.strokeStyle = boardType === 'whiteboard' ? '#ffffff' : '#133926';
        ctx.lineWidth = penSize * 4;
      } else if (currentTool === 'highlighter') {
        ctx.strokeStyle = boardType === 'whiteboard' ? 'rgba(250, 204, 21, 0.45)' : 'rgba(254, 240, 138, 0.35)';
        ctx.lineWidth = penSize * 3;
      } else {
        ctx.strokeStyle = activeColor;
        ctx.lineWidth = penSize;
      }

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      lastPosRef.current = coords;
    } else if (currentTool === 'line' || currentTool === 'rect' || currentTool === 'circle') {
      // Shape Preview: restore snapshot then draw current preview
      if (snapshotBeforeShapeRef.current) {
        ctx.putImageData(snapshotBeforeShapeRef.current, 0, 0);
      }

      const dpr = window.devicePixelRatio || 1;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.beginPath();
      ctx.strokeStyle = activeColor;
      ctx.lineWidth = penSize;

      if (currentTool === 'line') {
        ctx.moveTo(startPosRef.current.x, startPosRef.current.y);
        ctx.lineTo(coords.x, coords.y);
      } else if (currentTool === 'rect') {
        const x = Math.min(startPosRef.current.x, coords.x);
        const y = Math.min(startPosRef.current.y, coords.y);
        const w = Math.abs(coords.x - startPosRef.current.x);
        const h = Math.abs(coords.y - startPosRef.current.y);
        ctx.strokeRect(x, y, w, h);
      } else if (currentTool === 'circle') {
        const radius = Math.sqrt(
          Math.pow(coords.x - startPosRef.current.x, 2) + Math.pow(coords.y - startPosRef.current.y, 2)
        );
        ctx.arc(startPosRef.current.x, startPosRef.current.y, radius, 0, Math.PI * 2);
      }

      ctx.stroke();
      ctx.restore();
    }
  };

  // Stop Drawing Handler
  const stopDrawing = () => {
    if (isDrawingRef.current) {
      isDrawingRef.current = false;
      startPosRef.current = null;
      lastPosRef.current = null;
      snapshotBeforeShapeRef.current = null;
      saveSnapshot();
    }
  };

  // Text Stamp Handler
  const handleStampText = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!textToStamp.trim()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getCanvasCoords(e);
    const dpr = window.devicePixelRatio || 1;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.font = 'bold 18px ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = activeColor;
    ctx.fillText(textToStamp, coords.x, coords.y);
    ctx.restore();

    setTextToStamp('');
    setIsAddingText(false);
    saveSnapshot();
  };

  // Teacher Auto-Draw / Auto-Type Animation
  const handleAutoDrawTeacher = async () => {
    if (isAutoDrawing) {
      autoDrawCancelRef.current = true;
      setIsAutoDrawing(false);
      return;
    }

    if (viewMode !== 'canvas') setViewMode('canvas');

    const exp = explanation || generateTeacherExplanation(topicInput || '2x + 5 = 15', subject);
    setExplanation(exp);

    setIsAutoDrawing(true);
    autoDrawCancelRef.current = false;
    setAutoDrawProgress(0);

    const canvas = canvasRef.current;
    if (!canvas) {
      setIsAutoDrawing(false);
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setIsAutoDrawing(false);
      return;
    }

    clearBoardBackground(false);

    const isWhite = boardType === 'whiteboard';
    const primaryColor = isWhite ? '#0f172a' : '#f8fafc';
    const accentColor = isWhite ? '#1d4ed8' : '#fef08a';
    const highlightColor = isWhite ? '#dc2626' : '#67e8f9';
    const successColor = isWhite ? '#15803d' : '#a3e635';

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width / dpr;

    const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));

    const drawTextAnimated = async (text: string, x: number, y: number, color: string, font: string, delayPerChar = 18) => {
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.font = font;
      ctx.fillStyle = color;

      for (let i = 0; i <= text.length; i++) {
        if (autoDrawCancelRef.current) break;
        const sub = text.slice(0, i);
        ctx.clearRect(x, y - 24, w - x - 10, 32);
        // re-fill background slice for smooth typing effect
        if (isWhite) {
          ctx.fillStyle = '#ffffff';
        } else {
          ctx.fillStyle = '#133926';
        }
        ctx.fillRect(x, y - 24, w - x - 10, 32);

        ctx.fillStyle = color;
        ctx.fillText(sub, x, y);
        if (i < text.length) await sleep(delayPerChar);
      }
      ctx.restore();
    };

    try {
      // 1. Board Header
      await sleep(100);
      if (autoDrawCancelRef.current) return;
      await drawTextAnimated(`👩‍🏫 SARA LEARNING BOARD — ${exp.subject || subject}`, 24, 38, accentColor, 'bold 15px sans-serif', 12);
      setAutoDrawProgress(15);

      // 2. Question / Topic
      await sleep(150);
      if (autoDrawCancelRef.current) return;
      await drawTextAnimated(`Question: ${exp.question}`, 24, 75, primaryColor, 'bold 18px sans-serif', 16);
      setAutoDrawProgress(30);

      // 3. Underline / Divider
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(24, 88);
      ctx.lineTo(Math.min(w - 24, 450), 88);
      ctx.stroke();
      ctx.restore();

      // 4. Step by step writing
      let currentY = 120;
      const totalSteps = exp.steps.length;

      for (let i = 0; i < totalSteps; i++) {
        if (autoDrawCancelRef.current) break;
        const st = exp.steps[i];
        
        await drawTextAnimated(`${st.title}: ${st.explanation}`, 24, currentY, highlightColor, '14px sans-serif', 14);
        currentY += 28;

        if (st.mathExpression) {
          await drawTextAnimated(`👉 ${st.mathExpression}`, 42, currentY, accentColor, 'bold 16px monospace', 20);
          currentY += 32;
        }

        setAutoDrawProgress(30 + Math.floor(((i + 1) / totalSteps) * 45));
        await sleep(250);
      }

      // 5. Final Answer
      if (!autoDrawCancelRef.current && exp.finalAnswer) {
        currentY += 10;
        await drawTextAnimated(`🎯 Final Answer: ${exp.finalAnswer}`, 24, currentY, successColor, 'bold 18px monospace', 22);
        
        // Draw box around final answer
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.strokeStyle = successColor;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(18, currentY - 24, Math.min(w - 36, 480), 36);
        ctx.restore();

        setAutoDrawProgress(100);
      }

      saveSnapshot();
      if (onVoiceExplain && exp) {
        onVoiceExplain(`Maine board par complete solution step-by-step likh diya hai! Question tha: ${exp.question}. Final answer: ${exp.finalAnswer}`);
      }
    } catch (err) {
      console.warn("Auto-draw interrupted:", err);
    } finally {
      setIsAutoDrawing(false);
    }
  };

  // Solve or Teach Handler
  const handleSolveOrTeach = (customTopic?: string) => {
    const query = (customTopic || topicInput).trim();
    if (!query) return;

    const generated = generateTeacherExplanation(query, subject);
    setExplanation(generated);
    setTopicInput(query);
  };

  // Save Canvas Image
  const handleDownloadBoard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `sara-${boardType}-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  // Audio explanation readout
  const handleVoiceExplainAll = () => {
    if (!explanation || !onVoiceExplain) return;
    const fullText = `Explanation for: ${explanation.question}. ` +
      explanation.steps.map(s => `${s.title}: ${s.explanation}`).join('. ') +
      ` Final Answer: ${explanation.finalAnswer}.`;
    onVoiceExplain(fullText);
  };

  if (!isOpen) return null;

  return (
    <div 
      id="interactive-board-modal-overlay"
      className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-2 sm:p-4 animate-fade-in overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        id="interactive-board-container"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden animate-scale-up flex flex-col my-auto max-h-[94vh]"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* HEADER BAR */}
        <div className={`px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b ${
          boardType === 'whiteboard' 
            ? 'bg-gradient-to-r from-rose-50 via-pink-50 to-indigo-50 border-pink-100 text-slate-800' 
            : 'bg-gradient-to-r from-stone-900 via-emerald-950 to-stone-900 border-stone-800 text-white'
        }`}>
          
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">👩‍🏫</span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg text-pink-600 dark:text-pink-400">
                  Sara Smart Learning Board
                </h3>
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                  boardType === 'whiteboard' ? 'bg-pink-100 text-pink-700' : 'bg-emerald-800/80 text-emerald-200 border border-emerald-600/40'
                }`}>
                  {boardType === 'whiteboard' ? '⚪ Whiteboard' : '🟢 Green Board'}
                </span>
                
                {/* Subject Selector Dropdown */}
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value as TeacherSubject)}
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-lg border cursor-pointer outline-none transition-all ${
                    boardType === 'whiteboard'
                      ? 'bg-white text-pink-700 border-pink-200 shadow-2xs hover:border-pink-400'
                      : 'bg-emerald-950 text-emerald-200 border-emerald-700 shadow-2xs hover:border-emerald-500'
                  }`}
                  title="Switch Learning Subject"
                >
                  <option value="Mathematics">📐 Math</option>
                  <option value="English">📚 English</option>
                  <option value="Science">🔬 Science</option>
                  <option value="General Knowledge">🌍 GK</option>
                  <option value="Hindi">🇮🇳 Hindi</option>
                </select>
              </div>
              <p className="text-xs opacity-75 hidden sm:block">
                Interactive chalkboard, whiteboard drawing & step-by-step reasoning
              </p>
            </div>
          </div>

          {/* VIEW TOGGLE & ACTIONS */}
          <div className="flex items-center gap-2">
            
            {/* Steps vs Canvas View Toggle */}
            <div className="flex bg-slate-200/80 dark:bg-slate-800 p-1 rounded-xl gap-1 text-xs font-bold">
              <button
                onClick={() => setViewMode('canvas')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'canvas'
                    ? 'bg-white dark:bg-slate-700 text-pink-600 dark:text-pink-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                🎨 Board & Draw
              </button>
              <button
                onClick={() => setViewMode('steps')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'steps'
                    ? 'bg-white dark:bg-slate-700 text-pink-600 dark:text-pink-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                📋 Steps View
              </button>
            </div>

            {/* Whiteboard / Blackboard Mode Switch */}
            <div className="flex bg-slate-200/80 dark:bg-slate-800 p-1 rounded-xl gap-1 text-xs font-bold">
              <button
                onClick={() => setBoardType('blackboard')}
                className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                  boardType === 'blackboard'
                    ? 'bg-emerald-900 text-emerald-100 shadow-xs border border-emerald-700'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
                title="Switch to Green Blackboard"
              >
                <span>🟢</span> Green
              </button>
              <button
                onClick={() => setBoardType('whiteboard')}
                className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                  boardType === 'whiteboard'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-300'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
                title="Switch to Whiteboard"
              >
                <span>⚪</span> White
              </button>
            </div>

            {/* Auto-Draw Animated Teacher Trigger */}
            <button
              onClick={handleAutoDrawTeacher}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer ${
                isAutoDrawing 
                  ? 'bg-amber-500 text-white animate-pulse' 
                  : 'bg-gradient-to-r from-pink-600 to-indigo-600 text-white hover:opacity-90'
              }`}
              title="Sara auto-writes the solution step-by-step on the board"
            >
              <span>{isAutoDrawing ? '⏹️ Stop' : '✨ Auto-Draw'}</span>
            </button>

            {viewMode === 'canvas' && (
              <button
                onClick={handleDownloadBoard}
                className="p-2 rounded-xl bg-white/80 hover:bg-white dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                title="Save snapshot of board"
              >
                💾
              </button>
            )}

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center font-bold text-sm transition-all cursor-pointer"
              title="Close Board"
            >
              ✕
            </button>
          </div>
        </div>

        {/* CANVAS TOOLBAR (Visible only in Canvas mode) */}
        {viewMode === 'canvas' && (
          <div className={`px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2.5 border-b ${
            boardType === 'whiteboard' ? 'bg-slate-50 border-slate-200' : 'bg-stone-900 border-stone-800'
          }`}>
            
            {/* Tool Modes */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => { setCurrentTool('pen'); setIsAddingText(false); }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  currentTool === 'pen' && !isAddingText
                    ? 'bg-pink-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span>{boardType === 'whiteboard' ? '✒️ Pen' : '🖍️ Chalk'}</span>
              </button>

              <button
                onClick={() => { setCurrentTool('highlighter'); setIsAddingText(false); }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  currentTool === 'highlighter'
                    ? 'bg-pink-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span>✨ Highlight</span>
              </button>

              <button
                onClick={() => { setCurrentTool('eraser'); setIsAddingText(false); }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  currentTool === 'eraser'
                    ? 'bg-pink-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span>{boardType === 'whiteboard' ? '🧽 Eraser' : '🧹 Duster'}</span>
              </button>

              <button
                onClick={() => { setCurrentTool('line'); setIsAddingText(false); }}
                className={`px-2 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  currentTool === 'line'
                    ? 'bg-pink-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
                title="Straight Line"
              >
                <span>📏 Line</span>
              </button>

              <button
                onClick={() => { setCurrentTool('rect'); setIsAddingText(false); }}
                className={`px-2 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  currentTool === 'rect'
                    ? 'bg-pink-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
                title="Rectangle Box"
              >
                <span>▭ Box</span>
              </button>

              <button
                onClick={() => { setIsAddingText(true); setCurrentTool('text'); }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  isAddingText
                    ? 'bg-pink-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span>🔤 Text Stamp</span>
              </button>
            </div>

            {/* Undo, Redo & Clear */}
            <div className="flex items-center gap-1">
              <button
                onClick={handleUndo}
                className="px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                title="Undo last stroke"
              >
                ↩️ Undo
              </button>
              <button
                onClick={handleRedo}
                className="px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                title="Redo stroke"
              >
                ↪️ Redo
              </button>
              <button
                onClick={() => clearBoardBackground(true)}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white dark:bg-slate-800 hover:bg-red-50 hover:text-red-600 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
                title="Clear entire board"
              >
                🗑️ Clear
              </button>
            </div>

            {/* Color Palettes */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase mr-0.5">
                {boardType === 'whiteboard' ? 'Pen:' : 'Chalk:'}
              </span>
              {(boardType === 'whiteboard' ? whiteboardColors : blackboardColors).map(c => (
                <button
                  key={c.value}
                  onClick={() => { setActiveColor(c.value); if (currentTool === 'eraser') setCurrentTool('pen'); }}
                  className={`w-5 h-5 rounded-full border-2 transition-all cursor-pointer ${c.bgClass} ${
                    activeColor === c.value && currentTool !== 'eraser'
                      ? 'border-pink-500 scale-125 ring-2 ring-pink-300'
                      : 'border-white dark:border-slate-700 hover:scale-110'
                  }`}
                  title={c.name}
                />
              ))}
            </div>

            {/* Pen Size Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Size:</span>
              {[2, 4, 8, 14].map(s => (
                <button
                  key={s}
                  onClick={() => setPenSize(s)}
                  className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    penSize === s
                      ? 'bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {s === 2 ? 'Fine' : s === 4 ? 'Med' : s === 8 ? 'Chalk' : 'Thick'}
                </button>
              ))}
            </div>

          </div>
        )}

        {/* TEXT STAMP INPUT IF ACTIVE */}
        {viewMode === 'canvas' && isAddingText && (
          <div className="bg-pink-50 dark:bg-pink-950/50 px-6 py-2 border-b border-pink-200 flex items-center gap-3">
            <span className="text-xs font-bold text-pink-700 dark:text-pink-300">Type text and click on board:</span>
            <input
              type="text"
              value={textToStamp}
              onChange={(e) => setTextToStamp(e.target.value)}
              placeholder="e.g. Good Morning! / 2x + 5 = 15 / x = 5"
              className="flex-1 max-w-sm px-3 py-1.5 text-xs rounded-xl border border-pink-300 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
              autoFocus
            />
            <button
              onClick={() => setIsAddingText(false)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}

        {/* AUTO-DRAW PROGRESS BAR */}
        {isAutoDrawing && (
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-pink-500 via-indigo-500 to-emerald-400 h-full transition-all duration-300"
              style={{ width: `${autoDrawProgress}%` }}
            ></div>
          </div>
        )}

        {/* MAIN BODY AREA */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 max-h-[60vh]">
          
          {/* 1. FREEHAND INTERACTIVE CANVAS VIEW */}
          {viewMode === 'canvas' && (
            <div 
              ref={containerRef} 
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDraggingOnBoard(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDraggingOnBoard(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDraggingOnBoard(false);
                if (e.dataTransfer.files) {
                  handleDropImageOnBoard(e.dataTransfer.files);
                }
              }}
              className={`relative w-full rounded-2xl overflow-hidden flex items-center justify-center select-none cursor-crosshair border shadow-inner transition-all ${
                boardType === 'whiteboard' 
                  ? 'bg-white border-slate-300 ring-4 ring-slate-100' 
                  : 'bg-[#0e2b1c] border-amber-900/60 ring-4 ring-amber-950/40'
              } ${isDraggingOnBoard ? 'ring-8 ring-pink-500/50 scale-[1.005]' : ''}`}
              style={{ minHeight: '390px' }}
            >
              <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                className="w-full block touch-none"
                style={{ touchAction: 'none' }}
              />

              {/* Wooden Board Trim Effect for Blackboard */}
              {boardType === 'blackboard' && (
                <div className="absolute inset-0 pointer-events-none border-[6px] border-amber-900/40 rounded-2xl shadow-inner"></div>
              )}

              {/* Visual Drop Overlay */}
              {isDraggingOnBoard && (
                <div className="absolute inset-0 bg-pink-600/30 backdrop-blur-xs flex flex-col items-center justify-center pointer-events-none z-30 animate-pulse">
                  <span className="text-4xl mb-1">🖼️</span>
                  <p className="text-sm font-extrabold text-white bg-pink-700/90 px-4 py-1.5 rounded-full shadow-lg">
                    Drop image / diagram to place on board!
                  </p>
                </div>
              )}

              <div className="absolute top-3 right-3 pointer-events-none opacity-60 hover:opacity-100 transition-opacity">
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border shadow-xs ${
                  boardType === 'whiteboard'
                    ? 'bg-white text-slate-700 border-slate-300'
                    : 'bg-emerald-950 text-emerald-200 border-emerald-700'
                }`}>
                  {boardType === 'whiteboard' ? 'Marker Whiteboard' : 'Green Blackboard'} • Touch, Pen & Image Drop Active
                </span>
              </div>
            </div>
          )}

          {/* 2. RICH STEP-BY-STEP REASONING & DISPLAY VIEW */}
          {viewMode === 'steps' && explanation && (
            <div className="space-y-4 animate-fade-in">
              
              {/* Question & Concept Header Box */}
              <div className="bg-gradient-to-r from-pink-50 via-rose-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800/80 p-4 sm:p-5 rounded-2xl border border-pink-200 dark:border-slate-700 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold text-pink-600 dark:text-pink-400 uppercase tracking-wider">
                    Question / Problem Statement
                  </span>
                  {explanation.conceptUsed && (
                    <span className="text-xs font-semibold px-2.5 py-1 bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 rounded-lg border border-indigo-100 dark:border-slate-600">
                      💡 Concept: {explanation.conceptUsed}
                    </span>
                  )}
                </div>
                <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                  {explanation.question}
                </h4>
                {explanation.givenInfo && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 font-medium">
                    📌 Given: {explanation.givenInfo}
                  </p>
                )}
              </div>

              {/* Step by Step Breakdown Cards */}
              <div className="space-y-3">
                <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                  <span>📐</span> Step-by-Step Reasoning
                </h5>

                {explanation.steps.map((step, idx) => (
                  <div 
                    key={idx}
                    className="bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 p-4 rounded-2xl shadow-xs hover:border-pink-300 transition-all space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-pink-100 dark:bg-pink-900/60 text-pink-700 dark:text-pink-300 font-extrabold text-xs flex items-center justify-center">
                        {step.stepNumber}
                      </span>
                      <h6 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                        {step.title}
                      </h6>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pl-8">
                      {step.explanation}
                    </p>

                    {step.mathExpression && (
                      <div className="pl-8 pt-1">
                        <span className="font-mono text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 inline-block shadow-2xs">
                          {step.mathExpression}
                        </span>
                      </div>
                    )}

                    {step.codeSnippet && (
                      <div className="pl-8 pt-1">
                        <pre className="bg-slate-900 text-slate-100 font-mono text-xs p-3 rounded-xl overflow-x-auto border border-slate-800">
                          <code>{step.codeSnippet}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Final Answer Banner */}
              <div className="bg-emerald-50 dark:bg-emerald-950/60 border-2 border-emerald-300 dark:border-emerald-700 p-4 rounded-2xl text-emerald-900 dark:text-emerald-100 flex items-center justify-between gap-3 shadow-sm">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-700 dark:text-emerald-300 block">
                    Final Answer
                  </span>
                  <p className="text-base sm:text-lg font-black font-mono mt-0.5">
                    {explanation.finalAnswer}
                  </p>
                </div>
                <span className="text-3xl">🎯</span>
              </div>

              {/* Summary & Practice Challenge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {explanation.summary && (
                  <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      📝 Key Takeaway
                    </span>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      {explanation.summary}
                    </p>
                  </div>
                )}

                {explanation.exampleOrPractice && (
                  <div className="bg-indigo-50 dark:bg-indigo-950/50 p-3.5 rounded-2xl border border-indigo-200 dark:border-indigo-800 text-xs">
                    <span className="font-bold text-indigo-700 dark:text-indigo-300 block mb-1">
                      💪 Practice Challenge
                    </span>
                    <p className="text-indigo-900 dark:text-indigo-200 leading-relaxed">
                      {explanation.exampleOrPractice}
                    </p>
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

        {/* BOTTOM QUESTION INPUT & PROMPT BAR */}
        <div className={`p-3.5 border-t flex flex-col sm:flex-row items-center justify-between gap-3 ${
          boardType === 'whiteboard' ? 'bg-slate-50 border-slate-200' : 'bg-stone-950 border-stone-800'
        }`}>
          
          <div className="flex items-center gap-2 w-full sm:w-auto flex-1">
            <input
              type="text"
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSolveOrTeach(); }}
              placeholder="Ask Teacher to solve (e.g. 2x + 5 = 15, 20% of 150, English Tenses)..."
              className="flex-1 px-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500 shadow-inner"
            />
            <button
              onClick={() => handleSolveOrTeach()}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-pink-600 hover:bg-pink-700 text-white shadow-md transition-all shrink-0 cursor-pointer flex items-center gap-1"
            >
              <span>✍️</span> Explain
            </button>
            <button
              onClick={handleAutoDrawTeacher}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition-all shrink-0 cursor-pointer flex items-center gap-1"
            >
              <span>✨</span> Auto-Write
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {onVoiceExplain && explanation && (
              <button
                onClick={handleVoiceExplainAll}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:hover:bg-indigo-900 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <span>🔊</span> Listen
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-900 text-white dark:bg-slate-700 dark:hover:bg-slate-600 transition-all cursor-pointer shadow-xs"
            >
              Done
            </button>
          </div>

        </div>

        {/* QUICK SUGGESTIONS CHIP BAR */}
        <div className={`px-4 py-2 border-t flex items-center gap-1.5 overflow-x-auto text-[11px] font-semibold ${
          boardType === 'whiteboard' ? 'bg-slate-100/70 text-slate-600 border-slate-200' : 'bg-stone-900 text-stone-300 border-stone-800'
        }`}>
          <span className="text-slate-400 font-bold uppercase shrink-0">Quick Solvers:</span>
          <button 
            onClick={() => { handleSolveOrTeach('2x + 5 = 15'); handleAutoDrawTeacher(); }}
            className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-pink-50 border border-slate-300 dark:border-slate-700 shrink-0 transition-all cursor-pointer"
          >
            📐 Auto-Solve 2x + 5 = 15
          </button>
          <button 
            onClick={() => { handleSolveOrTeach('20% of 150'); handleAutoDrawTeacher(); }}
            className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-pink-50 border border-slate-300 dark:border-slate-700 shrink-0 transition-all cursor-pointer"
          >
            📐 20% of 150
          </button>
          <button 
            onClick={() => { handleSolveOrTeach('Square root of 144'); handleAutoDrawTeacher(); }}
            className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-pink-50 border border-slate-300 dark:border-slate-700 shrink-0 transition-all cursor-pointer"
          >
            📐 Find √144
          </button>
          <button 
            onClick={() => { handleSolveOrTeach('Conversational English & Greetings'); handleAutoDrawTeacher(); }}
            className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-pink-50 border border-slate-300 dark:border-slate-700 shrink-0 transition-all cursor-pointer"
          >
            🇬🇧 English Greetings
          </button>
          <button 
            onClick={() => { handleSolveOrTeach('English Vocabulary: Resilient'); handleAutoDrawTeacher(); }}
            className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-pink-50 border border-slate-300 dark:border-slate-700 shrink-0 transition-all cursor-pointer"
          >
            🇬🇧 Word: Resilient
          </button>
        </div>

      </div>
    </div>
  );
};
