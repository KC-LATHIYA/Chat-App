import React, { useState, useEffect } from "react";
import {
    Box,
    Button,
    Card,
    CardContent,
    TextField,
    Typography,
    InputAdornment,
    IconButton,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import { useLoginuserMutation } from "../utils/authAPI";
import { useSelector } from "react-redux";

export default function SigninForm() {
    const [showPassword, setShowPassword] = useState(false);
    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const user = useSelector((state) => state.authSlice.user);
    const isAuthenticated = useSelector((state) => state.authSlice.isAuthenticated);
    const [Loginuser] = useLoginuserMutation();
    const navigate = useNavigate();

    const handleSubmit = async () => {
        try {
            await Loginuser(form).unwrap();
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        if (user && isAuthenticated) {
            navigate("/");
        }
    }, [user,isAuthenticated, navigate])

    return (
        <Box
            sx={{
                height: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#f5f5f5",
                padding: 2,
            }}
        >
            <Card sx={{ width: "100%", maxWidth: 400, padding: 2 }}>
                <CardContent>
                    <Typography variant="h5" fontWeight="bold" mb={2} textAlign="center">
                        Create Account
                    </Typography>

                    <TextField
                        label="Email Address"
                        name="email"
                        type="email"
                        fullWidth
                        variant="outlined"
                        margin="normal"
                        value={form.email}
                        onChange={handleChange}
                    />

                    <TextField
                        label="Password"
                        name="password"
                        fullWidth
                        variant="outlined"
                        margin="normal"
                        type={showPassword ? "text" : "password"}
                        value={form.password}
                        onChange={handleChange}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        onClick={() => setShowPassword(!showPassword)}
                                        edge="end"
                                    >
                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />

                    <Button
                        fullWidth
                        variant="contained"
                        size="large"
                        sx={{ mt: 2 }}
                        onClick={handleSubmit}
                    >
                        Sign Up
                    </Button>

                    <Typography mt={2} textAlign="center">
                        Already have an account? <strong><Link to={"/signup"}>Sign up</Link></strong>
                    </Typography>
                </CardContent>
            </Card>
        </Box>
    );
}
