import React from "react"
import { IoMdClose } from "react-icons/io"

interface CellInfoModalProps {
  roomName: string
  files: { extension: string; size_bytes?: number }[]
  onClose: () => void
}

export const CellInfoModal: React.FC<CellInfoModalProps> = ({
  roomName,
  files,
  onClose,
}) => {
  const totalSize = files.reduce((acc, curr) => acc + (curr.size_bytes || 0), 0)
  
  const extCounts: Record<string, number> = {}
  files.forEach((f) => {
    const ext = f.extension.toLowerCase().replace(".", "") || "unknown"
    extCounts[ext] = (extCounts[ext] || 0) + 1
  })
  
  const uniqueExtensions = Object.keys(extCounts).sort()

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["bytes", "kb", "mb", "gb", "tb"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + sizes[i]
  }

  const metadata = [
    { label: "Total files", value: files.length.toString() },
    { label: "Total size", value: formatSize(totalSize) },
    { label: "File types", value: uniqueExtensions.join(", ") || "None" },
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center animate-in 
      fade-in duration-200"
    >
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="relative bg-white rounded-lg shadow-xl w-full max-w-md 
        overflow-hidden p-6 m-4"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900 truncate pr-4">
            {roomName}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <IoMdClose className="w-6 h-6" />
          </button>
        </div>
        
        <div
          className="flex flex-col border border-gray-200 rounded-md 
          overflow-hidden"
        >
          {metadata.map((item, index) => (
            <div
              key={item.label}
              className={`flex justify-between items-center p-4 
              ${index !== metadata.length - 1 ? "border-b border-gray-200" : ""} 
              hover:bg-gray-50 transition-colors`}
            >
              <span className="text-gray-500 text-sm font-medium">
                {item.label}
              </span>
              <span
                className="text-gray-900 text-sm text-right font-mono truncate 
                ml-4 select-all max-w-[60%]"
              >
                  {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
