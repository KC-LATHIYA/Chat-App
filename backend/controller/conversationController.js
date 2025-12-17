import Conversation from "../model/conversation.js";
import Message from "../model/message.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";

const getMessages = asyncHandler(async function (req, res) {
    const senderId = req.user?._id;
    const { reciverId } = req.params;

    if (!senderId || !reciverId) {
        throw new ApiError(401, "All info required");
    }

    const conversation = await Conversation.findOne({
        participants: { $all: [senderId, reciverId] }
    }).populate("messages");

    if (!conversation) {
        const conversation = await Conversation.create({
            participants: [senderId, reciverId]
        });

        return res.status(200)
            .json(
                new ApiResponse(
                    200,
                    conversation,
                    "conversation get successfully"
                )
            )

    }

    res.status(200)
        .json(
            new ApiResponse(
                200,
                conversation,
                "conversation get successfully"
            )
        )

});

export {
    getMessages
}