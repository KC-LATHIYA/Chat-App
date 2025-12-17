import User from "../model/user.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";

const generateTokens = async (userId) => {
    const user = await User.findById(userId)

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const refreshToken = user.generateRefreshToken();
    const accessToken = user.generateAccessToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return {
        refreshToken,
        accessToken
    }
}

const loginUser = asyncHandler(async function (req, res) {
    const { email, password } = req.body

    if (!email || !password) {
        throw new ApiError(401, "All info requied");
    }

    const user = await User.findOne({ email });

    if (!user) {
        throw new ApiError(404, "User with this email not exist");
    }

    const isPasswordMatch = await user.ComparePassword(password);

    if (!isPasswordMatch) {
        throw new ApiError(400, "Invalid password");
    }

    const { accessToken, refreshToken } = await generateTokens(user._id);

    const loginUser = await User.findById(user._id).select("-password -refreshToken");

    const option = {
        httpOnly: true,
        secure: true
    }

    res.status(200)
        .cookie("accessToken", accessToken, option)
        .cookie("refreshToken", refreshToken, option)
        .json(
            new ApiResponse(
                200,
                { accessToken, refreshToken, loginUser },
                "User login successfully"
            )
        )

});

const registerUser = asyncHandler(async function (req, res) {
    const { username, gender, email, password } = req.body

    if (!username || !gender || !email || !password) {
        throw new ApiError(401, "All info requied");
    }

    const userExisted = await User.findOne({ email });

    if (userExisted) {
        throw new ApiError(400, "User With This Email Already Existed"); ઇ
    }

    const user = await User.create({
        username,
        gender,
        email,
        password
    });

    const createdUser = await User.findById(user._id).select("-password -refreshToken");

    if (!createdUser) {
        throw new ApiError(500, "something went wrong");
    }

    res.status(200)
        .json(
            new ApiResponse(
                200,
                createdUser,
                "User register successfully"
            )
        )

});

const getMyProfile = asyncHandler(async function (req, res) {
    const userId = req.user?._id;

    if (!userId) {
        throw new ApiError(400, "User Id not Found");
    }

    const user = await User.findById(userId).select("-password -refreshToken");

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    res.status(200)
        .json(
            new ApiResponse(
                200,
                user,
                "User details fetched successfully"
            )
        )

});

const logoutUser = asyncHandler(async function (req, res) {
    const userId = req.user._id

    if (!userId) {
        throw new ApiError(400, "User Id not Found");
    }

    const user = await User.findById(userId);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    user.refreshToken = undefined;
    await user.save({ validateBeforeSave: false });

    const option = {
        httpOnly: true,
        secure: true
    }

    res.status(200)
        .clearCookie("accessToken", option)
        .clearCookie("refreshToken", option)
        .json(
            new ApiResponse(
                200,
                {},
                "User logout successfully"
            )
        )

});

const refreshAccessToken = asyncHandler(async function (req, res) {
    const inCommingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if (!inCommingRefreshToken) {
        throw new ApiError(400, "Token not found");
    }

    const decodedToken = jwt.verify(inCommingRefreshToken, process.env.REFRESH_TOKEN_SECRET);

    const user = await User.findById(decodedToken._id);

    if (!user) {
        throw new ApiError(401, "Unauthorized User");
    }

    if (inCommingRefreshToken !== user.refreshToken) {
        throw new ApiError(401, "RefreshToken expired or used");
    }

    const { refreshToken, accessToken } = await generateTokens(user._id);

    const option = {
        httpOnly: true,
        secure: true
    }

    res.status(200)
        .cookie("accessToken", accessToken, option)
        .cookie("refreshToken", refreshToken, option)
        .json(
            new ApiResponse(
                200,
                { accessToken, refreshToken },
                "Access token updated"
            )
        )

});

const getOtherUsers = asyncHandler(async function (req, res) {
    const userId = req.user?._id;

    if (!userId) {
        throw new ApiError(401, "User id not found");
    }

    const users = await User.find({ _id: { $ne: userId } }).select("-password -refresh-token");

    res.status(200)
        .json(
            new ApiResponse(
                200,
                users,
                "All users fetched successfully"
            )
        )

})

export {
    loginUser,
    registerUser,
    getMyProfile,
    logoutUser,
    refreshAccessToken,
    getOtherUsers
}