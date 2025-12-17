import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const BASE_URL = "http://localhost:3000/msg"

export const convertionAPI = createApi({
    reducerPath: "api",
    baseQuery: fetchBaseQuery({
        baseUrl: BASE_URL,
        credentials: "include"
    }),
    tagTypes: ["msg"],
    endpoints: (builder) => ({

        getMsgs: builder.query({
            query: (id) => `/get/${id}`,
            providesTags: ["msg"]
        })

    })
});

export const {
    useGetMsgsQuery,
} = convertionAPI
