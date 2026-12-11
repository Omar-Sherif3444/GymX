
import { useState } from "react";
import AuthCard from "../../components/Authcard";
import { useAuth } from "../../context/AuthContext";

const Login = () => {
    const { login, userLoading } = useAuth();

    const [user, setUser] = useState({
        email: "",
        password: "",
    });

    const [error, setError] = useState("");

    const handleChange = (e) => {
        setUser({
            ...user,
            [e.target.name]: e.target.value,
        });
    };

    const handleLogin = async (e) => {

        e.preventDefault();
        setError("");

        if (!user.email || !user.password) {
            setError("Please fill in all fields.");
            return;
        }

        try {
            await login(user);
        } catch (err) {
            setError(err.message || "Login failed.");
        }
    };

    return (
        <AuthCard isRegister={false}>
            <form
                onSubmit={handleLogin}
                className="flex flex-col gap-[18px]"
            >
                {/* Email */}
                <div className="flex flex-col gap-2">
                    <label htmlFor="email" className="text-sm font-medium">
                        Email
                    </label>

                    <input
                        id="email"
                        type="email"
                        name="email"
                        placeholder="you@example.com"
                        value={user.email}
                        onChange={handleChange}
                        required
                        className="w-full h-[54px] rounded-[13px] px-[15px] outline-none border border-[#ff8fa340] focus:border-[#ff5a1f] transition bg-transparent"
                    />
                </div>

                {/* Password */}
                <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                        <label htmlFor="password" className="text-sm font-medium">
                            Password
                        </label>

                        <button
                            type="button"
                            className="text-[11px] font-semibold tracking-wide text-[#ff764c]"
                        >
                            FORGOT PASSWORD?
                        </button>
                    </div>

                    <input
                        id="password"
                        type="password"
                        name="password"
                        placeholder="Your password"
                        value={user.password}
                        onChange={handleChange}
                        required
                        className="w-full h-[54px] rounded-[13px] px-[15px] outline-none border border-[#ff8fa340] focus:border-[#ff5a1f] transition bg-transparent"
                    />
                </div>

                {/* Error */}
                {error && (
                    <p className="text-sm text-red-500">
                        {error}
                    </p>
                )}

                {/* Login button */}
                <button
                    type="submit"
                    disabled={userLoading}
                    className="bg-grad w-full h-[54px] rounded-[13px] text-white font-semibold transition hover:opacity-90 disabled:opacity-60"
                >
                    {userLoading ? "Logging in..." : "Log in"}
                </button>
            </form>
        </AuthCard>
    );
};

export default Login;
