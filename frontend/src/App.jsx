import React, { useState, useEffect, createContext, useContext } from 'react';
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Link,
    useNavigate,
    Navigate
} from 'react-router-dom';
import axios from 'axios';
import './App.css'; 

// --- Simple CSS-in-JS for styling ---
const styles = {
    nav: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem 2rem',
        backgroundColor: '#fff',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        marginBottom: '2rem'
    },
    navTitle: {
        fontSize: '1.5rem',
        fontWeight: 'bold',
        color: '#333',
        textDecoration: 'none'
    },
    navLinks: {
        display: 'flex',
        gap: '1.5rem',
        alignItems: 'center'
    },
    navLink: {
        textDecoration: 'none',
        color: '#555',
        fontWeight: '500'
    },
    navButton: {
        padding: '0.5rem 1rem',
        backgroundColor: '#0d6efd',
        color: 'white',
        border: 'none',
        borderRadius: '5px',
        cursor: 'pointer',
        textDecoration: 'none',
        fontSize: '1rem'
    },
    authContainer: {
        maxWidth: '400px',
        margin: '2rem auto',
        padding: '2rem',
        backgroundColor: '#fff',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
    },
    input: {
        padding: '0.75rem',
        fontSize: '1rem',
        border: '1px solid #ccc',
        borderRadius: '5px'
    },
    button: {
        padding: '0.75rem',
        fontSize: '1rem',
        backgroundColor: '#0d6efd',
        color: 'white',
        border: 'none',
        borderRadius: '5px',
        cursor: 'pointer'
    },
    // --- NEW STYLE FOR THE FILE INPUT BUTTON ---
    fileInputButton: {
        padding: '0.75rem',
        fontSize: '1rem',
        backgroundColor: '#6c757d', // A grey color
        color: 'white',
        border: 'none',
        borderRadius: '5px',
        cursor: 'pointer',
        textAlign: 'center'
    },
    error: {
        color: 'red',
        textAlign: 'center'
    },
    dashboard: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '2rem',
        padding: '0 2rem',
        maxWidth: '1200px',
        margin: '0 auto'
    },
    uploadCard: {
        padding: '2rem',
        backgroundColor: '#fff',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
    },
    historyCard: {
        padding: '2rem',
        backgroundColor: '#fff',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        maxHeight: '80vh',
        overflowY: 'auto'
    },
    resultCard: {
        marginTop: '2rem',
        padding: '1.5rem',
        border: '1px solid #eee',
        borderRadius: '8px',
    },
    resultImage: {
        maxWidth: '100%',
        borderRadius: '5px',
        marginTop: '1rem'
    },
    historyItem: {
        borderBottom: '1px solid #eee',
        padding: '1rem 0'
    }
};


// --- Authentication Context ---
const AuthContext = createContext();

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

const useAuth = () => useContext(AuthContext);

// --- Protected Route Component ---
const ProtectedRoute = ({ children }) => {
    const { token } = useAuth();
    if (!token) {
        return <Navigate to="/login" replace />;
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

    return (
        <nav style={styles.nav}>
            <Link to={token ? "/" : "/login"} style={styles.navTitle}>Tumor Detection AI</Link>
            <div style={styles.navLinks}>
                {token ? (
                    <>
                        <Link to="/" style={styles.navLink}>Dashboard</Link>
                        <button onClick={handleLogout} style={styles.navButton}>Logout</button>
                    </>
                ) : (
                    <>
                        <Link to="/login" style={styles.navLink}>Login</Link>
                        <Link to="/register" style={styles.navButton}>Register</Link>
                    </>
                )}
            </div>
        </nav>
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
        <div style={styles.authContainer}>
            <h2 style={{ textAlign: 'center' }}>Login</h2>
            <form onSubmit={handleSubmit} style={styles.form}>
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    style={styles.input}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={styles.input}
                    required
                />
                {error && <p style={styles.error}>{error}</p>}
                <button type="submit" style={styles.button}>Login</button>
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
        <div style={styles.authContainer}>
            <h2 style={{ textAlign: 'center' }}>Register</h2>
            <form onSubmit={handleSubmit} style={styles.form}>
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    style={styles.input}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={styles.input}
                    required
                />
                {error && <p style={styles.error}>{error}</p>}
                {message && <p style={{ color: 'green', textAlign: 'center' }}>{message}</p>}
                <button type="submit" style={styles.button}>Register</button>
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
        <div style={styles.uploadCard}>
            <h3>New Prediction</h3>
            <form onSubmit={handleSubmit} style={styles.form}>
                
                {/* --- THIS IS THE FIX (Part 2) --- */}
                
                {/* 1. This is the new "button" the user clicks */}
                <label htmlFor={fileInputId} style={styles.fileInputButton}>
                    Choose File
                </label>
                
                {/* 2. This is the actual file input, which we hide */}
                <input
                    type="file"
                    id={fileInputId}
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files[0])}
                    style={{ display: 'none' }} // This hides the ugly default input
                />
                
                {/* 3. This text shows the user what file they selected */}
                {file ? (
                    <p style={{ textAlign: 'center', color: 'green', margin: 0 }}>
                        Selected: {file.name}
                    </p>
                ) : (
                    <p style={{ textAlign: 'center', color: '#555', margin: 0 }}>
                        No file selected
                    </p>
                )}
                
                {/* We disable the button if no file is selected */}
                <button type="submit" style={styles.button} disabled={isLoading || !file}>
                    {isLoading ? 'Analyzing...' : 'Upload and Detect'}
                </button>
                {/* ------------------------------- */}
                
                {error && <p style={styles.error}>{error}</p>}
            </form>

            {result && (
                <div style={styles.resultCard}>
                    <h4>Prediction Result</h4>
                    <h5 style={{ color: result.result.includes('No Tumor') ? 'green' : 'red' }}>
                        {result.result}
                    </h5>
                    <p><strong>Confidence:</strong> {result.confidence}%</p>
                    <img src={`http://localhost:5000${result.file_path}`} alt="Uploaded MRI" style={styles.resultImage} />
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
        <div style={styles.historyCard}>
            <h3>Prediction History</h3>
            {isLoading ? (
                <p>Loading history...</p>
            ) : history.length === 0 ? (
                <p>No predictions found.</p>
            ) : (
                <div>
                    {history.map(item => (
                        <div key={item.id} style={styles.historyItem}>
                            <p><strong>Date:</strong> {item.uploaded_at}</p>
                            <p style={{ color: item.result.includes('No Tumor') ? 'green' : 'red' }}>
                                <strong>Result:</strong> {item.result}
                            </p>
                            <p><strong>Confidence:</strong> {item.confidence}%</p>
                            <img src={`http://localhost:5000${item.file_path}`} alt={item.filename} style={{width: '100px', borderRadius: '5px'}}/>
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
        <div style={styles.dashboard}>
            <UploadComponent onUploadSuccess={() => setRefreshKey(k => k + 1)} />
            <HistoryComponent refreshKey={refreshKey} />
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
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route 
                        path="/" 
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