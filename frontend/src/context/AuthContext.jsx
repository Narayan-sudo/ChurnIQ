
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState("");

    // Validate the saved JWT with the backend.
    const validateSession = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            setUser(null);
            setAuthError("");
            setLoading(false);
            return false;
        }

        setLoading(true);
        setAuthError("");

        try {
            const response = await api.get("/auth/me");

            setUser(response.data.user);
            setAuthError("");
            setLoading(false);

            return true;

        } catch (error) {
            const status = error.response?.status;

            if (status === 401 || status === 403 || status === 404) {
                localStorage.removeItem("token");
                setUser(null);
                setAuthError("");
            } else {
                setAuthError(
                    "Unable to verify your session. Check your backend connection and try again."
                );
            }

            setLoading(false);
            return false;
        }
    };

    // Run validation when the application starts.
    useEffect(() => {
        validateSession();
    }, []);

    // Login and verify the newly received token.
    const login = async (token) => {
        localStorage.setItem("token", token);

        const isValid = await validateSession();

        if (!isValid) {
            localStorage.removeItem("token");
            setUser(null);

            throw new Error(
                authError || "Unable to establish your session."
            );
        }
    };

    // Clear the current session.
    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
        setAuthError("");
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                authError,
                login,
                logout,
                validateSession
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside an AuthProvider."
        );
    }

    return context;
}
