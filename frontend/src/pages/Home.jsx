import React, { useEffect, useState, useRef } from "react";
import {
    Box,
    Typography,
    Avatar,
    List,
    ListItem,
    ListItemAvatar,
    ListItemText,
    Divider,
    TextField,
    IconButton,
    Paper,
    Button,
} from "@mui/material";
import SendIcon from '@mui/icons-material/Send';
import CircleIcon from '@mui/icons-material/Circle';
import { useGetOtherUsersQuery, useLogoutuserMutation } from "../utils/authAPI";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useGetMsgsQuery } from "../utils/convertionAPI";
import { socket } from "../../socket";
import { addMessage, setMessages, setOnlineUsers, resetMsgSlice } from "../store/msgSlice";
import { convertionAPI } from "../utils/convertionAPI";
import { authAPI } from "../utils/authAPI";

export default function Home() {

    const [selectedUser, setSelectedUser] = useState(null);
    const [message, setMessage] = useState("");

    const [logoutUser] = useLogoutuserMutation();

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const isAuthenticated = useSelector((state) => state.authSlice.isAuthenticated);
    const loggedInUser = useSelector((state) => state.authSlice.user);
    const chat = useSelector((state) => state.msgSlice.msgs);
    const onlineUsers = useSelector((state) => state.msgSlice.onlineUsers);

    const { data: userData, isLoading: userLoading } = useGetOtherUsersQuery();
    const users = userData?.data || [];

    const {
        data: msgData,
        isLoading: msgLoading,
        refetch
    } = useGetMsgsQuery(selectedUser?._id, { skip: !selectedUser });

    useEffect(() => {
        if (msgData?.data?.messages) {
            dispatch(setMessages(msgData.data.messages));
        }
    }, [msgData, dispatch, loggedInUser, selectedUser]);

    useEffect(() => {

        socket.on("online-users", (users) => {
            dispatch(setOnlineUsers(users));
        });

        socket.on("recive-msg", (msg) => {
            console.log("recive:", msg);
            dispatch(addMessage(msg));
        });

        socket.on("message-send", (msg) => {
            dispatch(addMessage(msg));
        });

        return () => {
            socket.off("online-users");
            socket.off("recive-msg");
            socket.off("message-send");
        };

    }, [loggedInUser])

    const sendMsgSubmit = () => {
        if (!message.trim() || !selectedUser) return;

        socket.emit("send-message", {
            message,
            senderId: loggedInUser?._id,
            reciverId: selectedUser?._id,
        });

        setMessage("");
    };

    const logoutSubmit = async () => {
        try {

            dispatch(resetMsgSlice());
            setSelectedUser(null);

            await logoutUser().unwrap();

            dispatch(convertionAPI.util.resetApiState());
            dispatch(authAPI.util.resetApiState?.());

            navigate("/signin");
        } catch (error) {
            console.error(error);
        }
    };

    const selectUser = (user) => {
        if (selectedUser?._id === user._id) return;
        setSelectedUser(user);
        dispatch(setMessages([]));
        setTimeout(() => refetch(), 100);
    }

    const isOnline = (userId) => {
        const result = onlineUsers.some((o) => o === userId);
        return result
    }

    useEffect(() => {
        if (!isAuthenticated || !loggedInUser) {
            navigate("/signin");
        }
    }, [isAuthenticated, loggedInUser, navigate]);

    const scrollRef = useRef();

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chat, selectedUser]);

    if (userLoading || msgLoading) return <h1>Loading...</h1>;

    return (
        <Box sx={{ display: "flex", height: "100vh", bgcolor: "#f5f5f5" }}>

            <Paper
                elevation={3}
                sx={{
                    width: "25%",
                    minWidth: 250,
                    bgcolor: "white",
                    borderRight: "1px solid #ddd",
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                <Typography
                    variant="h6"
                    sx={{ p: 2, borderBottom: "1px solid #eee", fontWeight: "bold" }}
                >
                    Chats
                </Typography>

                <List sx={{ overflowY: "auto", flexGrow: 1 }}>
                    {users.map((user) => (
                        <ListItem
                            button
                            key={user._id}
                            selected={selectedUser?._id === user._id}
                            onClick={() => selectUser(user)}
                        >
                            <ListItemAvatar>
                                <Avatar>{user.username[0]}</Avatar>
                            </ListItemAvatar>
                            <ListItemText
                                primary={user.username}
                                secondary={
                                    <span
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            color: isOnline(user?._id) ? "green" : "gray",
                                            fontSize: "13px",
                                        }}
                                    >
                                        <CircleIcon sx={{ fontSize: 10, mr: 0.5 }} />
                                        {isOnline(user?._id) ? "Online" : "Offline"}
                                    </span>
                                }
                            />
                        </ListItem>
                    ))}
                </List>

                <Button
                    variant="contained"
                    color="error"
                    sx={{
                        m: 2,
                        py: 1.2,
                        borderRadius: 2,
                        fontWeight: "bold",
                    }}
                    onClick={logoutSubmit}
                >
                    Logout
                </Button>

            </Paper>

            <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>

                <Paper
                    elevation={3}
                    sx={{
                        p: 2,
                        display: "flex",
                        alignItems: "center",
                        borderBottom: "1px solid #ddd",
                    }}
                >
                    {selectedUser ? (
                        <>
                            <Avatar sx={{ mr: 2 }}>{selectedUser.username[0]}</Avatar>
                            <Box>
                                <Typography variant="h6">{selectedUser.username}</Typography>
                                <Typography
                                    variant="body2"
                                    color={isOnline ? "green" : "gray"}
                                >
                                    {isOnline(selectedUser?._id) ? "Online" : "Offline"}
                                </Typography>
                            </Box>
                        </>
                    ) : (
                        <Typography>Select a user to start chatting</Typography>
                    )}
                </Paper>

                <Box
                    sx={{
                        flexGrow: 1,
                        p: 2,
                        overflowY: "auto",
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                    }}
                >
                    {selectedUser ? (
                        chat.length <= 0 ? (

                            <Typography>No Message Found</Typography>

                        ) : (
                            chat.map((msg, index) => (
                                <Box
                                    key={msg?._id}
                                    ref={index === chat.length - 1 ? scrollRef : null}
                                    sx={{
                                        alignSelf: msg.senderId === loggedInUser?._id ? "flex-end" : "flex-start",
                                        bgcolor: msg.senderId === loggedInUser?._id ? "#1976d2" : "#e0e0e0",
                                        color: msg.senderId === loggedInUser?._id ? "white" : "black",
                                        p: 1.5,
                                        borderRadius: 2,
                                        maxWidth: "70%",
                                    }}
                                >
                                    <Typography>{msg.message}</Typography>
                                    <Typography sx={{ fontSize: "10px", opacity: 0.7 }}>
                                        {new Date(msg.createdAt).toLocaleString()}
                                    </Typography>
                                </Box>
                            ))
                        )

                    ) : (
                        <Typography>Choose a user from sidebar</Typography>
                    )}
                </Box>

                <Paper
                    elevation={3}
                    sx={{
                        p: 1.5,
                        display: "flex",
                        alignItems: "center",
                        borderTop: "1px solid #ddd",
                    }}
                >
                    <TextField
                        fullWidth
                        placeholder="Type a message..."
                        value={message}
                        disabled={!selectedUser}
                        onChange={(e) => setMessage(e.target.value)}
                    />
                    <IconButton
                        color="primary"
                        sx={{ ml: 1 }}
                        disabled={!selectedUser}
                        onClick={sendMsgSubmit}
                    >
                        <SendIcon />
                    </IconButton>
                </Paper>
            </Box>
        </Box>
    );
}
