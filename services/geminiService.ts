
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
      Act as a senior German HR Consultant.
      Write a "Profil" (Summary) for a Lebenslauf.
      
      Candidate Info:
      Job: ${resumeData.personalInfo.jobTitle}
      Top Skills: ${resumeData.skills.slice(0, 4).map(s => s.name).join(', ')}
      Exp: ${resumeData.experience[0]?.position || ''} at ${resumeData.experience[0]?.company || ''}

      Rules:
      1. Language: German (Formal, Business).
      2. Length: Max 3-4 lines.
      3. Tone: Confident, facts-based, no fluff.
      4. Output ONLY the text. No "Here is the summary" prefix.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error generating summary:", error);
    return "Erfahrener Experte mit fundierten Kenntnissen in der Branche. Zielstrebig und lösungsorientiert.";
  }
};

export const improveExperienceDescription = async (text: string, jobTitle: string): Promise<string> => {
  if (!getApiKey()) return "API Key missing.";

  try {
    const prompt = `
      Act as a German CV Expert.
      Optimize the following job description bullets for a "${jobTitle}".

      Original: "${text}"

      Rules:
      1. Language: German.
      2. Format: Bullet points (•).
      3. Focus on achievements and action verbs.
      4. Remove passive voice.
      5. Keep it realistic.
      6. Output ONLY the bullet points.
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
  targetJobTitle: string,
  jobDescription?: string
): Promise<string> => {
  if (!getApiKey()) return "API Key missing.";

  try {
    let contextPrompt = `
      Applicant: ${resumeData.personalInfo.fullName} (${resumeData.personalInfo.jobTitle})
      Company: ${recipientCompany}
      Target Position: ${targetJobTitle}
      Key Skills: ${resumeData.skills.slice(0, 5).map(s => s.name).join(', ')}
      Experience: ${resumeData.experience[0]?.description || 'Experienced professional'}
    `;

    if (jobDescription && jobDescription.length > 10) {
        contextPrompt += `\n\nJOB ADVERTISEMENT (REQUESTED SKILLS): \n"${jobDescription}"\n\nINSTRUCTION: Analyze the job advertisement above. Match the applicant's skills to the specific requirements mentioned in the ad. Mention keywords from the ad naturally.`;
    }

    const prompt = `
      TASK: Write the BODY CONTENT of a German Cover Letter (Anschreiben).
      ROLE: Expert HR Specialist & Career Coach.
      
      CONTEXT:
      ${contextPrompt}

      STRICT RULES:
      1. Language: Native German Business Level (DIN 5008 style).
      2. NO placeholders like [Date], [Address], [Subject]. The UI handles these.
      3. NO labels like "Subject:", "Salutation:". 
      4. Start directly with the Salutation (e.g., "Sehr geehrte Frau ${recipientName.split(' ').pop() || 'Damen und Herren'},").
      5. TONE: Human, authentic, professional, convincing. NOT robotic, NOT flowery. Avoid standard phrases like "Hiermit bewerbe ich mich". Start with a strong hook about why the candidate fits.
      6. LENGTH: Maximum 250-300 words. It MUST fit on a single A4 page combined with the header.
      7. Ending: End with "Mit freundlichen Grüßen," and nothing else below (no signature placeholder).
      8. IMPORTANT: If a Job Advertisement is provided, explicitly address 2-3 key requirements from it and explain why the candidate is a match.

      OUTPUT:
      Just the raw text of the letter starting from Salutation to Closing.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error generating cover letter:", error);
    return "Sehr geehrte Damen und Herren,\n\nleider konnte der Text nicht generiert werden. Bitte prüfen Sie Ihre Internetverbindung oder versuchen Sie es später erneut.\n\nMit freundlichen Grüßen";
  }
};

// NEW: Real Job Search using Google Search Tool
export const findJobsWithAI = async (query: string, location: string): Promise<any[]> => {
    if (!getApiKey()) {
        console.warn("No API Key");
        return [];
    }

    try {
        const searchQuery = `Current job openings for ${query} in ${location} site:linkedin.com/jobs OR site:stepstone.de OR site:indeed.com`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Find 5 real, active job listings for "${query}" in "${location}". 
            
            Return a STRICT JSON array. Each object must have:
            - title (string)
            - company (string)
            - location (string)
            - platform (string, e.g. LinkedIn, StepStone)
            - date (string, e.g. "Vor 2 Tagen" or specific date)
            - url (string, the direct link found in search grounding)
            
            Use the Google Search tool to find real data. If you find a URL in the grounding metadata, put it in the 'url' field.`,
            config: {
                tools: [{ googleSearch: {} }],
                responseMimeType: "application/json"
            }
        });

        const text = response.text;
        
        // Parse JSON
        try {
            const jobs = JSON.parse(text);
            // Enrich with IDs if missing
            return jobs.map((j: any, i: number) => ({
                id: `real-job-${Date.now()}-${i}`,
                type: 'Vollzeit', // Default guess
                ...j
            }));
        } catch (e) {
            console.error("Failed to parse job JSON", e);
            return [];
        }

    } catch (error) {
        console.error("Job Search Error:", error);
        return [];
    }
};
