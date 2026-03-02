import React, { useState } from 'react';
import { VideoCameraIcon, ArrowPathIcon } from '../icons';
import { generateVideoFromPrompt } from '../../services/geminiService';
import { InteractivePrompt } from '../../types';

interface VideoGenViewProps {
    prompt: InteractivePrompt;
    onComplete: () => void;
}

export const VideoGenView: React.FC<VideoGenViewProps> = ({ prompt, onComplete }) => {
    const [userPrompt, setUserPrompt] = useState(prompt.prompt || '');
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [status, setStatus] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleGenerate = async () => {
        setIsLoading(true);
        setError('');
        setStatus('Starting...');
        try {
            const generator = generateVideoFromPrompt(userPrompt);
            for await (const update of generator) {
                setStatus(update.status);
                if (update.videoUrl) {
                    setVideoUrl(update.videoUrl);
                    onComplete();
                }
            }
        } catch (err: any) {
            setError(err.message || "Failed to generate video.");
            setStatus('');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4">AI Video Creator</h3>
            <p className="text-gray-600 mb-4">Use the text prompt below to generate a short video.</p>

            <textarea
                className="w-full border border-gray-300 rounded-lg p-3 mb-4 focus:ring-[#D0A700] focus:border-[#D0A700]"
                rows={3}
                placeholder="Describe the video you want to creating..."
                value={userPrompt}
                onChange={(e) => setUserPrompt(e.target.value)}
                disabled={isLoading}
            />

            <button
                onClick={handleGenerate}
                disabled={!userPrompt || isLoading}
                className="w-full bg-[#D0A700] text-white px-4 py-3 rounded-lg font-bold hover:bg-[#A68500] disabled:opacity-50 transition-colors flex items-center justify-center"
            >
                {isLoading ? <ArrowPathIcon className="animate-spin h-5 w-5 mr-2" /> : <VideoCameraIcon className="h-5 w-5 mr-2" />}
                {isLoading ? 'Generating Video...' : 'Generate Video'}
            </button>

            {status && <p className="mt-4 text-sm text-gray-600 text-center animate-pulse">{status}</p>}
            {error && <p className="mt-4 text-sm text-red-500 text-center">{error}</p>}

            {videoUrl && (
                <div className="mt-6">
                    <video controls src={videoUrl} className="w-full rounded-lg shadow-lg" />
                    <div className="mt-2 text-right">
                        <a href={videoUrl} download="ai_generated_video.mp4" className="text-sm text-[#D0A700] hover:underline">Download Video</a>
                    </div>
                </div>
            )}
        </div>
    );
};
