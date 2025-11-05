import React, { useState, useEffect } from 'react';
import { LogIn, User, Users, ClipboardCheck, ArrowLeft, Loader2, Mail, Briefcase, DollarSign, Zap, Plus, X, Phone, Calendar, Hash } from 'lucide-react';

// --- CONFIGURATION ---
const API_BASE_URL = 'http://localhost:2027';

// --- UTILITY FUNCTIONS ---

// Helper to standardize status string to uppercase for reliable comparison
const getStatus = (status) => {
    return status ? status.toUpperCase() : '';
};

// --- CORE COMPONENTS ---

// 1. Universal Login Component
const LoginScreen = ({ setAuth, setIsLoading, setError, onRegisterClick }) => {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/auth/checkapi/checklogin`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier, password }),
            });

            const result = await response.json();
            setIsLoading(false);

            if (response.ok) {
                // Store user data and token in the global state
                setAuth({
                    token: result.token,
                    role: result.role.toUpperCase(),
                    user: result.data,
                });
            } else {
                setError(result.message || 'Login failed. Check server logs.');
            }
        } catch (err) {
            setIsLoading(false);
            setError('Network error or server unreachable.');
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
            <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-2xl">
                <div className="flex items-center justify-center mb-6">
                    <Zap className="h-8 w-8 text-indigo-600 mr-2" />
                    <h1 className="text-3xl font-bold text-gray-800">EMS Login</h1>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">
                            Username / Email
                        </label>
                        <input
                            type="text"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full flex items-center justify-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition duration-200"
                    >
                        <LogIn className="h-5 w-5 mr-2" /> Log In
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-500">
                    Don't have an account?{' '}
                    <button onClick={onRegisterClick} className="text-indigo-600 font-medium hover:text-indigo-500">
                        Register Employee
                    </button>
                </div>
            </div>
        </div>
    );
};

// 2. Data Fetching Hook
const useFetchData = (endpoint, auth, trigger) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchData = async () => {
        if (!auth.token) return;
        setLoading(true);
        setError(null);

        try {
            const url = `${API_BASE_URL}${endpoint}`;
            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${auth.token}`,
                    'Content-Type': 'application/json',
                },
            });

            const result = await response.json();
            setLoading(false);

            if (response.ok) {
                setData(result);
            } else {
                setError(result.message || 'Failed to fetch data.');
                setData([]);
            }
        } catch (err) {
            setLoading(false);
            setError('Network error during data fetch.');
            setData([]);
        }
    };

    useEffect(() => {
        fetchData();
    }, [auth.token, endpoint, trigger]); // Re-fetch when auth or trigger changes

    return { data, loading, error, refetch: fetchData };
};

// ... (Lines 1-213 remain the same)

