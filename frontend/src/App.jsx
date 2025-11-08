import React, { useState, useEffect, createContext, useContext } from 'react';
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Link,
    useNavigate,
    Navigate,
    useLocation
} from 'react-router-dom';
import HomePage from './pages/HomePage';
import axios from 'axios';
import './App.css';

/*
    Inline styles removed. Use CSS classes defined in index.css and App.css.
    BEM-like classNames used: .nav, .nav__title, .nav__links, .auth, .auth__form, .auth__input, .btn, .btn--primary,
    .glass, .upload, .upload__file-btn, .upload__selected, .result-card, .result-status--ok, .result-status--bad, .history__item
*/


// --- Authentication Context ---
const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem('token'));

    // Set the base URL for all axios requests
    axios.defaults.baseURL = 'http://localhost:5000';

    const login = (newToken) => {
        setToken(newToken);
        localStorage.setItem('token', newToken);
        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    };

    const logout = () => {
        setToken(null);
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
    };

    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
    }, [token]);

    return (
        <AuthContext.Provider value={{ token, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

// --- Protected Route Component ---
const ProtectedRoute = ({ children }) => {
    const { token } = useAuth();
    if (!token) {
        return <Navigate to="/" replace />;
    }
    return children;
};

// --- Navigation Component ---
const Navigation = () => {
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const location = useLocation();
    const isResultsPage = location.pathname === '/results';

    return (
        <header id="app-header" className="glass nav">
            <Link to="/" className="brand-title nav__title">Tumor Detection AI</Link>
            <div className="nav__links">
                {token ? (
                    <>
                        {isResultsPage ? (
                            <Link to="/" className="nav__link">Home</Link>
                        ) : (
                            <Link to="/results" className="nav__link">View Model Results</Link>
                        )}
                        <button onClick={handleLogout} className="btn btn--primary">Logout</button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="nav__link">Login</Link>
                        <Link to="/register" className="btn btn--primary">Register</Link>
                    </>
                )}
            </div>
        </header>
    );
};

// --- Page Components ---

const LoginPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await axios.post('/auth/login', { username, password });
            login(res.data.access_token);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.msg || 'Login failed');
        }
    };

    return (
        <div className="auth glass auth--login">
            <h2 className="center">Login</h2>
            <form onSubmit={handleSubmit} className="auth__form">
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="auth__input"
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="auth__input"
                    required
                />
                {error && <p className="error">{error}</p>}
                <button type="submit" className="btn btn--primary">Login</button>
            </form>
        </div>
    );
};

const RegisterPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        try {
            await axios.post('/auth/register', { username, password });
            setMessage('Registration successful! Redirecting to login...');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError(err.response?.data?.msg || 'Registration failed');
        }
    };

    return (
        <div className="auth glass auth--register">
            <h2 className="center">Register</h2>
            <form onSubmit={handleSubmit} className="auth__form">
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="auth__input"
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="auth__input"
                    required
                />
                {error && <p className="error">{error}</p>}
                {message && <p className="success center">{message}</p>}
                <button type="submit" className="btn btn--primary">Register</button>
            </form>
        </div>
    );
};

// --- Dashboard Components ---

const UploadComponent = ({ onUploadSuccess }) => {
    const [file, setFile] = useState(null);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    // --- THIS IS THE FIX (Part 1) ---
    // This ID is used to connect the label to the hidden input
    const fileInputId = "file-upload-input";

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            setError('Please select a file.');
            return;
        }
        setError('');
        setResult(null);
        setIsLoading(true);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await axios.post('/api/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setResult(res.data);
            onUploadSuccess(); // This will tell the History component to refresh
        } catch (err) {
            setError(err.response?.data?.msg || 'Upload failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="glass card-area">
            <h3>New Prediction</h3>
            <form onSubmit={handleSubmit} className="upload__form">
                
                {/* --- THIS IS THE FIX (Part 2) --- */}
                
                {/* 1. This is the new "button" the user clicks */}
                <label htmlFor={fileInputId} className="btn btn--primary upload__file-btn">
                    Choose File
                </label>
                
                {/* 2. This is the actual file input, which we hide */}
                <input
                    type="file"
                    id={fileInputId}
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files[0])}
                    className="visually-hidden" // hide default input
                />
                
                {/* 3. This text shows the user what file they selected */}
                {file ? (
                    <p className="upload__selected">Selected: {file.name}</p>
                ) : (
                    <p className="upload__selected muted">No file selected</p>
                )}
                
                {/* We disable the button if no file is selected */}
                <button type="submit" className="btn btn--primary" disabled={isLoading || !file}>
                    {isLoading ? 'Analyzing...' : 'Upload and Detect'}
                </button>
                {/* ------------------------------- */}
                
                {error && <p className="error">{error}</p>}
            </form>

            {result && (
                <div className="result-card glass">
                    <h4>Prediction Result</h4>
                    <h5 className={`result-status ${result.result.includes('No Tumor') ? 'result-status--ok' : 'result-status--bad'}`}>
                        {result.result}
                    </h5>
                    <p className="small-muted"><strong>Confidence:</strong> {result.confidence}%</p>
                    <div className="upload-preview"><img src={`http://localhost:5000${result.file_path}`} alt="Uploaded MRI" className="result-image" /></div>
                </div>
            )}
        </div>
    );
};

const HistoryComponent = ({ refreshKey }) => {
    const [history, setHistory] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            setIsLoading(true);
            try {
                const res = await axios.get('/api/history');
                setHistory(res.data);
            } catch (err) {
                console.error('Failed to fetch history', err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchHistory();
    }, [refreshKey]); // Re-run this effect when refreshKey changes

    return (
        <div className="glass card-area">
            <h3>Prediction History</h3>
                {isLoading ? (
                    <p>Loading history...</p>
                ) : history.length === 0 ? (
                    <p>No predictions found.</p>
                ) : (
                    <div>
                        {history.map(item => (
                            <div key={item.id} className="history__item">
                                <p><strong>Date:</strong> {item.uploaded_at}</p>
                                <p className={`result-status ${item.result.includes('No Tumor') ? 'result-status--ok' : 'result-status--bad'}`}>
                                    <strong>Result:</strong> {item.result}
                                </p>
                                <p><strong>Confidence:</strong> {item.confidence}%</p>
                                <img src={`http://localhost:5000${item.file_path}`} alt={item.filename} className="history__thumb"/>
                            </div>
                        ))}
                    </div>
                )}
        </div>
    );
};

const Dashboard = () => {
    const [refreshKey, setRefreshKey] = useState(0);
    return (
        <div className="container-grid">
            <div>
                <UploadComponent onUploadSuccess={() => setRefreshKey(k => k + 1)} />
            </div>
            <aside>
                <HistoryComponent refreshKey={refreshKey} />
            </aside>
        </div>
    );
};

// --- Main App Component ---
function App() {
    return (
        <AuthProvider>
            <Router>
                <Navigation />
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route 
                        path="/results" 
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        } 
                    />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;