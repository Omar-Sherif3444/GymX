import { Link } from "react-router-dom";
import { FaHouse, FaMoon, FaSun } from "react-icons/fa6";
import { useTheme } from "../context/ThemeContext";
import { landingTokens } from "../components/theme";
import logoDark from "../assets/logo-dark.png";
import logoLight from "../assets/logo-light.png";

const GRADIENT =
    "bg-[linear-gradient(135deg,#ff7a1a_0%,#ff3d2e_55%,#e5214a_100%)]";

const tabClass = (active) =>
    `flex h-14 items-center justify-center rounded-xl text-base font-semibold transition-colors duration-200 ${active ? `${GRADIENT} text-white` : "text-(--lp-sub)"
    }`;

const topButton =
    "flex h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-(--lp-line) bg-(--lp-card) px-4 text-sm font-medium text-(--lp-sub) transition-colors hover:border-(--lp-orange) hover:text-(--lp-orange)";

const AuthCard = ({ isRegister, children }) => {
    const { lightMode, setLightMode } = useTheme();

    return (
        <main
            style={landingTokens(lightMode ? "light" : "dark")}
            className="flex min-h-screen w-full flex-col bg-(--lp-bg) font-(family-name:--lp-font-body) text-(--lp-ink) transition-colors duration-300"
        >
            {/* Top bar: Home on the left, dark / light mode on the right */}
            <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-8">
                <Link to="/" className={topButton}>
                    <FaHouse aria-hidden="true" />
                    Home
                </Link>

                <button type="button" onClick={() => setLightMode(!lightMode)} className={topButton}>
                    {lightMode ? <FaMoon aria-hidden="true" /> : <FaSun aria-hidden="true" />}
                    {lightMode ? "Dark mode" : "Light mode"}
                </button>
            </div>

            <div className="flex flex-1 items-center justify-center px-6 pb-10 pt-4">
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

                    {/* Form: the form's own fields get the design's colors, size and corners */}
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
                </div>
            </div>
        </main>
    );
};

export default AuthCard;