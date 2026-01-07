import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface AnalysisReportProps {
  content: string;
}

export function AnalysisReport({ content }: AnalysisReportProps) {
  return (
    <div className="bg-white rounded-xl overflow-hidden">
      <div className="p-8">
        <ReactMarkdown 
          remarkPlugins={[remarkGfm]}
          components={{
            // Títulos
            h1: ({node, ...props}) => <h1 className="text-3xl font-bold text-gray-900 mb-6 border-b pb-4 border-gray-100" {...props} />,
            h2: ({node, ...props}) => <h2 className="text-2xl font-semibold text-purple-700 mt-8 mb-4 flex items-center" {...props} />,
            h3: ({node, ...props}) => <h3 className="text-xl font-medium text-gray-800 mt-6 mb-3" {...props} />,
            
            // Texto e Listas
            p: ({node, ...props}) => <p className="text-gray-600 leading-relaxed mb-4 text-base" {...props} />,
            ul: ({node, ...props}) => <ul className="space-y-2 mb-6 ml-1" {...props} />,
            ol: ({node, ...props}) => <ol className="space-y-2 mb-6 ml-1 list-decimal list-inside" {...props} />,
            li: ({node, ...props}) => (
              <li className="flex items-start gap-2 text-gray-700">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-purple-500 flex-shrink-0" />
                <span className="flex-1">{props.children}</span>
              </li>
            ),
            
            // Destaques e Citações
            strong: ({node, ...props}) => <strong className="font-semibold text-gray-900" {...props} />,
            blockquote: ({node, ...props}) => (
              <blockquote className="border-l-4 border-purple-200 pl-4 py-2 my-4 bg-purple-50 rounded-r-lg italic text-gray-700" {...props} />
            ),
            
            // Tabelas
            table: ({node, ...props}) => <div className="overflow-x-auto my-6 custom-scrollbar"><table className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg" {...props} /></div>,
            thead: ({node, ...props}) => <thead className="bg-gray-50" {...props} />,
            th: ({node, ...props}) => <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider" {...props} />,
            td: ({node, ...props}) => <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 border-t border-gray-100" {...props} />,
            
            // Links
            a: ({node, ...props}) => <a className="text-blue-600 hover:text-blue-800 underline transition-colors" target="_blank" rel="noopener noreferrer" {...props} />,
            
            // Separador
            hr: ({node, ...props}) => <hr className="my-8 border-gray-200" {...props} />,
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
