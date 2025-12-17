import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { LoginUser, LogoutUser } from "../store/authSlice";

const BASE_URL = "http://localhost:3000/auth"

const baseQuery = fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: "include",
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
    let result = await baseQuery(args, api, extraOptions);

    if (result?.error?.status === 401) {

        const refreshResult = await baseQuery("/refresh-access", api, extraOptions);

        if (refreshResult?.data?.accessToken) {

            result = await baseQuery(args, api, extraOptions);

        } else {
            api.dispatch(LogoutUser());
        }
    }

    return result;
};

export const authAPI = createApi({
    reducerPath: "authAPI",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["User"],
    endpoints: (builder) => ({

        Registeruser: builder.mutation({
            query: (data) => ({
                url: "/register",
                method: "POST",
                body: data
            })
        }),

        Loginuser: builder.mutation({
            query: (data) => ({
                url: "/login",
                method: "POST",
                body: data
            }),
            async onQueryStarted(_, { queryFulfilled, dispatch }) {
                try {
                    const result = await queryFulfilled;
                    dispatch(LoginUser(result.data.data.loginUser));
                } catch (error) {
                    console.error(error);
                }
            },
            invalidatesTags: ["User"]
        }),

        Logoutuser: builder.mutation({
            query: () => ({
                url: "/logout",
                method: "POST"
            }),
            async onQueryStarted(_, { queryFulfilled, dispatch }) {
                try {
                    await queryFulfilled,
                        dispatch(LogoutUser());
                } catch (error) {
                    console.error(error);
                }
            },
            invalidatesTags: ["User"]
        }),

        Myprofile: builder.query({
            query: () => "/my-profile",
            async onQueryStarted(_, { queryFulfilled, dispatch }) {
                try {
                    const result = await queryFulfilled;
                    dispatch(LoginUser(result.data.data));
                } catch (error) {
                    console.error(error);
                }
            },
            providesTags: ["User"]
        }),

        getOtherUsers:builder.query({
            query:() => "/getusers",
            providesTags:["User"]
        })

    })
});

export const {
    useLoginuserMutation,
    useRegisteruserMutation,
    useMyprofileQuery,
    useLogoutuserMutation,
    useGetOtherUsersQuery
} = authAPI