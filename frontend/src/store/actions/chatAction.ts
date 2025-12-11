import { createAsyncThunk } from '@reduxjs/toolkit';
import { API_ENDPOINTS, API_BASE_URL } from '@/config/api';
import type { SendChatMessageArgs } from '../../types/chat.types'
import { startBotMessage, updateLastBotMessage, finishBotMessage } from '../slices/chatSlice'

export const sendChatMessage = createAsyncThunk<
    void,
    SendChatMessageArgs,
    { rejectValue: string }
>(
    'chat/sendChatMessage',
    async ({ message }, { rejectWithValue, dispatch }) => {
        try {
            dispatch(startBotMessage())

            // Get token from localStorage
            const token = localStorage.getItem('access_token');

            const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.CHAT}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token && { 'Authorization': `Bearer ${token}` }),
                },
                credentials: 'include',
                body: JSON.stringify({ user_message: message }),
            })

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }

            if (!response.body) {
                throw new Error('No response body')
            }

            const reader = response.body.getReader()
            const decoder = new TextDecoder()
            let buffer = ''

            while (true) {
                const { done, value } = await reader.read()
                if (done) {
                    break
                }
                const chunk = decoder.decode(value, { stream: true })

                // Extract [[ID]] if present
                if (chunk.includes('[[ID]]')) {
                    const [text] = chunk.split('[[ID]]')
                    if (text) {
                        buffer += text
                        dispatch(updateLastBotMessage(buffer))
                    }
                    continue
                }

                buffer += chunk
                dispatch(updateLastBotMessage(buffer))
            }
            dispatch(finishBotMessage())
        } catch (error: any) {
            dispatch(finishBotMessage())
            return rejectWithValue(error.message || 'Failed to send message')
        }
    }
)