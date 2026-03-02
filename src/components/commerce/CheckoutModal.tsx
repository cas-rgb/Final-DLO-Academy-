import React, { useState } from 'react';
import { Course } from '../../types';
import { XMarkIcon, CheckBadgeIcon, LockClosedIcon, CreditCardIcon, TicketIcon } from '../icons';

interface CheckoutModalProps {
    course: Course;
    isOpen: boolean;
    onClose: () => void;
    onUnlock: (courseId: string) => Promise<void>;
}

type ViewState = 'options' | 'payment' | 'code' | 'success';

const CheckoutModal: React.FC<CheckoutModalProps> = ({ course, isOpen, onClose, onUnlock }) => {
    const [view, setView] = useState<ViewState>('options');
    const [isLoading, setIsLoading] = useState(false);
    const [sponsorCode, setSponsorCode] = useState('');
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handlePayment = async () => {
        setIsLoading(true);
        // Simulate API call
        setTimeout(async () => {
            await onUnlock(course.id);
            setIsLoading(false);
            setView('success');
        }, 1500);
    };

    const handleSponsorCode = async () => {
        setError('');
        setIsLoading(true);
        // Simulate API call validation
        setTimeout(async () => {
            if (sponsorCode.trim().toUpperCase() === 'DLO2024') {
                await onUnlock(course.id);
                setIsLoading(false);
                setView('success');
            } else {
                setError('Invalid sponsor code. Please try again.');
                setIsLoading(false);
            }
        }, 1000);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative z-10 w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl animate-fade-up">

                {/* Header */}
                <div className="bg-primary/5 p-6 border-b border-primary/10 flex justify-between items-start">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">Unlock Course</h3>
                        <p className="text-sm text-gray-500 mt-1">{course.title}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <XMarkIcon className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    {view === 'options' && (
                        <div className="space-y-4">
                            <button
                                onClick={() => setView('payment')}
                                className="w-full flex items-center justify-between p-4 rounded-xl border-2 border-primary/10 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300 group"
                            >
                                <div className="flex items-center space-x-4">
                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                        <CreditCardIcon className="w-5 h-5" />
                                    </div>
                                    <div className="text-left">
                                        <div className="font-bold text-gray-900">Pay Now</div>
                                        <div className="text-xs text-gray-500">Credit / Debit Card</div>
                                    </div>
                                </div>
                                <div className="text-primary font-bold text-lg">R{course.price}</div>
                            </button>

                            <button
                                onClick={() => setView('code')}
                                className="w-full flex items-center justify-between p-4 rounded-xl border-2 border-gray-100 hover:border-gray-300 hover:bg-gray-50 transition-all duration-300 group"
                            >
                                <div className="flex items-center space-x-4">
                                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 group-hover:bg-gray-200 transition-colors">
                                        <TicketIcon className="w-5 h-5" />
                                    </div>
                                    <div className="text-left">
                                        <div className="font-bold text-gray-900">Sponsor Code</div>
                                        <div className="text-xs text-gray-500">Corporate or Scholarship Access</div>
                                    </div>
                                </div>
                                <div className="text-gray-400">
                                    <LockClosedIcon className="w-5 h-5" />
                                </div>
                            </button>
                        </div>
                    )}

                    {view === 'payment' && (
                        <div className="space-y-4 animate-fade-in">
                            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 mb-4">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm font-semibold text-gray-700">Total to Pay</span>
                                    <span className="text-xl font-bold text-primary">R{course.price}</span>
                                </div>
                                <div className="h-px bg-gray-200 my-2"></div>
                                <div className="flex items-center space-x-2 text-xs text-gray-500">
                                    <LockClosedIcon className="w-3 h-3" />
                                    <span>Secure Payment via Stripe (Mock)</span>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <input type="text" placeholder="Card Number" className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent outline-none" disabled />
                                <div className="grid grid-cols-2 gap-3">
                                    <input type="text" placeholder="MM/YY" className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent outline-none" disabled />
                                    <input type="text" placeholder="CVC" className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent outline-none" disabled />
                                </div>
                            </div>

                            <button
                                onClick={handlePayment}
                                disabled={isLoading}
                                className="w-full mt-4 bg-primary text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50 disabled:hover:scale-100 flex justify-center items-center"
                            >
                                {isLoading ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    'Complete Payment'
                                )}
                            </button>
                            <button onClick={() => setView('options')} className="w-full text-center text-sm text-gray-500 hover:text-gray-700 mt-2">Back</button>
                        </div>
                    )}

                    {view === 'code' && (
                        <div className="space-y-4 animate-fade-in">
                            <div className="text-center mb-6">
                                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3 text-primary">
                                    <TicketIcon className="w-8 h-8" />
                                </div>
                                <h4 className="font-bold text-gray-900">Enter Access Code</h4>
                                <p className="text-sm text-gray-500">Enter your sponsor or scholarship code below.</p>
                            </div>

                            <div className="space-y-2">
                                <input
                                    type="text"
                                    value={sponsorCode}
                                    onChange={(e) => setSponsorCode(e.target.value)}
                                    placeholder="e.g. DLO2024"
                                    className="w-full p-3 text-center text-lg font-mono uppercase tracking-widest rounded-lg border-2 border-gray-200 focus:border-primary focus:ring-0 outline-none transition-colors"
                                />
                                {error && <p className="text-xs text-red-500 text-center">{error}</p>}
                            </div>

                            <button
                                onClick={handleSponsorCode}
                                disabled={isLoading || !sponsorCode}
                                className="w-full mt-4 bg-primary text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50 disabled:hover:scale-100 flex justify-center items-center"
                            >
                                {isLoading ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    'Validate Code'
                                )}
                            </button>
                            <button onClick={() => setView('options')} className="w-full text-center text-sm text-gray-500 hover:text-gray-700 mt-2">Back</button>
                        </div>
                    )}

                    {view === 'success' && (
                        <div className="text-center py-8 animate-fade-in">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600 animate-bounce">
                                <CheckBadgeIcon className="w-10 h-10" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">You're In!</h3>
                            <p className="text-gray-500 mb-8">You have successfully enrolled in <strong>{course.title}</strong>.</p>
                            <button
                                onClick={onClose}
                                className="w-full bg-primary text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all"
                            >
                                Start Learning
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CheckoutModal;
