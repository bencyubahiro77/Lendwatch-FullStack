import React, { useEffect, useState, useRef } from 'react'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { sendChatMessage } from '../../store/actions/chatAction'
import { addMessage } from "../../store/slices/chatSlice"
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Sparkles, SendHorizonal } from 'lucide-react'
import MessageContent from './MessageContent'
import Chatheader from './Chatheader'
import Greeting from './Greeting';

export default function ModernChat() {
  const dispatch = useAppDispatch()
  const {
    messages,
    isTyping,
  } = useAppSelector((state) => state.chat)
  const { user } = useAppSelector((state) => state.auth);

  const [inputText, setInputText] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when messages update or bot is typing
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [messages, isTyping])

  const handleSend = () => {
    if (!inputText.trim()) return
    dispatch(
      addMessage({
        text: inputText,
        sender: 'user',
      })
    )

    dispatch(
      sendChatMessage({
        message: inputText,
      })
    )

    setInputText('')

    const textarea = document.querySelector('textarea')
    if (textarea) textarea.style.height = '44px'
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-background text-foreground transition-colors duration-200">
      <Chatheader />
      <div className="flex-1 overflow-y-auto" ref={messagesContainerRef}>
        {messages.length === 0 ? (
          <Greeting name={user?.full_name} />
        ) : (
          <div className="max-w-5xl mx-auto py-8 px-4 space-y-6">
            {messages
              .filter((msg: any) => msg.sender === 'user' || msg.text !== '')
              .map((msg: any) => (
                <div
                  key={msg.id}
                  className={`flex gap-4 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                >
                  {msg.sender === 'bot' && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Sparkles className="h-4 w-4 text-primary" />
                    </div>
                  )}
                  <div className="flex flex-col gap-2 max-w-[80%]">
                    <div
                      className={`rounded-2xl px-4 py-3 ${msg.sender === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                        }`}
                    >
                      <MessageContent text={msg.text} />
                    </div>
                  </div>
                </div>
              ))}

            {isTyping && (
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-primary" />
                </div>
                <div className="flex gap-1 items-center h-10">
                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="relative flex items-end gap-2 bg-muted/30 rounded-3xl px-3 py-2 border border-border/50">
            <Textarea
              placeholder="Ask anything ..."
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value)
                e.target.style.height = 'auto'
                e.target.style.height = e.target.scrollHeight + 'px'
              }}
              onKeyDown={handleKeyDown}
              className="flex-1 min-h-[44px] max-h-[168px] resize-none shadow-none rounded-none bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 px-2 py-3 overflow-y-auto"
              rows={1}
              style={{ height: '44px' }}
            />

            <Button
              onClick={handleSend}
              disabled={!inputText.trim()}
              size="icon"
              className="h-9 w-9 rounded-xl mb-1 shrink-0"
            >
              <SendHorizonal />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

