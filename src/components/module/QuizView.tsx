import React, { useState } from 'react';
import { CheckCircleIcon, XMarkIcon, LightBulbIcon, ArrowPathIcon } from '../icons';
import { getQuizFeedback, validateReflectionAnswer } from '../../services/geminiService';
import { Module, InteractivePrompt, QuizQuestion } from '../../types';

interface QuizViewProps {
    prompt: InteractivePrompt;
    onComplete: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({ prompt, onComplete }) => {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<{ [key: string]: string | boolean }>({});
    const [feedback, setFeedback] = useState<{ [key: string]: string }>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [score, setScore] = useState(0);
    const [showResult, setShowResult] = useState(false);

    const questions = prompt.questions || [];
    const currentQuestion = questions[currentQuestionIndex] as QuizQuestion;

    const handleAnswerChange = (value: string | boolean) => {
        setAnswers({ ...answers, [currentQuestion.id]: value });
    };

    const handleNext = async () => {
        setIsSubmitting(true);
        const userAnswer = answers[currentQuestion.id];
        let isCorrect = false;
        let aiFeedback = '';

        if (currentQuestion.type === 'reflection') {
            // For reflection, we use AI to validate relevance
            try {
                const result = await validateReflectionAnswer(userAnswer as string, currentQuestion.validationKeywords || []);
                isCorrect = result.isValid;
                aiFeedback = result.feedback;
            } catch (error) {
                console.error("Error validating reflection:", error);
                aiFeedback = "Great reflection! Keep identifying those key themes.";
                isCorrect = true; // Fallback to true on error
            }
        } else if (currentQuestion.type === 'mcq' || currentQuestion.type === 'true-false' || currentQuestion.type === 'fill-blank' || currentQuestion.type === 'scenario') {
            // Strict checking for other types
            if (typeof (currentQuestion as any).correctAnswer === 'boolean') {
                isCorrect = userAnswer === (currentQuestion as any).correctAnswer;
            } else {
                isCorrect = (userAnswer as string).toLowerCase().trim() === ((currentQuestion as any).correctAnswer as string).toLowerCase().trim();
            }

            if (!isCorrect) {
                // Get AI feedback for incorrect answers if available
                const qText = currentQuestion.questionText || (currentQuestion as any).scenario || '';
                const feedbackStream = getQuizFeedback(qText, String(userAnswer));
                let generatedFeedback = '';
                for await (const chunk of feedbackStream) {
                    generatedFeedback += chunk;
                }
                aiFeedback = generatedFeedback;
            }
        }

        if (isCorrect) setScore(score + 1);

        setFeedback({ ...feedback, [currentQuestion.id]: isCorrect ? 'Correct! ' + aiFeedback : 'Incorrect. ' + aiFeedback });
        setIsSubmitting(false);

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else {
            setShowResult(true);
            onComplete();
        }
    };

    if (showResult) {
        return (
            <div className="text-center p-8 bg-green-50 rounded-lg border border-green-200">
                <CheckCircleIcon className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-green-800 mb-2">Quiz Completed!</h3>
                <p className="text-green-700">You scored {score} out of {questions.length}.</p>
                <button onClick={onComplete} className="mt-6 bg-green-600 text-white px-6 py-2 rounded-full hover:bg-green-700 transition">
                    Continue Module
                </button>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex justify-between items-center mb-6">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Question {currentQuestionIndex + 1} of {questions.length}</span>
                <span className="text-xs font-semibold text-[#D0A700] bg-[#D0A700]/10 px-2 py-1 rounded">
                    Type: {currentQuestion.type === 'mcq' ? 'Multiple Choice' : currentQuestion.type === 'true-false' ? 'True/False' : currentQuestion.type === 'fill-blank' ? 'Fill in the Blank' : currentQuestion.type === 'reflection' ? 'Reflection' : 'Scenario'}
                </span>
            </div>

            {(currentQuestion as any).scenario && (
                <div className="mb-4 p-4 bg-gray-50 border-l-4 border-blue-500 text-gray-700 italic">
                    <p className="font-semibold mb-1">Scenario:</p>
                    {(currentQuestion as any).scenario}
                </div>
            )}

            <h3 className="text-xl font-bold text-gray-900 mb-6">{currentQuestion.questionText}</h3>

            <div className="mb-8">
                {currentQuestion.type === 'mcq' && currentQuestion.options && (
                    <div className="space-y-3">
                        {currentQuestion.options.map((option) => (
                            <label key={option} className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${answers[currentQuestion.id] === option ? 'border-[#D0A700] bg-[#D0A700]/5' : 'hover:bg-gray-50 border-gray-200'}`}>
                                <input
                                    type="radio"
                                    name={currentQuestion.id}
                                    value={option}
                                    onChange={() => handleAnswerChange(option)}
                                    checked={answers[currentQuestion.id] === option}
                                    className="h-4 w-4 text-[#D0A700] focus:ring-[#D0A700] border-gray-300"
                                />
                                <span className="ml-3 text-gray-700">{option}</span>
                            </label>
                        ))}
                    </div>
                )}

                {currentQuestion.type === 'true-false' && (
                    <div className="flex space-x-4">
                        <button
                            onClick={() => handleAnswerChange(true)}
                            className={`flex-1 py-3 px-4 rounded-lg border font-semibold transition-colors ${answers[currentQuestion.id] === true ? 'bg-green-100 border-green-500 text-green-700' : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'}`}
                        >
                            True
                        </button>
                        <button
                            onClick={() => handleAnswerChange(false)}
                            className={`flex-1 py-3 px-4 rounded-lg border font-semibold transition-colors ${answers[currentQuestion.id] === false ? 'bg-red-100 border-red-500 text-red-700' : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'}`}
                        >
                            False
                        </button>
                    </div>
                )}

                {(currentQuestion.type === 'fill-blank' || currentQuestion.type === 'reflection') && (
                    <textarea
                        className="w-full p-4 border border-gray-300 rounded-lg focus:ring-[#D0A700] focus:border-[#D0A700]"
                        rows={4}
                        placeholder="Type your answer here..."
                        value={(answers[currentQuestion.id] as string) || ''}
                        onChange={(e) => handleAnswerChange(e.target.value)}
                    />
                )}
            </div>

            {feedback[currentQuestion.id] && (
                <div className={`mb-6 p-4 rounded-lg ${feedback[currentQuestion.id].startsWith('Correct') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                    <div className="flex">
                        {feedback[currentQuestion.id].startsWith('Correct') ? <CheckCircleIcon className="h-5 w-5 mr-2" /> : <XMarkIcon className="h-5 w-5 mr-2" />}
                        <p>{feedback[currentQuestion.id]}</p>
                    </div>
                </div>
            )}

            <div className="flex justify-end">
                <button
                    onClick={handleNext}
                    disabled={!answers[currentQuestion.id] || isSubmitting}
                    className="bg-[#D0A700] text-white px-6 py-2 rounded-full font-bold hover:bg-[#A68500] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
                >
                    {isSubmitting ? <ArrowPathIcon className="animate-spin h-5 w-5 mr-2" /> : null}
                    {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                </button>
            </div>
        </div>
    );
};
