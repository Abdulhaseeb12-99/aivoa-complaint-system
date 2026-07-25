import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  messages: [], // { id, role: "user" | "assistant", content, created_at }
  sending: false,
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setMessages(state, action) {
      state.messages = action.payload;
    },
    addMessage(state, action) {
      state.messages.push(action.payload);
    },
    setSending(state, action) {
      state.sending = action.payload;
    },
    clearMessages(state) {
      state.messages = [];
    },
  },
});

export const { setMessages, addMessage, setSending, clearMessages } = chatSlice.actions;
export default chatSlice.reducer;
