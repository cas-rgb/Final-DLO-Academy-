import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { UserIcon, ArrowPathIcon } from '../components/icons';
import { updateUserProfile } from '../services/databaseService';

const ProfileView: React.FC = () => {
    const { user } = useAuth(); // Assume we might add a refreshProfile method later
    const navigate = useNavigate();

    // Local state for editing form
    const [name, setName] = useState(user?.name || '');
    const [bio, setBio] = useState(user?.bio || '');
    const [location, setLocation] = useState(user?.location || '');
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');

    if (!user) {
        return <div className="text-center py-20 text-gray-500">Please log in to view your profile.</div>;
    }

    const handleSave = async () => {
        setIsLoading(true);
        setMessage('');
        try {
            await updateUserProfile(user.id, { name, bio, location });
            setMessage('Profile updated successfully!');
            setIsEditing(false);
            // Ideally, we'd refresh the user context here to reflect changes immediately across the app
            // For now, the local state updates the UI in this view.
        } catch (error) {
            console.error("Error updating profile:", error);
            setMessage('Failed to update profile.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">My Profile</h1>

            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
                <div className="p-8">
                    <div className="flex flex-col md:flex-row items-center md:items-start mb-8">
                        <div className="flex-shrink-0 mb-4 md:mb-0 md:mr-8">
                            {user.profilePicture ? (
                                <img src={user.profilePicture} alt={user.name} className="h-32 w-32 rounded-full object-cover border-4 border-white shadow-lg" />
                            ) : (
                                <div className="h-32 w-32 rounded-full bg-gray-200 flex items-center justify-center text-gray-400">
                                    <UserIcon className="h-16 w-16" />
                                </div>
                            )}
                        </div>
                        <div className="text-center md:text-left flex-1">
                            {isEditing ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-[#D0A700] focus:border-[#D0A700]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Location</label>
                                        <input
                                            type="text"
                                            value={location}
                                            onChange={(e) => setLocation(e.target.value)}
                                            className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-[#D0A700] focus:border-[#D0A700]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Bio</label>
                                        <textarea
                                            value={bio}
                                            onChange={(e) => setBio(e.target.value)}
                                            rows={3}
                                            className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-[#D0A700] focus:border-[#D0A700]"
                                        />
                                    </div>
                                    <div className="flex justify-end space-x-3 mt-4">
                                        <button
                                            onClick={() => setIsEditing(false)}
                                            className="px-4 py-2 border border-gray-300 rounded text-gray-600 hover:bg-gray-50"
                                            disabled={isLoading}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleSave}
                                            className="px-4 py-2 bg-[#D0A700] text-white rounded hover:bg-[#A68500] flex items-center"
                                            disabled={isLoading}
                                        >
                                            {isLoading && <ArrowPathIcon className="animate-spin h-4 w-4 mr-2" />}
                                            Save Changes
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <h2 className="text-2xl font-bold text-gray-900">{name}</h2>
                                    <p className="text-[#D0A700] font-medium">{user.role === 'admin' ? 'Administrator' : 'Learner'}</p>
                                    <p className="text-gray-500 text-sm mb-4">{location || 'Location not set'}</p>
                                    <p className="text-gray-700 max-w-lg mx-auto md:mx-0">{bio || 'No bio added yet.'}</p>

                                    <div className="mt-6">
                                        <button
                                            onClick={() => setIsEditing(true)}
                                            className="bg-white border border-gray-300 text-gray-700 font-semibold py-2 px-4 rounded hover:bg-gray-50 transition-colors"
                                        >
                                            Edit Profile
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {message && <div className={`p-4 rounded mb-6 ${message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{message}</div>}

                    <div className="border-t border-gray-200 pt-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Account Stats</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-gray-50 p-4 rounded-lg text-center">
                                <p className="text-2xl font-bold text-[#D0A700] font-display">Member</p>
                                <p className="text-xs text-gray-500 uppercase">Since {user.createdAt ? new Date((user.createdAt as any).toDate ? (user.createdAt as any).toDate() : user.createdAt).getFullYear() : '2024'}</p>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-lg text-center">
                                <p className="text-2xl font-bold text-[#D0A700] font-display">{user.email}</p>
                                <p className="text-xs text-gray-500 uppercase">Contact Email</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8 text-center">
                <button onClick={() => navigate('/dashboard')} className="text-indigo-600 hover:text-indigo-800 font-medium">
                    Return to Dashboard
                </button>
            </div>
        </div>
    );
};

export default ProfileView;
