import { GoogleGenAI } from "@google/genai";
import { ResumeData, Experience } from "../types";

// Helper to check for API key
const getApiKey = (): string => {
  const key = process.env.API_KEY;
  if (!key) {
    console.warn("API_KEY is not set in process.env");
    return "";
  }
  return key;
};

// Initialize GenAI
const ai = new GoogleGenAI({ apiKey: getApiKey() });

export const generateProfessionalSummary = async (resumeData: ResumeData): Promise<string> => {
  if (!getApiKey()) return "API Key missing. Please configure your API key.";

  try {
    const prompt = `
      Act as a professional German HR consultant.
      Write a concise, professional summary (Profil) for a German CV (Lebenslauf) based on the following data:
      Job Title: ${resumeData.personalInfo.jobTitle}
      Skills: ${resumeData.skills.map(s => s.name).join(', ')}
      Recent Experience: ${resumeData.experience[0]?.position} at ${resumeData.experience[0]?.company}

      Requirements:
      - Language: German
      - Tone: Professional, confident, concise.
      - Length: 2-3 sentences.
      - No introductory text, just the summary.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error generating summary:", error);
    return "Error generating summary. Please try again.";
  }
};

export const improveExperienceDescription = async (text: string, jobTitle: string): Promise<string> => {
  if (!getApiKey()) return "API Key missing.";

  try {
    const prompt = `
      Act as a professional German HR consultant.
      Rewrite the following job description bullet points for a "${jobTitle}" role to be more impactful, action-oriented, and professional for a German CV.
      
      Current Text:
      "${text}"

      Requirements:
      - Language: German
      - Format: Bullet points (using •).
      - Improve clarity and impact.
      - Keep it realistic based on the input.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error improving description:", error);
    return text; // Return original if fail
  }
};

export const generateCoverLetter = async (
  resumeData: ResumeData, 
  recipientCompany: string, 
  recipientName: string,
  targetJobTitle: string
): Promise<string> => {
  if (!getApiKey()) return "API Key missing.";

  try {
    const prompt = `
      Act as a professional German career coach.
      Write a compelling cover letter (Anschreiben) for the position of "${targetJobTitle}" at "${recipientCompany}".
      
      Sender: ${resumeData.personalInfo.fullName}
      Recipient: ${recipientName}
      
      Key Qualifications from Resume:
      - ${resumeData.skills.slice(0, 5).map(s => s.name).join(', ')}
      - Current Role: ${resumeData.personalInfo.jobTitle}
      - Years of exp: (Infer from ${resumeData.experience[resumeData.experience.length - 1]?.startDate} till now)

      Requirements:
      - Language: German
      - Structure: DIN 5008 compliant style (body only).
      - Tone: Professional, enthusiastic, convincing.
      - Exclude the address header/date (we handle that in UI), just provide the subject line and the body text.
      - Format: 
        Subject: [Subject Line]
        Salutation: [Salutation]
        [Body Paragraphs]
        [Closing]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error generating cover letter:", error);
    return "Error generating cover letter.";
  }
};