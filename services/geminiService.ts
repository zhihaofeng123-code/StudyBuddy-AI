import { GoogleGenAI, Type } from "@google/genai";
import { StudyMaterial, QuizQuestion, FileData } from "../types";

const apiKey = process.env.API_KEY;
// Initialize securely inside functions to ensure env vars are ready
const getAI = () => new GoogleGenAI({ apiKey });

export const generateStudyMaterial = async (notes: string, fileData?: FileData): Promise<StudyMaterial> => {
  const ai = getAI();
  
  const prompt = `
    You are an expert tutor designed to help students learn efficiently. Analyze the provided content (text and/or file).
    1. Generate a short, relevant Topic Title (max 5 words).
    2. Create a concise, easy-to-understand summary.
    3. Extract exactly 3-5 distinct key concepts or definitions that are crucial for understanding.
    4. Generate a quiz with exactly 5 multiple-choice questions based on the notes.
       Each question must have 4 options and one correct answer.
  `;

  // Build the content parts
  const userContentParts: any[] = [{ text: prompt }];

  if (notes && notes.trim().length > 0) {
    userContentParts.push({ text: `Here are the notes/questions text:\n\n${notes}` });
  }

  if (fileData) {
    userContentParts.push({
      inlineData: {
        mimeType: fileData.mimeType,
        data: fileData.data
      }
    });
    userContentParts.push({ text: "Analyze the content of this file (e.g., lecture slides, textbook page, or handwritten notes) to generate the study material." });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        { role: 'user', parts: userContentParts }
      ],
      config: {
        systemInstruction: "You are a supportive and encouraging study assistant. Output strictly valid JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING, description: "A short title (max 5 words) for these notes." },
            summary: { type: Type.STRING, description: "A concise summary of the notes." },
            keyConcepts: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "List of key concepts."
            },
            quiz: {
              type: Type.ARRAY,
              description: "5 multiple choice questions.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  question: { type: Type.STRING },
                  options: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: "Array of 4 possible answers." 
                  },
                  correctOptionIndex: { 
                    type: Type.INTEGER, 
                    description: "The index (0-3) of the correct answer." 
                  }
                },
                required: ["id", "question", "options", "correctOptionIndex"]
              }
            }
          },
          required: ["topic", "summary", "keyConcepts", "quiz"]
        }
      }
    });

    if (!response.text) {
      throw new Error("No response from AI");
    }

    const data = JSON.parse(response.text) as StudyMaterial;
    
    // Sanitize to ensure we have IDs
    data.quiz = data.quiz.map((q, idx) => ({ ...q, id: idx }));
    
    // Fallback if topic is missing for some reason
    if (!data.topic) data.topic = "Study Session";

    return data;

  } catch (error) {
    console.error("Error generating study material:", error);
    throw new Error("Failed to process notes. Please try again.");
  }
};

export const generateQuizFeedback = async (
  notes: string,
  quiz: QuizQuestion[],
  userAnswers: Record<number, number>
): Promise<string> => {
  const ai = getAI();

  // Construct a readable representation of the quiz performance
  const performanceData = quiz.map((q) => {
    const userAnswerIndex = userAnswers[q.id];
    const isCorrect = userAnswerIndex === q.correctOptionIndex;
    return `
      Question: ${q.question}
      Correct Answer: ${q.options[q.correctOptionIndex]}
      User Answer: ${userAnswerIndex !== undefined ? q.options[userAnswerIndex] : "Skipped"}
      Result: ${isCorrect ? "Correct" : "Incorrect"}
    `;
  }).join("\n");

  const prompt = `
    Based on the original material and the student's quiz performance, provide a helpful summary.
    
    1. Acknowledge what they got right briefly with positive reinforcement.
    2. Focus on the Incorrect answers: Explain WHY the correct answer is correct and clarify the specific misunderstanding based on the notes.
    3. Use a clear, friendly, and encouraging tone suitable for a student.
    4. Keep it under 200 words.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        { role: 'user', parts: [{ text: `Original Notes/Context: ${notes || "Content was provided via file upload."}` }] },
        { role: 'user', parts: [{ text: `Quiz Performance Data:\n${performanceData}` }] },
        { role: 'user', parts: [{ text: prompt }] }
      ]
    });

    return response.text || "Could not generate feedback.";
  } catch (error) {
    console.error("Error generating feedback:", error);
    return "Great job completing the quiz! Review your notes to clarify any missed questions.";
  }
};
