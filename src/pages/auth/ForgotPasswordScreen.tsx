import React, { useState } from 'react';
import { EnvelopeIcon, ArrowPathIcon } from '../../components/icons';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../../services/firebase';
import { useNavigate } from 'react-router-dom';

const ForgotPasswordScreen: React.FC = () => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setIsLoading(true);

        try {
            await sendPasswordResetEmail(auth, email);
            setMessage('Password reset email sent! Check your inbox.');
        } catch (err: any) {
            console.error("Error sending reset email:", err);
            if (err.code === 'auth/user-not-found') {
                setError("No account found with this email.");
            } else {
                setError("Failed to send reset email. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4">
            <div className="bg-white shadow-lg rounded-lg p-8 max-w-md w-full">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-black text-gray-800 font-display">Reset Password</h1>
                    <p className="text-gray-500">Enter your email to receive a reset link.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
                            Email Address
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                className="shadow appearance-none border rounded w-full py-3 px-4 pl-10 text-gray-700 leading-tight focus:outline-none focus:shadow-outline disabled:bg-gray-200"
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={isLoading}
                            />
                        </div>
                    </div>
                    {message && <p className="text-green-500 text-sm mb-4 bg-green-50 p-2 rounded">{message}</p>}
                    {error && <p className="text-red-500 text-sm mb-4 bg-red-50 p-2 rounded">{error}</p>}

                    <div className="mb-6">
                        <button
                            className="bg-[#D0A700] hover:bg-[#A68500] text-white font-bold py-3 px-4 rounded focus:outline-none focus:shadow-outline w-full text-lg disabled:bg-[#D0A700]/20 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <ArrowPathIcon className="animate-spin h-5 w-5 mr-3" />
                                    <span>Sending...</span>
                                </>
                            ) : 'Send Reset Link'}
                        </button>
                    </div>
                </form>

                <div className="text-center mt-4">
                    <button onClick={() => navigate('/login')} className="text-gray-600 hover:text-gray-800 text-sm font-medium">
                        Back to Login
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ForgotPasswordScreen;
