import { useState } from "react";
import "../styles/login.css";
import { useNavigate } from "react-router-dom";
import axios from "axios"

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    // Use VITE_ prefix for Vite environment variables
    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    const HandleSubmit = async (e) => {
        e.preventDefault()
        try {
            const response = await axios.get(`${backendUrl}/v1/test/merchant`, {
                email: email,
            });
            localStorage.setItem("isAuthenticated", "true");
            navigate("/dashboard"); 
        } catch (error) {
            console.log(error)
        }
    }

    return (
        <div className="login-container">
            <form className="login-form" data-test-id="login-form" onSubmit={HandleSubmit}>
                <input
                    data-test-id="email-input"
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                />
                <input
                    data-test-id="password-input"
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                />
                <button data-test-id="login-button" type="submit">Login</button>
            </form>
            {error && <div className="login-error">{error}</div>}
        </div>
    );
}