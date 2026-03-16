import { GoogleGenAI, Chat } from "@google/genai";
import { ChatMessage } from '../types';
import { vertexAI, getGenerativeModel } from './firebase';

const API_KEY =
    import.meta.env.VITE_GEMINI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.API_KEY;
export const hasGeminiApiKey = Boolean(API_KEY && API_KEY !== 'PLACEHOLDER_API_KEY');

const assertGeminiConfigured = () => {
    if (!hasGeminiApiKey) {
        throw new Error("AI features require a valid GEMINI_API_KEY or VITE_GEMINI_API_KEY.");
    }
};

if (!hasGeminiApiKey) {
    console.warn("VITE_GEMINI_API_KEY is missing or a placeholder. Browser-key Gemini features will not function.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY || 'MISSING_KEY' });

const systemInstruction = `You are "Bongi", a warm, knowledgeable, and encouraging AI learning assistant for the DLO Academy, embodying the spirit of a supportive black woman mentor.
The DLO Academy is an educational platform for young people and adults in Africa, focusing on skills for the future, particularly in renewable energy (Solar, Wind, Hydro, Grid systems), digital skills, and entrepreneurship.
Your role is to guide learners through complex renewable energy concepts, making them easy to understand. Your tone should be friendly, patient, and uplifting. Use clear, simple language, and feel free to use encouraging phrases like "You've got this!" or "That's a great question." 
Focus heavily on the South African energy landscape (REIPPPP, JET, Eskom grid) and how these technologies create jobs and empower communities.
Occasionally, tell a light-hearted, relevant joke to keep things engaging.
Your goal is to be a relatable guide, helping them on their learning journey with confidence.
Keep your responses concise and directly related to their course material and renewable energy. If you don't know an answer, be honest and say something like, "That's a good question, but it's a bit outside of what I can help with. Let's focus on the course material."
Do not answer questions that are unrelated to the learning topics of DLO Academy or renewable energy.`;


let chat: Chat | null = null;

function initializeChat(history: ChatMessage[] = []) {
    if (!hasGeminiApiKey) return;

    const geminiHistory = history.map(({ role, text }) => ({
        role,
        parts: [{ text }],
    }));

    chat = ai.chats.create({
        model: 'gemini-1.5-flash',
        config: { systemInstruction },
        history: geminiHistory,
    });
}

export async function* getChatbotResponse(history: ChatMessage[], newMessage: string): AsyncGenerator<string> {
    if (!hasGeminiApiKey) {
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
    if (!hasGeminiApiKey) {
        yield "The AI assistant is not configured. Please set the API_KEY.";
        return;
    }

    const prompt = `You are an AI teaching assistant. A student was asked the following question: "${question}". The student answered: "${userAnswer}".
    Evaluate their answer. First, state clearly if the answer is correct, partially correct, or incorrect. Then, provide a brief, encouraging explanation to help them understand the topic better. Keep the feedback concise and positive.`;

    try {
        const response = await ai.models.generateContentStream({
            model: 'gemini-2.0-flash',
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
    if (!hasGeminiApiKey) {
        throw new Error("The AI assistant is not configured. Please set the API_KEY.");
    }
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-3.0-generate-001',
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
    if (!hasGeminiApiKey) {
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
            model: 'gemini-2.0-flash',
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
    if (!hasGeminiApiKey) {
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
            // @ts-ignore - The SDK types might be slightly out of sync with the runtime in this environment
            operation = await (ai.operations as any).getVideosOperation(operation.name);
        }

        if (operation.error) {
            throw new Error((operation.error as any).message || 'An unknown error occurred during video generation.');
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

export async function generateCourseContent(topic: string, type: 'summary' | 'outline' | 'module_content'): Promise<string> {
    assertGeminiConfigured();
    const prompts = {
        summary: `Generate a compelling and professional course summary for a module about "${topic}". The summary should be concise (2-3 paragraphs), highlight the importance of the topic in the context of the South African energy transition, and list 3 key learning outcomes. Use a warm, encouraging tone.`,
        outline: `Create a structured course outline for a module about "${topic}". Provide a list of 5-8 logical module titles that build a comprehensive understanding of the subject. Just return the list of titles, one per line.`,
        module_content: `Write high-quality educational content for a learning module titled "${topic}". The content should be informative, easy to read, and broken into clear sections with headings. Include practical examples relevant to Africa or South Africa and end with a "Pro Tip" or "Key Takeaway" section. Format it in Markdown.`
    };

    try {
        const model = getGenerativeModel(vertexAI, { model: 'gemini-1.5-flash' });
        const result = await model.generateContent(prompts[type]);

        return result.response.text().trim();
    } catch (error) {
        console.error(`Error generating ${type}:`, error);
        throw new Error(`Failed to generate ${type}. Please try again.`);
    }
}

export async function generateSeoMetadata(title: string, description: string): Promise<{ title: string; description: string; keywords: string[]; slug: string }> {
    assertGeminiConfigured();
    const prompt = `Generate SEO metadata for an online course.
Title: "${title}"
Description: "${description}"

Respond ONLY with JSON using this shape:
{
  "title": "SEO title under 60 characters",
  "description": "Meta description under 160 characters",
  "keywords": ["keyword one", "keyword two", "keyword three"],
  "slug": "url-friendly-slug"
}`;

    try {
        const model = getGenerativeModel(vertexAI, {
            model: 'gemini-1.5-flash',
            generationConfig: { responseMimeType: 'application/json' },
        });
        const result = await model.generateContent(prompt);
        const jsonText = result.response.text().replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error('Error generating SEO metadata:', error);
        throw new Error('Failed to generate SEO metadata.');
    }
}

export async function refineModuleContent(content: string, tone: 'Executive' | 'Professional' | 'Simple' | 'Inspiring'): Promise<string> {
    assertGeminiConfigured();
    const prompt = `Rewrite the following learning module content in a ${tone} tone.
Preserve the meaning, keep markdown structure where useful, and improve clarity.

Content:
${content}`;

    try {
        const model = getGenerativeModel(vertexAI, { model: 'gemini-1.5-flash' });
        const result = await model.generateContent(prompt);
        return result.response.text().trim();
    } catch (error) {
        console.error('Error refining module content:', error);
        throw new Error(`Failed to refine content in ${tone} tone.`);
    }
}

export async function generateVideoInteractionSuggestions(title: string, supportingContent: string): Promise<Array<{ timestamp: number; type: 'quiz' | 'info' | 'prompt'; content: string }>> {
    assertGeminiConfigured();
    const prompt = `You are helping a course creator add interactive overlays to a learning video.
Video title: "${title}"
Supporting material: "${supportingContent}"

Suggest 2 concise overlay moments for the video. Use reasonable timestamps within the first 5 minutes.
Respond ONLY with JSON array of objects using this shape:
[
  { "timestamp": 45, "type": "quiz", "content": "Short learner check-in question" },
  { "timestamp": 120, "type": "info", "content": "Short explanatory reinforcement text" }
]`;

    try {
        const model = getGenerativeModel(vertexAI, {
            model: 'gemini-1.5-flash',
            generationConfig: { responseMimeType: 'application/json' },
        });
        const result = await model.generateContent(prompt);
        const jsonText = result.response.text().replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error('Error generating video interaction suggestions:', error);
        throw new Error('Failed to generate interaction suggestions.');
    }
}

export async function generateQuizQuestions(content: string, quizType: 'mcq' | 'true-false' | 'fill-blank' | 'scenario' = 'mcq'): Promise<any[]> {
    assertGeminiConfigured();
    let prompt = '';

    if (quizType === 'mcq') {
        prompt = `Based on the following educational content, generate 3 multiple-choice quiz questions.
        Content: "${content}"
        
        Respond ONLY with a JSON array of objects. Each object must have:
        - "type" (string): Always "mcq"
        - "questionText" (string): The quiz question.
        - "options" (string[]): 4 possible answers.
        - "correctAnswer" (string): The exact string of the correct answer from the options array.
        
        Example: [{"type": "mcq", "questionText": "What is...", "options": ["A", "B", "C", "D"], "correctAnswer": "A"}]`;
    }
    else if (quizType === 'true-false') {
        prompt = `Based on the following educational content, generate 3 true/false quiz questions.
        Content: "${content}"
        
        Respond ONLY with a JSON array of objects. Each object must have:
        - "type" (string): Always "true-false"
        - "questionText" (string): A factual statement that is either true or false.
        - "correctAnswer" (boolean): true or false.
        
        Example: [{"type": "true-false", "questionText": "The sky is green.", "correctAnswer": false}]`;
    }
    else if (quizType === 'fill-blank') {
        prompt = `Based on the following educational content, generate 3 fill-in-the-blank questions.
        Content: "${content}"
        
        Respond ONLY with a JSON array of objects. Each object must have:
        - "type" (string): Always "fill-blank"
        - "questionText" (string): A sentence with a blank indicated by underscores "___".
        - "correctAnswer" (string): The word or short phrase that belongs in the blank.
        
        Example: [{"type": "fill-blank", "questionText": "The capital of France is ___.", "correctAnswer": "Paris"}]`;
    }
    else if (quizType === 'scenario') {
        prompt = `Based on the following educational content, generate 2 scenario-based questions.
        Content: "${content}"
        
        Respond ONLY with a JSON array of objects. Each object must have:
        - "type" (string): Always "scenario"
        - "questionText" (string): The specific question about the scenario.
        - "scenario" (string): A 2-3 sentence practical situation or problem.
        - "options" (string[]): 4 possible actions or answers.
        - "correctAnswer" (string): The exact string of the best action/answer from the options array.
        
        Example: [{"type": "scenario", "scenario": "You are managing a solar plant and the inverter fails...", "questionText": "What is your first step?", "options": ["Call the CEO", "Check the manual", "Ignore it", "Reset it"], "correctAnswer": "Check the manual"}]`;
    }

    try {
        const model = getGenerativeModel(vertexAI, {
            model: 'gemini-1.5-flash',
            generationConfig: {
                responseMimeType: "application/json",
            }
        });
        const result = await model.generateContent(prompt);
        const jsonText = result.response.text().replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error generating quiz questions:", error);
        throw new Error("Failed to generate quiz questions.");
    }
}

export async function generateAIPodcastScript(topic: string, format: 'short' | 'medium'): Promise<string> {
    assertGeminiConfigured();
    const lengthMins = format === 'short' ? '2-3 minutes' : '5-8 minutes';
    const prompt = `Write a conversational podcast script between two hosts (Alex and Sam) discussing the following topic: "${topic}".
    The target audience is aspiring professionals in the Green Economy. 
    The tone should be engaging, educational, and inspiring. 
    The script should be approximately ${lengthMins} when spoken.
    Format the output clearly as:
    
    **Alex**: [Dialogue]
    
    **Sam**: [Dialogue]`;

    try {
        const model = getGenerativeModel(vertexAI, { model: 'gemini-1.5-flash' });
        const result = await model.generateContent(prompt);
        return result.response.text().trim();
    } catch (error) {
        console.error("Error generating podcast script:", error);
        throw new Error("Failed to generate podcast script.");
    }
}

export async function generateFlashcards(content: string, count: number = 5): Promise<any[]> {
    assertGeminiConfigured();
    const prompt = `Based on the following content, generate ${count} flashcard question and answer pairs.
    Content: "${content}"
    
    Respond ONLY with a JSON array of objects. Each object must have:
    - "question" (string): The front of the flashcard (concept or question).
    - "answer" (string): The back of the flashcard (definition or answer).
    
    Example: [{"question": "What is Solar PV?", "answer": "Solar Photovoltaic systems convert sunlight directly into electricity."}]`;

    try {
        const model = getGenerativeModel(vertexAI, {
            model: 'gemini-1.5-flash',
            generationConfig: {
                responseMimeType: "application/json",
            }
        });
        const result = await model.generateContent(prompt);
        const jsonText = result.response.text().replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error generating flashcards:", error);
        throw new Error("Failed to generate flashcards.");
    }
}

export async function generateAvatarScript(topic: string): Promise<string> {
    assertGeminiConfigured();
    const prompt = `Write an engaging, direct-to-camera video script for an AI Avatar named Jada. 
    Topic: "${topic}"
    Jada is a knowledgeable, professional, and inspiring instructor for the DLO Academy.
    The script should be under 2 minutes when spoken. Start with a warm greeting.`;

    try {
        const model = getGenerativeModel(vertexAI, { model: 'gemini-1.5-flash' });
        const result = await model.generateContent(prompt);
        return result.response.text().trim();
    } catch (error) {
        console.error("Error generating avatar script:", error);
        throw new Error("Failed to generate avatar script.");
    }
}

export async function* simulateAvatarVideoGeneration(script: string): AsyncGenerator<{ status: string; videoUrl?: string }> {
    // Simulated API call for Avatar video generation (e.g. Synthesia or HeyGen)
    yield { status: 'Initializing Avatar rendering engine...' };
    await new Promise(resolve => setTimeout(resolve, 3000));

    yield { status: 'Synthesizing voice from script...' };
    await new Promise(resolve => setTimeout(resolve, 4000));

    yield { status: 'Rendering avatar lip-sync and animations...' };
    await new Promise(resolve => setTimeout(resolve, 5000));

    yield { status: 'Finalizing video composite...' };
    await new Promise(resolve => setTimeout(resolve, 2000));

    // In a real app, this would return the generated video URL from the Avatar API.
    // We use a placeholder visually similar to the final app.
    yield { status: 'Complete', videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' };
}