// 3. Employee Registration Form Component
const EmployeeRegistrationForm = ({ onBackToLogin }) => {
    const [form, setForm] = useState({
        name: '', 
        gender: 'Male', // Default to Male
        age: 25, 
        designation: '', 
        department: '',
        salary: 0,
        username: '', 
        email: '', 
        password: '', 
        contact: ''
    });
    const [message, setMessage] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        // 3. Contact Number: Limit to 10 digits
        if (name === 'contact') {
            const filteredValue = value.replace(/[^0-9]/g, '').slice(0, 10);
            setForm(prev => ({ ...prev, [name]: filteredValue }));
            return;
        }

        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);
        setIsLoading(true);

        // Ensure salary and age are numbers before sending
        const payload = { 
            ...form,
            age: parseInt(form.age, 10),
            salary: parseFloat(form.salary),
        };

        try {
            const response = await fetch(`${API_BASE_URL}/auth/registeremployee`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const result = await response.json();
            setIsLoading(false);

            if (response.ok) {
                setMessage({ 
                    type: 'success', 
                    text: result.message || 'Registration successful! Your account is pending admin approval.' 
                });
                // Clear the form after successful submission
                setForm({name: '', gender: 'Male', age: 25, designation: '', department: '', salary: 0, username: '', email: '', password: '', contact: ''});
            } else {
                setMessage({ 
                    type: 'error', 
                    text: result.message || 'Registration failed. Check if username/email already exists.' 
                });
            }

        } catch (error) {
            setIsLoading(false);
            setMessage({ type: 'error', text: 'Network error: Cannot reach the backend server (2027).' });
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
            <div className="w-full max-w-3xl bg-white p-8 rounded-xl shadow-2xl">
                <div className="flex items-center justify-between mb-6 border-b pb-4">
                    <div className="flex items-center">
                        <User className="h-8 w-8 text-green-600 mr-2" />
                        <h1 className="text-3xl font-bold text-gray-800">Employee Registration</h1>
                    </div>
                    <button onClick={onBackToLogin} className="text-indigo-600 flex items-center hover:text-indigo-800 text-sm font-medium">
                        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Login
                    </button>
                </div>

                {message && (
                    <div className={`p-3 mb-4 rounded-lg text-sm flex items-center ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Row 1: Name, Gender, Age */}
                        <label className="block">
                            <span className="text-sm font-medium text-gray-600">Full Name</span>
                            <input type="text" name="name" value={form.name} onChange={handleChange} required 
                                   placeholder="John Doe"
                                   className="mt-1 block w-full px-4 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500" />
                        </label>
                        
                        <label className="block">
                            <span className="text-sm font-medium text-gray-600">Gender</span>
                            <select name="gender" value={form.gender} onChange={handleChange} required
                                    className="mt-1 block w-full px-4 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500">
                                <option>Male</option>
                                <option>Female</option>
                                <option>Other</option>
                            </select>
                        </label>

                        <label className="block">
                            <span className="text-sm font-medium text-gray-600">Age</span>
                            <input type="number" name="age" value={form.age} onChange={handleChange} required min="18" max="99"
                                   placeholder="30"
                                   className="mt-1 block w-full px-4 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500" />
                        </label>

                        {/* Row 2: Designation, Department, Salary */}
                        <label className="block">
                            <span className="text-sm font-medium text-gray-600">Designation</span>
                            <input type="text" name="designation" value={form.designation} onChange={handleChange} required 
                                   placeholder="Software Engineer"
                                   className="mt-1 block w-full px-4 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500" />
                        </label>
                        
                        {/* 2. Department Change: Removed dropdown, kept as text input */}
                        <label className="block">
                            <span className="text-sm font-medium text-gray-600">Department (Enter Any)</span>
                            <input type="text" name="department" value={form.department} onChange={handleChange} required 
                                   placeholder="IT / Sales / HR / Other"
                                   className="mt-1 block w-full px-4 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500" />
                        </label>
                        
                        {/* 1. Salary Change: Currency, Step (scroll behavior) */}
                        <label className="block">
                            <span className="text-sm font-medium text-gray-600">Annual Salary (₹)</span>
                            <input type="number" name="salary" value={form.salary} onChange={handleChange} required min="0" step="1000" // Changed step to 1000 for better scrolling increments
                                   placeholder="500000" // Updated placeholder
                                   className="mt-1 block w-full px-4 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500" />
                        </label>

                        {/* Row 3: Username, Email, Contact */}
                        <label className="block">
                            <span className="text-sm font-medium text-gray-600">Username</span>
                            <input type="text" name="username" value={form.username} onChange={handleChange} required 
                                   placeholder="johndoe123"
                                   className="mt-1 block w-full px-4 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500" />
                        </label>

                        {/* 4. Email Change: Already using type="email" for browser validation */}
                        <label className="block">
                            <span className="text-sm font-medium text-gray-600">Email</span>
                            <input type="email" name="email" value={form.email} onChange={handleChange} required 
                                   placeholder="john.doe@company.com"
                                   className="mt-1 block w-full px-4 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500" />
                        </label>

                        {/* 3. Contact Number Change: Applied maxLength=10 and added input filtering in handleChange */}
                        <label className="block">
                            <span className="text-sm font-medium text-gray-600">Contact Number (10 Digits)</span>
                            <input type="tel" name="contact" value={form.contact} onChange={handleChange} required 
                                   placeholder="1234567890"
                                    pattern="\d{10}"
                                    maxLength={10}
                                   className="mt-1 block w-full px-4 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500" />
                        </label>

                        {/* Row 4: Password */}
                        <label className="block md:col-span-3">
                            <span className="text-sm font-medium text-gray-600">Password</span>
                            <input type="password" name="password" value={form.password} onChange={handleChange} required 
                                   placeholder="********"
                                   className="mt-1 block w-full px-4 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500" />
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full flex items-center justify-center px-4 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition duration-200 disabled:opacity-50"
                    >
                        {isLoading ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Plus className="h-5 w-5 mr-2" />}
                        Submit for Approval
                    </button>
                </form>
            </div>
        </div>
    );
};


// 4. Role-Based Dashboards

const AddManagerForm = ({ auth, setView, refetchManagers }) => {
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [department, setDepartment] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setIsLoading(true);

        const payload = { name, username, email, password, department };

        try {
            const response = await fetch(`${API_BASE_URL}/admin/addmanager`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json', 
                    'Authorization': `Bearer ${auth.token}` 
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();
            setIsLoading(false);

            if (response.ok) {
                setMessage({ type: 'success', text: result.message || 'Manager registered successfully!' });
                setName(''); setUsername(''); setEmail(''); setPassword(''); setDepartment('');
                refetchManagers(); // Trigger manager list refresh
            } else {
                setMessage({ type: 'error', text: result.message || 'Registration failed.' });
            }

        } catch (error) {
            setIsLoading(false);
            setMessage({ type: 'error', text: 'Network error or server unreachable.' });
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-indigo-200">
            <h3 className="text-2xl font-semibold mb-4 text-gray-800 flex items-center">
                <Plus className="w-5 h-5 mr-2 text-indigo-600" /> Register New Manager
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required 
                           className="px-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500" />
                    <input type="text" placeholder="Username (unique)" value={username} onChange={e => setUsername(e.target.value)} required 
                           className="px-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500" />
                    <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required 
                           className="px-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500" />
                    <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required 
                           className="px-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500" />
                    <input type="text" placeholder="Department" value={department} onChange={e => setDepartment(e.target.value)} required 
                           className="px-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500" />
                </div>
                
                {message && (
                    <div className={`p-3 rounded-lg text-sm flex items-center ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {message.text}
                    </div>
                )}

                <div className="flex space-x-4">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex-1 flex items-center justify-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition duration-200 disabled:opacity-50"
                    >
                        {isLoading ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Plus className="h-5 w-5 mr-2" />}
                        Register Manager
                    </button>
                    <button
                        type="button"
                        onClick={() => setView('ALL_MANAGERS')}
                        className="flex-shrink-0 flex items-center px-4 py-2 bg-gray-300 text-gray-800 font-semibold rounded-lg shadow-md hover:bg-gray-400 transition duration-200"
                    >
                        <ArrowLeft className="h-5 w-5 mr-2" /> Back
                    </button>
                </div>
            </form>
        </div>
    );
};


const AdminDashboard = ({ auth }) => {
    const [view, setView] = useState('ALL_EMPLOYEES'); // ALL_EMPLOYEES, ALL_MANAGERS, ADD_MANAGER
    const [updateTrigger, setUpdateTrigger] = useState(0);
    
    const allEmployeesData = useFetchData('/admin/viewallemployees', auth, updateTrigger);
    const allManagersData = useFetchData('/admin/viewallmanagers', auth, updateTrigger);

    const handleBulkApprove = async () => {
        // NOTE: Replacing window.confirm/alert with a non-blocking message box is ideal, but keeping the original 
        // structure for function compatibility until a custom modal is built.
        const confirm = window.confirm("Are you sure you want to approve ALL pending employee accounts?");
        if (!confirm) return;

        try {
            const response = await fetch(`${API_BASE_URL}/admin/approveallpending`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${auth.token}` },
            });
            const result = await response.text();
            
            alert(`Bulk Approval Result: ${result}`);
            setUpdateTrigger(prev => prev + 1); // Trigger refresh
        } catch (error) {
            alert('Error during bulk approval.');
        }
    };

    const handleAccountStatusUpdate = async (empid, status) => {
        const confirm = window.confirm(`Change status for ID ${empid} to ${status}?`);
        if (!confirm) return;

        try {
            const response = await fetch(`${API_BASE_URL}/admin/updateempaccstatus?empid=${empid}&status=${status}`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${auth.token}` },
            });
            const result = await response.text();

            alert(`Update Result: ${result}`);
            setUpdateTrigger(prev => prev + 1); // Trigger refresh
        } catch (error) {
            alert('Error updating status.');
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-6 flex items-center">
                <Users className="w-8 h-8 mr-2 text-red-600" /> Admin Dashboard
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <button
                    onClick={() => setView('ALL_EMPLOYEES')}
                    className={`p-4 text-center rounded-lg shadow-lg transition duration-150 ${view === 'ALL_EMPLOYEES' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
                >
                    View All Employees ({allEmployeesData.data?.length || 0})
                </button>
                <button
                    onClick={() => setView('ALL_MANAGERS')}
                    className={`p-4 text-center rounded-lg shadow-lg transition duration-150 ${view === 'ALL_MANAGERS' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
                >
                    View All Managers ({allManagersData.data?.length || 0})
                </button>
                <button
                    onClick={handleBulkApprove}
                    className="p-4 text-center rounded-lg shadow-lg transition duration-150 bg-green-500 text-white hover:bg-green-600"
                >
                    Bulk Approve Pending
                </button>
                <button
                    onClick={() => setView('ADD_MANAGER')}
                    className={`p-4 text-center rounded-lg shadow-lg transition duration-150 ${view === 'ADD_MANAGER' ? 'bg-indigo-800 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
                >
                    Add New Manager
                </button>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h3 className="text-2xl font-semibold mb-4 text-gray-800">
                    {view === 'ALL_EMPLOYEES' && 'All Employee Accounts'}
                    {view === 'ALL_MANAGERS' && 'All Manager Accounts'}
                    {view === 'ADD_MANAGER' && 'Register New Manager'}
                </h3>

                {(allEmployeesData.loading || allManagersData.loading) && <div className="text-center py-8"><Loader2 className="animate-spin inline mr-2" /> Loading Data...</div>}
                {allEmployeesData.error && view === 'ALL_EMPLOYEES' && <p className="text-red-500">{allEmployeesData.error}</p>}

                {/* --- Display All Employees --- */}
                {view === 'ALL_EMPLOYEES' && (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID / User</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Designation / Dept</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Salary</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {allEmployeesData.data && allEmployeesData.data.map(emp => {
                                    const status = getStatus(emp.accountstatus); // Get standardized status for logic
                                    const isAccepted = status === 'ACCEPTED';
                                    const isPending = status === 'PENDING';

                                    return (
                                        <tr key={emp.id} className={`${isPending ? 'bg-yellow-50' : ''}`}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {emp.name} <br /><span className="text-xs text-gray-500">@{emp.username}</span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                {emp.designation} ({emp.department})
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                ${emp.salary?.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${isAccepted ? 'bg-green-100 text-green-800' : isPending ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                                                    {status} {/* DISPLAY: Always show status in UPPERCASE */}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                {!isAccepted && (
                                                    <button
                                                        onClick={() => handleAccountStatusUpdate(emp.id, 'ACCEPTED')}
                                                        className="text-indigo-600 hover:text-indigo-900 text-xs font-semibold"
                                                    >
                                                        Approve
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* --- Display All Managers --- */}
                {view === 'ALL_MANAGERS' && (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID / Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email / Contact</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {allManagersData.data && allManagersData.data.map(mgr => (
                                    <tr key={mgr.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {mgr.name} <br /><span className="text-xs text-gray-500">ID: {mgr.id}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            {mgr.email}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            {mgr.department}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* --- Add New Manager --- */}
                {view === 'ADD_MANAGER' && <AddManagerForm auth={auth} setView={setView} refetchManagers={allManagersData.refetch} />}
            </div>
        </div>
    );
};

const ManagerDashboard = ({ auth }) => {
    const [view, setView] = useState('ALL_EMPLOYEES'); // ALL_EMPLOYEES, PENDING_LEAVES
    const [updateTrigger, setUpdateTrigger] = useState(0);
    const user = auth.user;

    const allEmployeesData = useFetchData('/manager/viewallemployees', auth, updateTrigger);
    const pendingLeavesData = useFetchData('/leaves/pending', auth, updateTrigger); // Assuming you add this endpoint later

    // For a cleaner test, we'll implement a simplified view of leaves.
    // NOTE: The current backend design doesn't easily filter "my employees' pending leaves." 
    // We will display ALL pending leaves for demonstration.

    const handleLeaveStatusUpdate = async (leaveid, status) => {
        // NOTE: Replacing window.confirm/alert with a non-blocking message box is ideal.
        const confirm = window.confirm(`Change Leave ID ${leaveid} status to ${status}?`);
        if (!confirm) return;

        try {
            const response = await fetch(`${API_BASE_URL}/manager/updateleavestatus?leaveid=${leaveid}&status=${status}`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${auth.token}` },
            });
            const result = await response.text();

            alert(`Leave Update Result: ${result}`);
            setUpdateTrigger(prev => prev + 1);
        } catch (error) {
            alert('Error updating leave status.');
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-6 flex items-center">
                <Briefcase className="w-8 h-8 mr-2 text-blue-600" /> Manager Dashboard
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <button
                    onClick={() => setView('ALL_EMPLOYEES')}
                    className={`p-4 text-center rounded-lg shadow-lg transition duration-150 ${view === 'ALL_EMPLOYEES' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
                >
                    View All Employees ({allEmployeesData.data?.length || 0})
                </button>
                <button
                    onClick={() => setView('PENDING_LEAVES')}
                    className={`p-4 text-center rounded-lg shadow-lg transition duration-150 ${view === 'PENDING_LEAVES' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
                >
                    Review Pending Leaves ({pendingLeavesData.data?.length || 0})
                </button>
                <div className="p-4 text-center rounded-lg shadow-lg bg-yellow-100 text-gray-800">
                    Your Department: {user.department}
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h3 className="text-2xl font-semibold mb-4 text-gray-800">
                    {view === 'ALL_EMPLOYEES' && 'All Employee Accounts (Read-Only)'}
                    {view === 'PENDING_LEAVES' && 'All Pending Leave Applications'}
                </h3>

                {(allEmployeesData.loading || pendingLeavesData.loading) && <div className="text-center py-8"><Loader2 className="animate-spin inline mr-2" /> Loading Data...</div>}
                
                {/* --- Display All Employees (Read Only for Manager) --- */}
                {view === 'ALL_EMPLOYEES' && (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID / Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {allEmployeesData.data && allEmployeesData.data.map(emp => (
                                    <tr key={emp.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {emp.name} <br /><span className="text-xs text-gray-500">ID: {emp.id}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            {emp.email}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            {emp.department}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* --- Display Pending Leaves (Approval Logic) --- */}
                {view === 'PENDING_LEAVES' && (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Leave ID / Employee</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dates / Reason</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {pendingLeavesData.data && pendingLeavesData.data.map(leave => (
                                    <tr key={leave.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            ID: {leave.id} <br />
                                            <span className="text-xs text-gray-500">{leave.employee?.name || 'N/A'} (Emp ID: {leave.employee?.id})</span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-700">
                                            {leave.startDate} to {leave.endDate} <br />
                                            <span className="text-xs italic">{leave.reason}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800`}>
                                                {getStatus(leave.status)} {/* DISPLAY: Always show status in UPPERCASE */}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                            <button
                                                onClick={() => handleLeaveStatusUpdate(leave.id, 'APPROVED')}
                                                className="text-green-600 hover:text-green-900 text-xs font-semibold"
                                            >
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => handleLeaveStatusUpdate(leave.id, 'REJECTED')}
                                                className="text-red-600 hover:text-red-900 text-xs font-semibold"
                                            >
                                                Reject
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

const EmployeeDashboard = ({ auth }) => {
    const [view, setView] = useState('PROFILE');
    const [updateTrigger, setUpdateTrigger] = useState(0);
    const user = auth.user;

    const profileData = useFetchData(`/employee/viewprofile?empid=${user.id}`, auth, updateTrigger);
    const assignedDutiesData = useFetchData(`/employee/viewduties?empid=${user.id}`, auth, updateTrigger);
    const ownLeavesData = useFetchData(`/employee/viewownleaves?empid=${user.id}`, auth, updateTrigger);

    const handleApplyLeave = async (leaveData) => {
        // NOTE: Replacing window.confirm/alert with a non-blocking message box is ideal.
        const confirm = window.confirm("Confirm leave application?");
        if (!confirm) return;

        try {
            const response = await fetch(`${API_BASE_URL}/employee/applyleave?empid=${user.id}`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${auth.token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(leaveData),
            });
            const result = await response.json();
            
            if (response.ok) {
                alert(`Leave submitted successfully! Status: ${result.status}`);
                setUpdateTrigger(prev => prev + 1); // Refresh list
            } else {
                alert(`Submission failed: ${result.message || 'Server error'}`);
            }

        } catch (error) {
            alert('Network error during leave submission.');
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-6 flex items-center">
                <User className="w-8 h-8 mr-2 text-green-600" /> Employee Dashboard
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <button
                    onClick={() => setView('PROFILE')}
                    className={`p-4 text-center rounded-lg shadow-lg transition duration-150 ${view === 'PROFILE' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
                >
                    View Profile
                </button>
                <button
                    onClick={() => setView('LEAVES')}
                    className={`p-4 text-center rounded-lg shadow-lg transition duration-150 ${view === 'LEAVES' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
                >
                    Apply / View Leaves
                </button>
                <button
                    onClick={() => setView('DUTIES')}
                    className={`p-4 text-center rounded-lg shadow-lg transition duration-150 ${view === 'DUTIES' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
                >
                    View Assigned Duties
                </button>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h3 className="text-2xl font-semibold mb-4 text-gray-800">
                    {view === 'PROFILE' && 'My Profile Details'}
                    {view === 'LEAVES' && 'Leave Management'}
                    {view === 'DUTIES' && 'My Assigned Duties'}
                </h3>
                {profileData.loading && view === 'PROFILE' && <div className="text-center py-8"><Loader2 className="animate-spin inline mr-2" /> Loading Profile...</div>}

                {/* --- Profile View --- */}
                {view === 'PROFILE' && profileData.data && <ProfileView data={profileData.data} />}

                {/* --- Leaves View --- */}
                {view === 'LEAVES' && <LeaveManagementView leaves={ownLeavesData.data || []} loading={ownLeavesData.loading} onApply={handleApplyLeave} />}
                
                {/* --- Duties View --- */}
                {view === 'DUTIES' && (assignedDutiesData.loading ? (
                    <div className="text-center py-8"><Loader2 className="animate-spin inline mr-2" /> Loading Duties...</div>
                ) : (
                    <DutyListView duties={assignedDutiesData.data || []} />
                ))}
            </div>
        </div>
    );
};

// --- SUB-COMPONENTS ---

const ProfileView = ({ data }) => (
    <div className="space-y-4">
        <div className="flex items-center space-x-4">
            <User className="h-10 w-10 text-indigo-500" />
            <h4 className="text-2xl font-bold">{data.name}</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
            <div className="p-3 bg-gray-50 rounded-lg shadow-sm">
                <Mail className="h-5 w-5 inline mr-2 text-gray-500" />
                <span className="font-semibold">Email:</span> {data.email}
            </div>
            <div className="p-3 bg-gray-50 rounded-lg shadow-sm">
                <Briefcase className="h-5 w-5 inline mr-2 text-gray-500" />
                <span className="font-semibold">Designation:</span> {data.designation} ({data.department})
            </div>
            <div className="p-3 bg-gray-50 rounded-lg shadow-sm">
                <DollarSign className="h-5 w-5 inline mr-2 text-gray-500" />
                <span className="font-semibold">Salary:</span> ${data.salary?.toLocaleString()}
            </div>
            <div className="p-3 bg-gray-50 rounded-lg shadow-sm">
                <ClipboardCheck className="h-5 w-5 inline mr-2 text-gray-500" />
                <span className="font-semibold">Status:</span> 
                <span className={`ml-2 px-2 py-1 rounded-full text-xs font-semibold ${getStatus(data.accountstatus) === 'ACCEPTED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {getStatus(data.accountstatus)} {/* DISPLAY: Always show status in UPPERCASE */}
                </span>
            </div>
        </div>
    </div>
);

const DutyListView = ({ duties }) => (
    <div className="space-y-4">
        {duties.length === 0 ? (
            <p className="text-gray-500 italic">No duties currently assigned.</p>
        ) : (
            duties.map(duty => (
                <div key={duty.id} className="p-4 border border-gray-200 rounded-lg shadow-sm">
                    <h4 className="text-lg font-semibold text-gray-800 flex items-center">
                        <Zap className="w-5 h-5 mr-2 text-red-500" /> {duty.title}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">{duty.description}</p>
                    <p className="text-xs text-gray-500 mt-2">
                        Assigned by: {duty.assingedByAdmin ? `Admin (ID: ${duty.assingedByAdmin.id})` : `Manager (ID: ${duty.assingedByManager?.id})`}
                    </p>
                </div>
            ))
        )}
    </div>
);

const LeaveManagementView = ({ leaves, loading, onApply }) => {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reason, setReason] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        onApply({ startDate, endDate, reason });
        setStartDate('');
        setEndDate('');
        setReason('');
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 p-4 bg-gray-50 rounded-lg shadow-inner h-fit">
                <h4 className="text-xl font-semibold mb-3 text-gray-800">Apply for New Leave</h4>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <div>
                        <label className="block text-sm font-medium text-gray-600">Start Date</label>
                        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required className="w-full px-3 py-2 border rounded-lg"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600">End Date</label>
                        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required className="w-full px-3 py-2 border rounded-lg"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600">Reason</label>
                        <textarea value={reason} onChange={(e) => setReason(e.target.value)} required rows="3" className="w-full px-3 py-2 border rounded-lg resize-none"></textarea>
                    </div>
                    <button
                        type="submit"
                        className="w-full flex items-center justify-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition duration-200"
                    >
                        Apply Leave
                    </button>
                </form>
            </div>
            
            <div className="md:col-span-2">
                <h4 className="text-xl font-semibold mb-3 text-gray-800">My Leave History</h4>
                {loading ? (
                    <div className="text-center py-8"><Loader2 className="animate-spin inline mr-2" /> Loading Leaves...</div>
                ) : leaves.length === 0 ? (
                    <p className="text-gray-500 italic">No leave applications found.</p>
                ) : (
                    <div className="space-y-3">
                        {leaves.map(leave => (
                            <div key={leave.id} className={`p-4 rounded-lg shadow-sm border ${getStatus(leave.status) === 'APPROVED' ? 'bg-green-50 border-green-300' : getStatus(leave.status) === 'PENDING' ? 'bg-yellow-50 border-yellow-300' : 'bg-red-50 border-red-300'}`}>
                                <div className="flex justify-between items-start">
                                    <p className="font-semibold text-gray-800">
                                        {leave.startDate} to {leave.endDate}
                                    </p>
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatus(leave.status) === 'APPROVED' ? 'bg-green-200 text-green-900' : getStatus(leave.status) === 'PENDING' ? 'bg-yellow-200 text-yellow-900' : 'bg-red-200 text-red-900'}`}>
                                        {getStatus(leave.status)} {/* DISPLAY: Always show status in UPPERCASE */}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600 mt-1">Reason: {leave.reason}</p>
                                <p className="text-xs text-gray-500 mt-2">Application ID: {leave.id}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const App = () => {
    const [auth, setAuth] = useState({ token: null, role: null, user: null });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [currentView, setCurrentView] = useState('LOGIN'); // State to handle registration or login

    // Check for token/user in localStorage for persistence (optional: depends on full auth flow)
    /* useEffect(() => {
        const storedAuth = JSON.parse(localStorage.getItem('emsAuth'));
        if (storedAuth && storedAuth.token) {
            setAuth(storedAuth);
        }
    }, []);
    */

    const handleLogout = () => {
        setAuth({ token: null, role: null, user: null });
        setError(null);
        // localStorage.removeItem('emsAuth'); // Clear storage if using persistence
    };

    let content;

    if (!auth.token) {
        // Show Login or Register screens
        content = currentView === 'LOGIN' ? (
            <LoginScreen 
                setAuth={setAuth} 
                setIsLoading={setIsLoading} 
                setError={setError} 
                onRegisterClick={() => setCurrentView('REGISTER')}
            />
        ) : (
            // Replaced the simple placeholder with the full EmployeeRegistrationForm
            <EmployeeRegistrationForm 
                onBackToLogin={() => setCurrentView('LOGIN')} 
            />
        );
    } else {
        // Show Dashboard
        switch (auth.role) {
            case 'ADMIN':
                content = <AdminDashboard auth={auth} />;
                break;
            case 'MANAGER':
                content = <ManagerDashboard auth={auth} />;
                break;
            case 'EMPLOYEE':
                content = <EmployeeDashboard auth={auth} />;
                break;
            default:
                content = <p className="text-red-500">Invalid user role. Please log out and try again.</p>;
        }
    }

    return (
        <div className="font-sans antialiased">
            {auth.token && (
                <header className="bg-white shadow-md p-4 flex justify-between items-center">
                    <h1 className="text-xl font-bold text-indigo-600">EMS Portal ({auth.role})</h1>
                    <div className="flex items-center space-x-4">
                        <span className="text-gray-700">Welcome, {auth.user?.name} (ID: {auth.user?.id})</span>
                        <button 
                            onClick={handleLogout}
                            className="flex items-center px-3 py-2 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 transition duration-200"
                        >
                            <LogIn className="h-5 w-5 rotate-180 mr-2" /> Logout
                        </button>
                    </div>
                </header>
            )}

            {error && (
                <div className="p-4 bg-red-100 text-red-800 text-center font-medium">
                    Error: {error}
                </div>
            )}
            
            {isLoading && (
                 <div className="absolute inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50">
                    <Loader2 className="animate-spin h-10 w-10 text-white" />
                 </div>
            )}

            {content}
        </div>
    );
};

export default App;