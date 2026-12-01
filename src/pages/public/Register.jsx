
import { useState } from "react";
import AuthCard from "../../components/Authcard";
import { useAuth } from "../../context/AuthContext";

const Register = () => {
    const { register, userLoading } = useAuth();

    const [user, setUser] = useState({
        name: "",
        gender: "",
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

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");

        if (
            !user.name ||
            !user.gender ||
            !user.email ||
            !user.password
        ) {
            setError("Please fill in all fields.");
            return;
        }

        try {
            await register(user);
        } catch (err) {
            setError(err.message || "Registration failed.");
        }
    };

    return (
        <AuthCard isRegister={true}>
            <form
                onSubmit={handleRegister}
                className="flex flex-col gap-[18px]"
            >
                {/* Name */}
                <div className="flex flex-col gap-2">
                    <label htmlFor="name" className="text-sm font-medium">
                        Name
                    </label>

                    <input
                        id="name"
                        type="text"
                        name="name"
                        placeholder="Your name"
                        value={user.name}
                        onChange={handleChange}
                        required
                        className="w-full h-[54px] rounded-[13px] px-[15px] outline-none border border-[#ff8fa340] focus:border-[#ff5a1f] transition bg-transparent"
                    />
                </div>

                {/* Gender */}
                <div className="flex flex-col gap-2">
                    <label htmlFor="gender" className="text-sm font-medium">
                        Gender
                    </label>

                    <select
                        id="gender"
                        name="gender"
                        value={user.gender}
                        onChange={handleChange}
                        required
                        className="w-full h-[54px] rounded-[13px] px-[15px] outline-none border border-[#ff8fa340] focus:border-[#ff5a1f] transition bg-transparent"
                    >
                        <option value="" disabled>
                            Select gender
                        </option>

                        <option value="male">Male</option>
                        <option value="female">Female</option>
                    </select>
                </div>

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
                    <label htmlFor="password" className="text-sm font-medium">
                        Password
                    </label>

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

                {/* Register button */}
                <button
                    type="submit"
                    disabled={userLoading}
                    className="bg-grad w-full h-[54px] rounded-[13px] text-white font-semibold transition hover:opacity-90 disabled:opacity-60"
                >
                    {userLoading ? "Creating account..." : "Create account"}
                </button>
            </form>
        </AuthCard>
    );
};

export default Register;
