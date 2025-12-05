"use client";
import React, { useState, useEffect, useRef } from "react";
import { AiOutlineFileUnknown } from "react-icons/ai";
import Editor from "@monaco-editor/react";
import supabaseService from "@/app/lib/services/supabase.service";
import { useRoomStore } from "@/app/lib/store/roomStore";
import { FaLink } from "react-icons/fa6";

interface FilePreviewProps {
  file: any | null;
  toolbar?: React.ReactNode;
  zoomLevel?: number;
  pan?: { x: number; y: number };
  onPanChange?: (pan: { x: number; y: number }) => void;
}

const FilePreview: React.FC<FilePreviewProps> = ({ 
  file, 
  toolbar, 
  zoomLevel = 100, 
  pan = { x: 0, y: 0 }, 
  onPanChange 
}) => {
  const [textContent, setTextContent] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { setSaveStatus } = useRoomStore();

  const [isDragging, setIsDragging] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    setDimensions(null);
  }, [file]);

  const isEditable = file && (
    file.mime_type?.startsWith("text/") || 
    file.mime_type === "application/json" ||
    file.mime_type === "application/javascript" ||
    file.mime_type === "application/xml" ||
    ["md", "ts", "tsx", "js", "jsx", "py", "html", "css", "txt", "json", "sql"].includes(file.extension)
  );

  useEffect(() => {
    if (file && isEditable) {
      setLoading(true);
      fetch(`${file.storage_url}?t=${Date.now()}`)
        .then(res => res.text())
        .then(text => {
            setTextContent(text);
            setLoading(false);
        })
        .catch(err => {
            console.error(err);
            setLoading(false);
        });
    }
  }, [file, isEditable]);

  const handleEditorChange = (value: string | undefined) => {
    if (value === undefined) return;
    setTextContent(value);

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    
    setSaveStatus('saving');

    saveTimeoutRef.current = setTimeout(async () => {
        const blob = new Blob([value], { type: file.mime_type || 'text/plain' });
        const newFile = new File([blob], file.filename, { type: file.mime_type || 'text/plain' });
        
        await supabaseService.updateFile(file.id, newFile);
        setSaveStatus('saved');
        
        setTimeout(() => {
            setSaveStatus('idle');
        }, 2000);
    }, 2000);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setStartPan({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    onPanChange?.({ x: e.clientX - startPan.x, y: e.clientY - startPan.y });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const renderPreview = () => {
    if (!file) {
      return (
        <div className="flex-1 flex flex-col items-center min-h-full justify-center text-gray-400 bg-white">
          <p className="tracking-tight">No file selected</p>
        </div>
      );
    }

    if (isEditable) {
        if (loading) return <div className="flex-1 flex items-center justify-center text-gray-500"></div>;
        
        return (
            <div className="h-full w-full relative pt-0.5">
                <Editor
                    height="100%"
                    defaultLanguage={
                        file.extension === 'js' ? 'javascript' : 
                        file.extension === 'ts' ? 'typescript' :
                        file.extension === 'py' ? 'python' :
                        file.extension === 'md' ? 'markdown' :
                        file.extension
                    }
                    value={textContent}
                    onChange={handleEditorChange}
                    options={{
                        minimap: { enabled: false },
                        scrollBeyondLastLine: false,
                        fontSize: 14,
                        wordWrap: 'on',
                        automaticLayout: true,
                    }}
                />
            </div>
        );
    }

    if (file.mime_type?.startsWith("image/")) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center h-full p-10 bg-white overflow-hidden">
          <div 
            className={`transition-transform duration-75 border border-black/20 shadow-lg inline-block ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomLevel / 100})` }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <img 
                src={file.storage_url} 
                alt={file.filename} 
                className="max-h-full max-w-full object-contain"
                draggable={false}
                onLoad={(e) => setDimensions({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
            />
          </div>
        </div>
      );
    }
    
    if (file.mime_type === "application/pdf") {
        return (
            <div className="flex-1 w-full h-full bg-white overflow-hidden flex items-center justify-center">
                <div 
                    className="w-full h-full transition-transform duration-200 border border-black/20"
                    style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
                >
                    <iframe 
                        src={`${file.storage_url}#toolbar=0`} 
                        className="w-full h-full border-none" 
                        title={file.filename}
                    />
                </div>
            </div>
        );
    }

    return (
      <div className="flex-1 flex flex-col items-center justify-center h-full space-y-4 bg-white">
        <AiOutlineFileUnknown className="w-24 h-24 text-gray-300" />
        <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900">{file.filename}</h3>
            <p className="text-sm text-gray-500 mt-2">Preview not available</p>
            <a 
                href={file.storage_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
                Download
            </a>
        </div>
      </div>
    );
  };

  const renderFooter = () => {
    if (!file) return null;
    
    const formatSize = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    let linesCount = null;
    if (isEditable && textContent) {
        linesCount = textContent.split(/\r\n|\r|\n/).length;
    }

    const getLanguageLabel = () => {
        if (!file) return '';
        const ext = file.extension;
        const mime = file.mime_type;
        
        if (ext === 'ts' || ext === 'tsx') return 'TypeScript';
        if (ext === 'js' || ext === 'jsx') return 'JavaScript';
        if (ext === 'py' || mime?.includes('python')) return 'Python';
        if (ext === 'md') return 'Markdown';
        if (ext === 'html') return 'HTML';
        if (ext === 'css') return 'CSS';
        if (ext === 'json') return 'JSON';
        if (ext === 'sql') return 'SQL';
        if (ext === 'txt') return 'Plain Text';
        
        return mime; 
    };

    return (
        <div className="h-8 border-t border-gray-200 bg-white flex items-center justify-between px-4 text-xs font-mono text-gray-500 opacity-60 select-none">
            <div className="flex space-x-4">
                <span>{formatSize(file.size_bytes)}</span>
                <span>{new Date(file.created_at).toLocaleString()}</span>
            </div>
            <div className="flex space-x-4">
                {dimensions && <span>{dimensions.width}x{dimensions.height}</span>}
                {linesCount !== null && <span>{linesCount} lines</span>}
                <span>{getLanguageLabel()}</span>
            </div>
        </div>
    );
  };

  return (
    <div className="h-full w-full bg-white overflow-hidden flex flex-col border-l border-gray-200">
      {toolbar && <div className="w-full z-10 border-b border-gray-200">{toolbar}</div>}
      <div className="flex-1 overflow-hidden flex flex-col">
        {renderPreview()}
      </div>
      {renderFooter()}
    </div>
  );
};

export { FilePreview };
