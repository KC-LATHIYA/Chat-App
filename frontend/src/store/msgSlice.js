import { createSlice } from "@reduxjs/toolkit";

const msgSlice = createSlice({
    name: "msgSlice",
    initialState: {
        msgs: [],
        onlineUsers: []
    },
    reducers: {
        setMessages: (state, action) => {
            state.msgs = action.payload || []
        },
        addMessage: (state, action) => {
            const exist = state.msgs.some((m) => m?._id === action.payload._id);
            if (!exist) {
                state.msgs.push(action.payload);
            }
        },
        setOnlineUsers: (state, action) => {
            state.onlineUsers = action.payload
        },
        resetMsgSlice: (state) => {
            state.msgs = [];
            state.onlineUsers = [];
        }
    }
});

export const { addMessage, setOnlineUsers, setMessages, resetMsgSlice } = msgSlice.actions;
export default msgSlice.reducer