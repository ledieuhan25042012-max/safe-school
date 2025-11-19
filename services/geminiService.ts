import { GoogleGenAI } from "@google/genai";

// Use environment variable for safety, but fall back gracefully if not set in this demo environment
const API_KEY = process.env.API_KEY || '';

export const chatWithGemini = async (message: string, history: {role: string, content: string}[]) => {
  if (!API_KEY) {
    return "Vui lòng cấu hình API Key để sử dụng AI.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    
    // Convert simple history format to Gemini format if needed, 
    // but for generateContent we usually just pass the prompt or a chat session.
    // Here we use a simple generateContent for single turn or manage chat history manually.
    // For a persistent chat experience, we use the chat feature.

    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: "Bạn là Robot AI tên là 'Nhí Nhố'. Bạn vui vẻ, thân thiện, hay dùng emoji. Nhiệm vụ của bạn là lắng nghe tâm tư học sinh, tư vấn tâm lý nhẹ nhàng và đưa ra lời khuyên tích cực về an toàn trường học. Nếu vấn đề nghiêm trọng, hãy khuyên học sinh báo cáo ngay cho giáo viên.",
        }
    });

    // Replay history to establish context (simplified for this demo)
    // In a real app, you'd maintain the chat session object.
    // Here we just send the current message for simplicity in this stateless service function
    // or mock the history if using sendMessageStream.
    
    const response = await chat.sendMessage({ message: message });
    return response.text;

  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Xin lỗi, Nhí Nhố đang bị chóng mặt xíu (Lỗi kết nối). Thử lại sau nhé!";
  }
};