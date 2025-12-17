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
    RadioGroup,
    FormControl,
    FormControlLabel,
    FormLabel,
    Radio,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import { useRegisteruserMutation } from "../utils/authAPI";

export default function SignupForm() {
    const [showPassword, setShowPassword] = useState(false);
    const [form, setForm] = useState({
        username: "",
        email: "",
        password: "",
        gender: "",
    });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const [RegisterUser] = useRegisteruserMutation();
    const navigate = useNavigate();

    const handleSubmit = async () => {
        try {
            await RegisterUser(form).unwrap();
            navigate("/signin");
        } catch (error) {
            console.error(error);
        }
    };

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
                        label="User Name"
                        name="username"
                        fullWidth
                        variant="outlined"
                        margin="normal"
                        value={form.username}
                        onChange={handleChange}
                    />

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

                    <FormControl sx={{ mt: 2 }}>
                        <FormLabel>Gender</FormLabel>
                        <RadioGroup
                            name="gender"
                            value={form.gender}
                            onChange={handleChange}
                            row
                        >
                            <FormControlLabel
                                value="male"
                                control={<Radio />}
                                label="Male"
                            />
                            <FormControlLabel
                                value="female"
                                control={<Radio />}
                                label="Female"
                            />
                        </RadioGroup>
                    </FormControl>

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
                        Already have an account? <strong><Link to={"/signin"}>Login</Link></strong>
                    </Typography>
                </CardContent>
            </Card>
        </Box>
    );
}
