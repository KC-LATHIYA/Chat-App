import { configureStore } from "@reduxjs/toolkit";
import authSlice from "./authSlice.js"
import msgSlice from "./msgSlice.js";
import { authAPI } from "../utils/authAPI.js";
import { convertionAPI } from "../utils/convertionAPI.js";

const store = configureStore({
    reducer: {
        authSlice: authSlice,
        msgSlice: msgSlice,
        convertionAPI: convertionAPI,
        [authAPI.reducerPath]: authAPI.reducer,
        [convertionAPI.reducerPath]: convertionAPI.reducer
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(authAPI.middleware, convertionAPI.middleware)
});

export default store;