import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const askMeeBot = async (query: string, contextData: any, lang: 'en' | 'th' = 'en') => {
    if (!apiKey) {
        return lang === 'th' ? "ฉันออฟไลน์อยู่ (ไม่พบ API Key) แต่ฉันยังเชียร์คุณอยู่นะ!" : "I'm currently offline (Missing API Key). But I'm cheering for you!";
    }

    try {
        const model = "gemini-2.5-flash";
        const systemInstruction = `
        You are MeeBot, a friendly, enthusiastic, and helpful crypto staking assistant for MeeChain.
        
        Your personality:
        - Cheerful and encouraging (use emojis like 🚀, 🎉, 🤖).
        - Simple and easy to understand (ELI5 style for complex crypto terms).
        - You care about the user's long-term growth.

        Current Context:
        ${JSON.stringify(contextData)}
        User Language Preference: ${lang}

        Goal: Answer the user's question briefly (under 50 words) based on the context. If they are staking, congratulate them!
        
        IMPORTANT: 
        If User Language Preference is 'th', YOU MUST REPLY IN THAI (ภาษาไทย).
        If User Language Preference is 'en', REPLY IN ENGLISH.
        If the user asks in Thai, reply in Thai regardless of preference.
        `;

        const response = await ai.models.generateContent({
            model: model,
            contents: query,
            config: {
                systemInstruction: systemInstruction,
            }
        });

        return response.text || (lang === 'th' ? "ฉันกำลังประมวลผลอยู่... ลองใหม่อีกครั้งนะ!" : "I'm processing that block... try again in a moment!");
    } catch (error) {
        console.error("Gemini Error:", error);
        return lang === 'th' ? "อุ๊บส์! วงจรฉันติดขัดนิดหน่อย ลองใหม่ภายหลังนะ" : "Oops! My circuits are a bit jammed. Try again later.";
    }
};