import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { landingTokens } from "../components/theme";
import logoDark from "../assets/logo-dark.png";
import logoLight from "../assets/logo-light.png";

const GRADIENT =
    "bg-[linear-gradient(135deg,#ff7a1a_0%,#ff3d2e_55%,#e5214a_100%)]";

const tabClass = (active) =>
    `flex h-14 items-center justify-center rounded-xl text-base font-semibold transition-colors duration-200 ${active ? `${GRADIENT} text-white` : "text-(--lp-sub)"
    }`;

const AuthCard = ({ isRegister, children }) => {
    const { lightMode, setLightMode } = useTheme();

    return (
        <main
            style={landingTokens(lightMode ? "light" : "dark")}
            className="flex min-h-screen w-full items-center justify-center bg-(--lp-bg) px-6 py-10 font-(family-name:--lp-font-body) text-(--lp-ink) transition-colors duration-300"
        >
            <div className="w-full max-w-110">
                {/* Logo */}
                <Link to="/" aria-label="GYM X home" className="block">
                    <img
                        src={lightMode ? logoLight : logoDark}
                        alt="GYM X"
                        className="mx-auto h-auto w-full max-w-75 object-contain"
                    />
                </Link>

                {/* Tagline */}
                <p className="mb-10 mt-3 pl-[0.42em] text-center text-[13px] tracking-[0.42em] text-(--lp-sub)">
                    STRONGER EVERYDAY
                </p>

                {/* Login / Register */}
                <div className="mb-8 grid grid-cols-2 rounded-2xl border border-(--lp-line) bg-(--lp-card) p-1.5">
                    <Link to="/login" aria-current={!isRegister ? "page" : undefined} className={tabClass(!isRegister)}>
                        Log in
                    </Link>
                    <Link to="/register" aria-current={isRegister ? "page" : undefined} className={tabClass(isRegister)}>
                        Register
                    </Link>
                </div>

                {/* Form: the form's own inputs get the design's colors, size and corners */}
                <div className="[&_input]:h-14 [&_input]:rounded-2xl [&_input]:border [&_input]:border-(--lp-line) [&_input]:bg-(--lp-card) [&_input]:text-(--lp-ink) [&_input]:placeholder:text-(--lp-sub)/70 [&_input:focus]:border-(--lp-orange) [&_select]:h-14 [&_select]:rounded-2xl [&_select]:border [&_select]:border-(--lp-line) [&_select]:bg-(--lp-card) [&_select]:text-(--lp-ink) [&_select:focus]:border-(--lp-orange)">
                    {children}
                </div>

                {/* Footer */}
                {!isRegister && (
                    <p className="mt-8 text-center text-[15px] leading-relaxed text-(--lp-sub)">
                        Staff or gym admin? Use the same login. You’ll land on your gym’s
                        dashboard.
                    </p>
                )}

                {/* Theme switch */}
                <button
                    type="button"
                    onClick={() => setLightMode(!lightMode)}
                    className="mx-auto mt-6 block cursor-pointer text-xs text-(--lp-sub) transition-colors hover:text-(--lp-ink)"
                >
                    {lightMode ? "Switch to dark mode" : "Switch to light mode"}
                </button>
            </div>
        </main>
    );
};

export default AuthCard;