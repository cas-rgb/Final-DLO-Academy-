import React, { useState } from 'react';
import { PhotoIcon, ArrowPathIcon } from '../icons';
import { generateImageFromPrompt } from '../../services/geminiService';
import { InteractivePrompt } from '../../types';

interface ImageGenViewProps {
    prompt: InteractivePrompt;
    onComplete: () => void;
}

export const ImageGenView: React.FC<ImageGenViewProps> = ({ prompt, onComplete }) => {
    const [userPrompt, setUserPrompt] = useState('');
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleGenerate = async () => {
        setIsLoading(true);
        setError('');
        try {
            const imageUrl = await generateImageFromPrompt(userPrompt);
            setGeneratedImage(imageUrl);
            onComplete(); // Mark module as complete once image is generated
        } catch (err: any) {
            setError(err.message || "Failed to generate image.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4">AI Image Generator</h3>
            <p className="text-gray-600 mb-4">{prompt.prompt || "Describe an image you'd like to create:"}</p>

            <div className="flex gap-2 mb-4">
                <input
                    type="text"
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-[#D0A700] focus:border-[#D0A700]"
                    placeholder="E.g., A futuristic solar farm in the Sahara desert..."
                    value={userPrompt}
                    onChange={(e) => setUserPrompt(e.target.value)}
                    disabled={isLoading}
                />
                <button
                    onClick={handleGenerate}
                    disabled={!userPrompt || isLoading}
                    className="bg-[#D0A700] text-white px-4 py-2 rounded-lg font-bold hover:bg-[#A68500] disabled:opacity-50 transition-colors flex items-center"
                >
                    {isLoading ? <ArrowPathIcon className="animate-spin h-5 w-5" /> : <PhotoIcon className="h-5 w-5" />}
                    <span className="ml-2">Generate</span>
                </button>
            </div>

            {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

            {generatedImage && (
                <div className="mt-6 border-2 border-dashed border-gray-300 rounded-lg p-2">
                    <img src={generatedImage} alt="Generated AI Art" className="w-full h-auto rounded shadow-sm" />
                    <div className="mt-2 text-right">
                        <a href={generatedImage} download="ai_generated_image.jpg" className="text-sm text-[#D0A700] hover:underline">Download Image</a>
                    </div>
                </div>
            )}
        </div>
    );
};
