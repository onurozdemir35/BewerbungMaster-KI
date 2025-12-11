
export type TemplateType = 'modern' | 'classic' | 'minimalist' | 'professional' | 'creative' | 'executive';

export type FontFamily = 'sans' | 'serif' | 'mono';
export type FontSize = 'small' | 'medium' | 'large';

export interface DesignSettings {
  color: string;
  font: FontFamily;
  size: FontSize;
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
  sectionOrder: string[]; // Order of sections (e.g. ['summary', 'experience', 'custom-1', 'education'])
}

export interface CoverLetterData {
  id: string;
  title: string;
  lastModified: number;
  recipientName: string;
  recipientCompany: string;
  recipientAddress: string;
  subject: string;
  salutation: string;
  content: string;
  senderInfo: PersonalInfo; 
}

export type SectionType = 'personal' | 'experience' | 'education' | 'skills' | 'languages' | 'summary' | string;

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
    birthPlace: 'Berlin'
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
      description: '• Technische Leitung eines 5-köpfigen Entwicklerteams für Cloud-native Anwendungen.\n• Architekturdesign und Implementierung von Microservices mit Node.js und Kubernetes.\n• Einführung von CI/CD-Pipelines (GitLab CI), was die Deployment-Zeit um 40% reduzierte.\n• Mentoring von Junior-Entwicklern und Durchführung von Code Reviews.'
    },
    {
      id: '2',
      company: 'WebAgency Digital',
      position: 'Web Entwickler',
      location: 'Hamburg',
      startDate: '2016-03',
      endDate: '2019-12',
      current: false,
      description: '• Entwicklung von responsiven E-Commerce-Plattformen für internationale Kunden.\n• Frontend-Entwicklung mit React, Redux und Sass.\n• Anbindung von RESTful APIs und Optimierung der Ladezeiten (Performance Tuning).\n• Direkte Kommunikation mit Kunden zur Anforderungsanalyse.'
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
    },
    {
      id: '2',
      institution: 'Hochschule für Technik',
      degree: 'B.Sc. Medieninformatik',
      location: 'Berlin',
      startDate: '2010-10',
      endDate: '2013-09',
      current: false,
      description: 'Schwerpunkt: Web Technologies & UX Design'
    }
  ],
  skills: [
    { id: '1', name: 'JavaScript / TypeScript', level: 5 },
    { id: '2', name: 'React & Next.js', level: 5 },
    { id: '3', name: 'Node.js & Express', level: 4 },
    { id: '4', name: 'Docker & Kubernetes', level: 3 },
    { id: '5', name: 'SQL & NoSQL (MongoDB)', level: 4 },
    { id: '6', name: 'AWS Cloud Services', level: 3 }
  ],
  languages: [
    { id: '1', name: 'Deutsch', level: 'Muttersprache' },
    { id: '2', name: 'Englisch', level: 'Verhandlungssicher (C1)' },
    { id: '3', name: 'Französisch', level: 'Grundkenntnisse (A2)' }
  ],
  customSections: [
    {
      id: 'certifications',
      title: 'Zertifikate & Weiterbildung',
      items: [
        {
          id: 'c1',
          title: 'AWS Certified Solutions Architect – Associate',
          subtitle: 'Amazon Web Services',
          dateStr: '2022',
          description: 'Validierung von technischer Expertise im Design und Deployment skalierbarer Systeme auf AWS.'
        },
        {
          id: 'c2',
          title: 'Professional Scrum Master I (PSM I)',
          subtitle: 'Scrum.org',
          dateStr: '2021',
          description: 'Zertifizierung für agile Projektmanagement-Methoden.'
        }
      ]
    },
    {
      id: 'projects',
      title: 'Projekte',
      items: [
        {
          id: 'p1',
          title: 'Open Source Dashboard Library',
          subtitle: 'GitHub Projekt',
          dateStr: '2023',
          description: 'Entwicklung einer React-Komponentenbibliothek für Datenvisualisierung mit über 500 Stars auf GitHub.'
        }
      ]
    }
  ],
  summary: 'Leidenschaftlicher Senior Softwareentwickler mit über 8 Jahren Erfahrung in der Konzeption und Umsetzung komplexer Webanwendungen. Experte für das JavaScript-Ökosystem (React, Node.js) und moderne Cloud-Architekturen. Ich zeichne mich durch eine lösungsorientierte Arbeitsweise und starke Teamfähigkeit aus und suche nach neuen Herausforderungen in einem innovativen Tech-Umfeld.',
  sectionOrder: ['summary', 'experience', 'education', 'certifications', 'projects', 'skills', 'languages']
};

export const INITIAL_COVER_LETTER: CoverLetterData = {
  id: 'default-cover',
  title: 'Bewerbung Tech AG',
  lastModified: Date.now(),
  recipientName: 'Frau Müller',
  recipientCompany: 'Innovative Tech AG',
  recipientAddress: 'Technologiepark 1, 80331 München',
  subject: 'Bewerbung als Senior Software Entwickler - Ref. Nr. 12345',
  salutation: 'Sehr geehrte Frau Müller,',
  content: 'mit großem Interesse habe ich Ihre Stellenausschreibung auf Ihrer Webseite gelesen. Als erfahrener Full Stack Entwickler, der seit Jahren erfolgreich skalierbare Cloud-Lösungen konzipiert und umsetzt, sehe ich in der ausgeschriebenen Position bei der Innovative Tech AG die ideale Möglichkeit, meine Fähigkeiten gewinnbringend einzusetzen.\n\nIn meiner aktuellen Position bei der Tech Solutions GmbH verantworte ich als Lead Developer die Architektur unserer Kernprodukte. Besonders stolz bin ich auf die erfolgreiche Migration unserer Monolithen in eine Microservices-Architektur, wodurch wir die Ausfallsicherheit um 99,9% steigern konnten. Diese Erfahrung möchte ich nutzen, um auch Ihre digitalen Produkte auf das nächste Level zu heben.\n\nNeben meiner technischen Expertise in React, Node.js und AWS bringe ich fundierte Erfahrung in agilen Methoden (Scrum) mit. Ich schätze eine offene Feedbackkultur und den stetigen Wissensaustausch im Team. Ihr Unternehmen verfolge ich schon länger aufgrund Ihrer innovativen Ansätze im Bereich KI-Integration, und ich wäre begeistert, Teil dieser Entwicklung zu sein.\n\nGerne stelle ich mich Ihnen in einem persönlichen Gespräch vor und freue mich auf Ihre Rückmeldung.',
  senderInfo: INITIAL_RESUME.personalInfo
};
