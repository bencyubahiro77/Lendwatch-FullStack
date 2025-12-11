import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { ChatState } from '../../types/chat.types'
import { sendChatMessage } from '../actions/chatAction'


const initialState: ChatState = {
    messages: [],
    isTyping: false,
    error: null
}

const chatSlice = createSlice({
    name: 'chat',
    initialState,
    reducers: {
        addMessage: (state, action: PayloadAction<{ text: string; sender: 'user' | 'bot'; }>) => {
            state.messages.push({
                id: Date.now() + Math.random(),
                text: action.payload.text,
                sender: action.payload.sender,
                timestamp: new Date().toISOString()
            })
        },
        startBotMessage: (state) => {
            state.messages.push({
                id: Date.now() + Math.random(),
                text: '',
                sender: 'bot',
                timestamp: new Date().toISOString(),
            })
            state.isTyping = true
        },
        updateLastBotMessage: (state, action: PayloadAction<string>) => {
            const lastMessage = state.messages[state.messages.length - 1]
            if (lastMessage && lastMessage.sender === 'bot') {
                // If this is the first chunk (message was empty), hide typing indicator
                if (lastMessage.text === '' && action.payload !== '') {
                    state.isTyping = false
                }
                lastMessage.text = action.payload
            }
        },
        finishBotMessage: (state) => {
            state.isTyping = false
        },
        clearMessages: (state) => {
            state.messages = []
            state.error = null
        },
        setTyping: (state, action: PayloadAction<boolean>) => {
            state.isTyping = action.payload
        }
    },

    extraReducers: (builder) => {
        builder

            .addCase(sendChatMessage.pending, (state) => {
                state.isTyping = true
            })
            .addCase(sendChatMessage.rejected, (state, action) => {
                state.isTyping = false
                state.error = action.payload ?? 'Unknown error'
                // Add error message if no bot message exists yet
                const lastMessage = state.messages[state.messages.length - 1]
                if (!lastMessage || lastMessage.sender !== 'bot' || lastMessage.text !== '') {
                    state.messages.push({
                        id: Date.now() + Math.random(),
                        text: 'Sorry, I encountered an error. Please try again.',
                        sender: 'bot',
                        timestamp: new Date().toISOString(),
                    })
                } else {
                    // Update the empty bot message with error
                    lastMessage.text = 'Sorry, I encountered an error. Please try again.'
                }
            })
    }
})

export const { addMessage, startBotMessage, updateLastBotMessage, finishBotMessage, clearMessages, setTyping } = chatSlice.actions
export default chatSlice.reducer