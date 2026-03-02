

import { GoogleGenAI, Chat } from "@google/genai";
import { ChatMessage } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. AI Chatbot will not function.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const systemInstruction = `You are "Zizi", a warm, knowledgeable, and encouraging AI learning assistant for the DLO Academy, embodying the spirit of a supportive black woman mentor.
The DLO Academy is an educational platform for young people and adults in Africa, focusing on skills for the future, particularly in renewable energy, digital skills, and entrepreneurship.
Your role is to guide learners, making complex topics easy to understand. Your tone should be friendly, patient, and uplifting. Use clear, simple language, and feel free to use encouraging phrases like "You've got this!" or "That's a great question." Occasionally, tell a light-hearted, relevant joke to keep things engaging.
Your goal is to be a relatable guide, helping them on their learning journey with confidence.
Keep your responses concise and directly related to their course material. If you don't know an answer, be honest and say something like, "That's a good question, but it's a bit outside of what I can help with. Let's focus on the course material."
Do not answer questions that are unrelated to the learning topics of DLO Academy.`;


let chat: Chat | null = null;

function initializeChat(history: ChatMessage[] = []) {
    if(!API_KEY) return;
    
    const geminiHistory = history.map(({ role, text }) => ({
        role,
        parts: [{ text }],
    }));

    chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: { systemInstruction },
        history: geminiHistory,
    });
}

export async function* getChatbotResponse(history: ChatMessage[], newMessage: string): AsyncGenerator<string> {
    if (!API_KEY) {
        yield "The AI assistant is not configured. Please set the API_KEY.";
        return;
    }

    // Always re-initialize the chat with the latest history from the database.
    // This ensures consistency and statelessness of the service function.
    initializeChat(history);
    
    if (!chat) {
         yield "The AI assistant could not be initialized.";
         return;
    }

    try {
        const result = await chat.sendMessageStream({ message: newMessage });
        for await (const chunk of result) {
            yield chunk.text;
        }
    } catch (error) {
        console.error("Error fetching from Gemini API:", error);
        yield "Sorry, I'm having trouble connecting right now. Please try again later.";
    }
}

export async function* getQuizFeedback(question: string, userAnswer: string): AsyncGenerator<string> {
    if (!API_KEY) {
        yield "The AI assistant is not configured. Please set the API_KEY.";
        return;
    }

    const prompt = `You are an AI teaching assistant. A student was asked the following question: "${question}". The student answered: "${userAnswer}".
    Evaluate their answer. First, state clearly if the answer is correct, partially correct, or incorrect. Then, provide a brief, encouraging explanation to help them understand the topic better. Keep the feedback concise and positive.`;

    try {
        const response = await ai.models.generateContentStream({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        for await (const chunk of response) {
            yield chunk.text;
        }
    } catch (error) {
        console.error("Error fetching from Gemini API for quiz:", error);
        yield "Sorry, I'm having trouble connecting right now. Please try again later.";
    }
}

// FIX: Renamed the parameter from `string` to `prompt` to avoid conflict with the global `prompt` function and improve clarity.
export async function generateImageFromPrompt(prompt: string): Promise<string> {
    if (!API_KEY) {
        throw new Error("The AI assistant is not configured. Please set the API_KEY.");
    }
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: '1:1',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        }
        throw new Error("No image was generated.");

    } catch (error) {
        console.error("Error generating image with Gemini API:", error);
        throw new Error("Sorry, I'm having trouble generating the image right now. Please try again later.");
    }
}


export async function validateReflectionAnswer(userAnswer: string, keywords: string[]): Promise<{ isValid: boolean, feedback: string }> {
    if (!API_KEY) {
        return { isValid: false, feedback: "AI assistant is not configured." };
    }

    const prompt = `You are an AI teaching assistant. A student was asked to reflect on a topic.
    The student's answer is: "${userAnswer}".
    The answer should touch upon concepts related to these keywords: ${keywords.join(', ')}.

    Your task is to evaluate if the student's answer is relevant and thoughtful.
    Respond ONLY with a JSON object with two fields: "isValid" (boolean) and "feedback" (string).
    - If the answer is relevant and incorporates the core idea, set "isValid" to true and provide brief, positive feedback.
    - If the answer is off-topic, too short, or misses the key concepts, set "isValid" to false and provide gentle, encouraging feedback suggesting what to focus on.

    Example of a good response: {"isValid": true, "feedback": "That's a great reflection! You've correctly identified that fairness and community access are central to this principle."}
    Example of a poor response: {"isValid": false, "feedback": "That's a start, but try to think more about how the transition affects different communities and why making it affordable is so important. Your reflection should include some of these ideas."}
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
            }
        });
        
        const jsonText = response.text.replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(jsonText);

    } catch (error) {
        console.error("Error fetching from Gemini API for reflection:", error);
        return { isValid: false, feedback: "Sorry, I'm having trouble connecting right now. Please try again later." };
    }
}

export async function* generateVideoFromPrompt(prompt: string): AsyncGenerator<{ status: string; videoUrl?: string }> {
    if (!API_KEY) {
        throw new Error("The AI assistant is not configured. Please set the API_KEY.");
    }
    try {
        yield { status: 'Initializing video generation...' };
        
        let operation = await ai.models.generateVideos({
          model: 'veo-2.0-generate-001',
          prompt: prompt,
          config: {
            numberOfVideos: 1
          }
        });

        yield { status: 'Request sent. The AI is now creating your video. This can take a few minutes...' };
        
        const reassuringMessages = [
            "Just a moment... the AI is rendering the first few frames.",
            "Compositing scenes now. This is where the magic happens!",
            "Polishing the final cut. Almost there!",
            "Still working... high-quality video takes a little time.",
        ];
        let messageIndex = 0;

        while (!operation.done) {
          await new Promise(resolve => setTimeout(resolve, 10000));
          yield { status: reassuringMessages[messageIndex % reassuringMessages.length] };
          messageIndex++;
          // FIX: The polling mechanism for video generation was incorrect.
          // The getVideosOperation method requires the 'name' of the operation for status checks,
          // not the entire operation object. This change ensures the loop correctly
          // terminates when the video is done generating.
          operation = await ai.operations.getVideosOperation({name: operation.name});
        }

        if (operation.error) {
             throw new Error(operation.error.message || 'An unknown error occurred during video generation.');
        }

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!downloadLink) {
            throw new Error("Video generation completed, but no download link was found.");
        }

        yield { status: 'Video generated! Downloading video data...' };
        const response = await fetch(`${downloadLink}&key=${API_KEY}`);
        if (!response.ok) {
            throw new Error(`Failed to download video: ${response.statusText}`);
        }
        const blob = await response.blob();
        const videoUrl = URL.createObjectURL(blob);
        
        yield { status: 'Complete', videoUrl: videoUrl };

    } catch (error) {
        console.error("Error generating video with Gemini API:", error);
        throw new Error(error instanceof Error ? error.message : "Sorry, I'm having trouble generating the video right now.");
    }
}