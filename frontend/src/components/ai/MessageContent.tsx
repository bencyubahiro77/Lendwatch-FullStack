import ReactMarkdown from 'react-markdown'
import type { MessageContentProps } from '../../types/chat.types'

export default function MessageContent({ text }: MessageContentProps) {
  return (
    <ReactMarkdown
      components={{
        a: ({ node: _node, ...props }) => (
          <a
            {...props}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:text-blue-600 underline break-all"
          />
        ),
        p: ({ node: _node, ...props }) => (
          <p
            {...props}
            className="text-sm leading-relaxed whitespace-pre-wrap break-words"
          />
        ),
        code: ({ node: _node, ...props }) => (
          <code
            {...props}
            className="bg-black/10 rounded px-1 py-0.5 text-sm font-mono break-all whitespace-pre-wrap"
          />
        ),
        pre: ({ node: _node, ...props }) => (
          <pre
            {...props}
            className="bg-black/10 rounded p-2 overflow-x-auto text-sm font-mono whitespace-pre-wrap break-all"
          />
        )
      }}
    >
      {text}
    </ReactMarkdown>
  )
}

