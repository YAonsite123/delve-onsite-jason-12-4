
import { SiTypescript, SiJavascript, SiPython, SiHtml5, SiCss3, SiReact, SiMarkdown } from "react-icons/si";
import { FaImage, FaRegCirclePlay, FaFileCode } from "react-icons/fa6";
import { IoDocumentTextSharp } from "react-icons/io5";
import React from "react";

export const getMostFrequentExtension = (exts: string[]) => {
  if (exts.length === 0) return null;
  const counts: Record<string, number> = {};
  exts.forEach(ext => {
    const clean = ext.toLowerCase().replace('.', '');
    counts[clean] = (counts[clean] || 0) + 1;
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

export const formatBytes = (bytes: number, decimals = 2) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export const isFileEditable = (extension: string, mimeType?: string) => {
  if (mimeType?.startsWith("text/") || 
      mimeType === "application/json" ||
      mimeType === "application/javascript" ||
      mimeType === "application/xml") {
      return true;
  }
  
  const editableExts = ["md", "ts", "tsx", "js", "jsx", "py", "html", "css", "txt", "json", "sql", "xml", "yaml", "yml"];
  return editableExts.includes(extension.toLowerCase());
};

export const getLanguageName = (ext: string | null, mimeType?: string) => {
    if (!ext) return "Unknown";
    
    // Prioritize specific extensions
    switch (ext.toLowerCase()) {
        case 'ts': return 'TypeScript';
        case 'tsx': return 'TypeScript React';
        case 'js': return 'JavaScript';
        case 'jsx': return 'JavaScript React';
        case 'py': return 'Python';
        case 'html': return 'HTML';
        case 'css': return 'CSS';
        case 'md': return 'Markdown';
        case 'json': return 'JSON';
        case 'sql': return 'SQL';
        case 'png': return 'PNG Image';
        case 'jpg':
        case 'jpeg': return 'JPEG Image';
        case 'gif': return 'GIF Image';
        case 'svg': return 'SVG Image';
        case 'pdf': return 'PDF Document';
        case 'doc': 
        case 'docx': return 'Word Document';
        case 'txt': return 'Text File';
        case 'mp3': return 'Audio';
        case 'mp4': return 'Video';
    }

    // Fallback to mime type if available
    if (mimeType) {
       if (mimeType.includes('python')) return 'Python';
       return mimeType;
    }

    return ext.toUpperCase();
}

export const renderFileIcon = (ext: string | null) => {
  if (!ext) return <FaFileCode className="w-4 h-4 opacity-40" />; // Default

  switch (ext) {
    // Code
    case 'ts':
    case 'tsx':
      return <SiTypescript className="w-4 h-4 text-blue-600" />;
    case 'js':
    case 'jsx':
      return <SiJavascript className="w-4 h-4 text-yellow-500" />;
    case 'py':
      return <SiPython className="w-4 h-4 text-blue-500" />;
    case 'html':
      return <SiHtml5 className="w-4 h-4 text-orange-600" />;
    case 'css':
      return <SiCss3 className="w-4 h-4 text-blue-500" />;
    case 'md':
      return <SiMarkdown className="w-4 h-4 text-black" />;
    
    // Images
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'gif':
    case 'svg':
    case 'webp':
      return <FaImage className="w-4 h-4 text-purple-500" />;
    
    // Documents
    case 'pdf':
    case 'doc':
    case 'docx':
    case 'txt':
      return <IoDocumentTextSharp className="w-4 h-4 text-blue-400" />;

    // Media
    case 'mp3':
    case 'mp4':
    case 'wav':
    case 'mov':
      return <FaRegCirclePlay className="w-4 h-4 text-red-500" />;
      
    default:
      return <FaFileCode className="w-4 h-4 opacity-40" />;
  }
}

