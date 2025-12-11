export interface ChatMessage {
  id: number
  text: string
  sender: 'user' | 'bot'
  timestamp: string
  file?: {
    name: string
    size: number
    lines?: number
  }
}

export interface MessageContentProps {
  text: string
}

export interface SendChatMessageArgs {
  message: string
  model?: string
  previousResponseId?: string | null
  components?: string[]
  fileContent?: string
  fileName?: string
}

export interface ChatState {
  messages: ChatMessage[]
  isTyping: boolean
  previousResponseId?: string | null
  selectedComponents?: string[]
  backendStatus?: 'online' | 'offline' | 'unknown'
  error?: string | null
  uploadedFile?: UploadedFile | null
  selectedModel?: string
  webSearchEnabled?: boolean
}

export interface UploadedFile {
  name: string
  content: string
  size: number
  lines?: number
}