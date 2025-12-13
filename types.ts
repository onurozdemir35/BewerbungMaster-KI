
export type TemplateType = 'modern' | 'classic' | 'minimalist' | 'professional' | 'creative' | 'executive';

export type FontFamily = 'sans' | 'serif' | 'mono' | 'lato' | 'roboto' | 'opensans' | 'robotoslab';
export type FontSize = 'xs' | 'small' | 'medium' | 'large' | 'xl';
export type PhotoShape = 'square' | 'circle' | 'rounded';

export interface DesignSettings {
  color: string;
  font: FontFamily;
  size: FontSize;
  photoShape: PhotoShape;
}

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  address: string;
  website?: string;
  birthDate?: string;
  birthPlace?: string;
  photoUrl?: string; 
  photoPosX?: number; // 0-100%
  photoPosY?: number; // 0-100%
  photoScale?: number; // 1-2
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description?: string;
}

export interface Skill {
  id: string;
  name: string;
  level: number; // 1-5
}

export interface Language {
  id: string;
  name: string;
  level: string; 
}

export interface CustomItem {
  id: string;
  title: string;     // e.g. "AWS Certified Solutions Architect"
  subtitle: string;  // e.g. "Amazon Web Services"
  dateStr: string;   // e.g. "2023"
  description: string;
}

export interface CustomSection {
  id: string;
  title: string; // e.g. "Zertifikate", "Projekte", "Ehrenamt"
  items: CustomItem[];
}

export interface ResumeData {
  id: string;
  title: string; // Name of the document (e.g. "BMW Application")
  lastModified: number;
  personalInfo: PersonalInfo;
  experience: Experience[];
  education: Education[];
  skills: Skill[];
  languages: Language[];
  customSections: CustomSection[];
  summary?: string;
  sectionOrder: string[]; // Order of sections
}

export interface CoverLetterData {
  id: string;
  title: string;
  lastModified: number;
  recipientName: string;
  recipientCompany: string;
  recipientAddress: string;
  subject: string;
  content: string; // Now includes salutation and closing inside
  senderInfo: PersonalInfo; 
}

// History Item for Career Center
export interface ApplicationHistoryItem {
    id: string;
    companyName: string;
    jobTitle: string;
    dateSent: string;
    status: 'Sent' | 'Interview' | 'Offer' | 'Rejected';
    notes?: string;
    contentSnapshot?: string; // Snapshot of what was sent
}

// Application Folder (Bewerbungsmappe)
export interface ApplicationFolder {
    id: string;
    name: string;
    resumeId?: string;
    coverLetterId?: string;
    lastModified: number;
}

export const INITIAL_RESUME: ResumeData = {
  id: 'default-resume',
  title: 'Mein Lebenslauf',
  lastModified: Date.now(),
  personalInfo: {
    fullName: 'Max Mustermann',
    jobTitle: 'Senior Software Entwickler',
    email: 'max.mustermann@example.com',
    phone: '+49 123 4567890',
    address: 'Musterstraße 1, 10115 Berlin',
    birthDate: '1990-01-01',
    birthPlace: 'Berlin',
    photoPosX: 50,
    photoPosY: 50,
    photoScale: 1
  },
  experience: [
    {
      id: '1',
      company: 'Tech Solutions GmbH',
      position: 'Senior Full Stack Developer',
      location: 'Berlin',
      startDate: '2020-01',
      endDate: '',
      current: true,
      description: '• Technische Leitung eines 5-köpfigen Entwicklerteams für Cloud-native Anwendungen.\n• Architekturdesign und Implementierung von Microservices mit Node.js und Kubernetes.\n• Einführung von CI/CD-Pipelines (GitLab CI), was die Deployment-Zeit um 40% reduzierte.'
    }
  ],
  education: [
    {
      id: '1',
      institution: 'Technische Universität Berlin',
      degree: 'M.Sc. Informatik',
      location: 'Berlin',
      startDate: '2013-10',
      endDate: '2016-02',
      current: false,
      description: 'Masterarbeit: "Machine Learning in Distributed Systems" (Note: 1.3)'
    }
  ],
  skills: [
    { id: '1', name: 'JavaScript / TypeScript', level: 5 },
    { id: '2', name: 'React & Next.js', level: 5 },
    { id: '3', name: 'Node.js & Express', level: 4 }
  ],
  languages: [
    { id: '1', name: 'Deutsch', level: 'Muttersprache' },
    { id: '2', name: 'Englisch', level: 'Verhandlungssicher (C1)' }
  ],
  customSections: [],
  summary: 'Leidenschaftlicher Senior Softwareentwickler mit über 8 Jahren Erfahrung in der Konzeption und Umsetzung komplexer Webanwendungen.',
  sectionOrder: ['summary', 'experience', 'education', 'skills', 'languages']
};

export const INITIAL_COVER_LETTER: CoverLetterData = {
  id: 'default-cover',
  title: 'Bewerbung Tech AG',
  lastModified: Date.now(),
  recipientName: 'Frau Müller',
  recipientCompany: 'Innovative Tech AG',
  recipientAddress: 'Technologiepark 1, 80331 München',
  subject: 'Bewerbung als Senior Software Entwickler - Ref. Nr. 12345',
  content: 'Sehr geehrte Frau Müller,\n\nmit großem Interesse habe ich Ihre Stellenausschreibung gelesen. Als erfahrener Full Stack Entwickler sehe ich in der Position bei der Innovative Tech AG die ideale Möglichkeit, meine Fähigkeiten einzusetzen.\n\nIn meiner aktuellen Position verantworte ich die Architektur unserer Kernprodukte. Besonders stolz bin ich auf die erfolgreiche Migration unserer Monolithen in eine Microservices-Architektur.\n\nIch freue mich auf Ihre Rückmeldung.\n\nMit freundlichen Grüßen,\n\nMax Mustermann',
  senderInfo: INITIAL_RESUME.personalInfo
};
