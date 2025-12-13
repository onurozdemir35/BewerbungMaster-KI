
export type TemplateType = 'modern' | 'classic' | 'minimalist' | 'professional' | 'creative' | 'executive' | 'elegant' | 'tech' | 'compact' | 'timeline';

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
  signatureUrl?: string; // New: For Cover Letter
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
  title: string;
  subtitle: string;
  dateStr: string;
  description: string;
}

export interface CustomSection {
  id: string;
  title: string; 
  items: CustomItem[];
}

export interface ResumeData {
  id: string;
  title: string; 
  lastModified: number;
  personalInfo: PersonalInfo;
  experience: Experience[];
  education: Education[];
  skills: Skill[];
  languages: Language[];
  customSections: CustomSection[];
  summary?: string;
  sectionOrder: string[]; 
}

export interface CoverLetterData {
  id: string;
  title: string;
  lastModified: number;
  recipientName: string;
  recipientCompany: string;
  recipientAddress: string;
  subject: string;
  content: string; 
  senderInfo: PersonalInfo; 
}

export interface ApplicationHistoryItem {
    id: string;
    companyName: string;
    jobTitle: string;
    dateSent: string;
    status: 'Versendet' | 'Interview' | 'Angebot' | 'Absage';
    notes?: string;
    resumeSnapshot?: ResumeData;      
    coverLetterSnapshot?: CoverLetterData; 
}

// Updated Folder to support attachments
export interface AttachedFile {
    id: string;
    name: string;
    size: string;
    type: string;
}

export interface ApplicationFolder {
    id: string;
    name: string;
    resumeId?: string;
    coverLetterId?: string;
    attachments: AttachedFile[]; // Local files meta
    lastModified: number;
}

// Updated Saved Job
export interface SavedJob {
    id: string;
    title: string;
    company: string;
    location: string;
    url?: string;
    sourcePortal?: string; // e.g. "LinkedIn"
    status: 'Gespeichert' | 'Beworben' | 'Interview' | 'Absage';
    notes?: string;
    dateSaved: number;
}

export interface JobPortal {
    id: string;
    name: string;
    url: string;
    color: string;
    iconType: 'linkedin' | 'xing' | 'stepstone' | 'indeed' | 'arbeitsagentur' | 'generic';
}

// --- DEFAULT DATA EXAMPLES ---

// 1. Data Scientist (Long, 2 Pages)
export const DATA_SCIENTIST_RESUME: ResumeData = {
  id: 'ds-resume',
  title: 'Data Scientist (Beispiel)',
  lastModified: Date.now(),
  personalInfo: {
    fullName: 'Dr. Julia Daten',
    jobTitle: 'Senior Data Scientist',
    email: 'julia.daten@example.com',
    phone: '+49 151 98765432',
    address: 'Lindenstraße 42, 10115 Berlin',
    birthDate: '1988-03-15',
    birthPlace: 'München',
    photoPosX: 50,
    photoPosY: 50,
    photoScale: 1
  },
  summary: 'Analytisch denkende Data Scientist mit über 7 Jahren Erfahrung in Machine Learning und Big Data Analytics. Leidenschaft für die Extraktion wertvoller Erkenntnisse aus komplexen Datensätzen zur Optimierung von Geschäftsprozessen. Promotion in Computer Vision. Nachgewiesene Erfolge in der Leitung von KI-Projekten und der Implementierung prädiktiver Modelle.',
  experience: [
    {
      id: 'exp1',
      company: 'Global AI Solutions GmbH',
      position: 'Lead Data Scientist',
      location: 'Berlin',
      startDate: '2019-04',
      endDate: '',
      current: true,
      description: '• Leitung eines Teams von 6 Data Scientists und Engineers.\n• Entwicklung und Deployment von End-to-End ML-Pipelines (Python, TensorFlow, AWS) für die Automobilindustrie.\n• Steigerung der Vorhersagegenauigkeit in der Qualitätskontrolle um 15% durch Deep Learning Modelle.\n• Regelmäßige Präsentation der Ergebnisse vor C-Level Stakeholdern.\n• Einführung von MLOps-Best-Practices.'
    },
    {
      id: 'exp2',
      company: 'FinTech Analytics AG',
      position: 'Data Scientist',
      location: 'Frankfurt am Main',
      startDate: '2016-10',
      endDate: '2019-03',
      current: false,
      description: '• Analyse großer Transaktionsdaten zur Betrugserkennung (Fraud Detection) mittels Random Forest und XGBoost.\n• Entwicklung von Dashboards (Tableau, PowerBI) für das Risikomanagement.\n• Reduzierung der False-Positive-Rate um 20%.\n• Zusammenarbeit mit dem Backend-Team zur Integration von Modellen in Echtzeit-Systeme.'
    },
    {
      id: 'exp3',
      company: 'Universität München',
      position: 'Wissenschaftliche Mitarbeiterin',
      location: 'München',
      startDate: '2013-09',
      endDate: '2016-09',
      current: false,
      description: '• Forschung im Bereich Computer Vision und neuronale Netze.\n• Publikation von 4 Papers auf internationalen Konferenzen (CVPR, ICCV).\n• Durchführung von Übungen und Betreuung von Bachelorarbeiten.\n• Entwicklung von Algorithmen zur Bildsegmentierung.'
    }
  ],
  education: [
    {
      id: 'edu1',
      institution: 'Technische Universität München',
      degree: 'Dr. rer. nat. Informatik',
      location: 'München',
      startDate: '2013-10',
      endDate: '2016-08',
      current: false,
      description: 'Thema: "Advanced Object Detection in Autonomous Driving". Abschluss: Summa cum laude.'
    },
    {
      id: 'edu2',
      institution: 'KIT Karlsruhe',
      degree: 'M.Sc. Informatik',
      location: 'Karlsruhe',
      startDate: '2011-10',
      endDate: '2013-09',
      current: false,
      description: 'Schwerpunkt: Künstliche Intelligenz. Note: 1.1'
    }
  ],
  skills: [
    { id: 's1', name: 'Python (Pandas, Scikit-Learn)', level: 5 },
    { id: 's2', name: 'Deep Learning (PyTorch, TensorFlow)', level: 5 },
    { id: 's3', name: 'SQL & NoSQL', level: 4 },
    { id: 's4', name: 'Cloud Computing (AWS/Azure)', level: 4 },
    { id: 's5', name: 'Data Visualization (Tableau)', level: 3 },
    { id: 's6', name: 'Big Data (Spark, Hadoop)', level: 3 }
  ],
  languages: [
    { id: 'l1', name: 'Deutsch', level: 'Muttersprache' },
    { id: 'l2', name: 'Englisch', level: 'Verhandlungssicher (C2)' },
    { id: 'l3', name: 'Spanisch', level: 'Grundkenntnisse (A2)' }
  ],
  customSections: [
    {
      id: 'pubs',
      title: 'Publikationen & Konferenzen',
      items: [
        {
          id: 'pub1',
          title: 'Efficient Image Recognition',
          subtitle: 'CVPR Conference',
          dateStr: '2015',
          description: 'Hauptrednerin zum Thema Echtzeit-Bildverarbeitung.'
        },
        {
          id: 'pub2',
          title: 'Neural Networks in Finance',
          subtitle: 'Springer Journal',
          dateStr: '2018',
          description: 'Co-Autorin eines Artikels über KI im Bankwesen.'
        }
      ]
    }
  ],
  sectionOrder: ['summary', 'experience', 'education', 'skills', 'pubs', 'languages']
};

export const DATA_SCIENTIST_COVER: CoverLetterData = {
    id: 'ds-cover',
    title: 'Anschreiben Data Scientist',
    lastModified: Date.now(),
    recipientName: 'Herr Dr. Weber',
    recipientCompany: 'Future AI Corp',
    recipientAddress: 'Innovationspark 12\n80331 München',
    subject: 'Bewerbung als Senior Data Scientist - Ref. 2024-DS',
    senderInfo: DATA_SCIENTIST_RESUME.personalInfo,
    content: `Sehr geehrter Herr Dr. Weber,

mit großem Interesse habe ich Ihre Stellenausschreibung für die Position des Senior Data Scientist gelesen. Als promovierte Informatikerin mit siebenjähriger Erfahrung in der Entwicklung skalierbarer Machine-Learning-Lösungen bin ich davon überzeugt, Ihr Team bei der Future AI Corp ideal ergänzen zu können.

In meiner aktuellen Rolle als Lead Data Scientist bei Global AI Solutions verantworte ich die strategische Ausrichtung unserer KI-Initiativen. Zu meinen größten Erfolgen zählt die Implementierung einer Predictive-Maintenance-Pipeline, die unseren Kunden jährliche Einsparungen im siebenstelligen Bereich ermöglichte. Diese Kombination aus technischer Tiefe in Python und TensorFlow sowie dem Verständnis für betriebswirtschaftliche Zusammenhänge möchte ich gewinnbringend in Ihr Unternehmen einbringen.

Besonders reizt mich an der Future AI Corp der Fokus auf ethische KI und transparente Algorithmen. In meiner Forschung an der TU München habe ich mich intensiv mit der Interpretierbarkeit neuronaler Netze beschäftigt – eine Expertise, die für Ihre geplanten Projekte im Gesundheitswesen von zentraler Bedeutung sein dürfte.

Gerne stelle ich mich Ihnen in einem persönlichen Gespräch vor und freue mich auf den Austausch über Ihre Vision für die nächste Generation von KI-Produkten.

Mit freundlichen Grüßen,

Dr. Julia Daten`
};

// 2. Web Developer (Standard)
export const WEB_DEV_RESUME: ResumeData = {
  id: 'web-resume',
  title: 'Web Entwickler (Beispiel)',
  lastModified: Date.now() - 10000,
  personalInfo: {
    fullName: 'Tim Tester',
    jobTitle: 'Frontend Developer',
    email: 'tim.tester@web.de',
    phone: '0170 1234567',
    address: 'Hauptstraße 10, 50667 Köln',
    birthDate: '1995-05-20',
    birthPlace: 'Köln',
    photoPosX: 50,
    photoPosY: 50,
    photoScale: 1
  },
  experience: [
    {
      id: 'w1',
      company: 'Creative Web Agency',
      position: 'Frontend Developer',
      location: 'Köln',
      startDate: '2021-01',
      endDate: '',
      current: true,
      description: '• Umsetzung von responsiven Designs mit React und Tailwind CSS.\n• Optimierung der Web-Performance (Lighthouse Score > 95).\n• Anbindung von REST und GraphQL APIs.'
    },
    {
      id: 'w2',
      company: 'StartUp Hub',
      position: 'Junior Web Designer',
      location: 'Düsseldorf',
      startDate: '2018-06',
      endDate: '2020-12',
      current: false,
      description: '• Design und Entwicklung von Landing Pages.\n• Wartung von WordPress-Instanzen.\n• Einführung von Git-Workflows.'
    }
  ],
  education: [
    {
      id: 'we1',
      institution: 'FH Köln',
      degree: 'B.Sc. Medieninformatik',
      location: 'Köln',
      startDate: '2014-10',
      endDate: '2018-03',
      current: false,
      description: ''
    }
  ],
  skills: [
    { id: 'ws1', name: 'HTML5 & CSS3', level: 5 },
    { id: 'ws2', name: 'JavaScript (ES6+)', level: 4 },
    { id: 'ws3', name: 'React', level: 4 },
    { id: 'ws4', name: 'Figma', level: 3 }
  ],
  languages: [
    { id: 'wl1', name: 'Deutsch', level: 'Muttersprache' },
    { id: 'wl2', name: 'Englisch', level: 'Fließend' }
  ],
  customSections: [],
  sectionOrder: ['experience', 'education', 'skills', 'languages']
};

export const WEB_DEV_COVER: CoverLetterData = {
    id: 'web-cover',
    title: 'Anschreiben Web Dev',
    lastModified: Date.now() - 10000,
    recipientName: 'Frau Schmidt',
    recipientCompany: 'Digital Agentur XY',
    recipientAddress: 'Medienhafen 1\n40211 Düsseldorf',
    subject: 'Bewerbung als Frontend Developer',
    senderInfo: WEB_DEV_RESUME.personalInfo,
    content: `Sehr geehrte Frau Schmidt,

Webentwicklung ist für mich nicht nur Code, sondern die Schnittstelle zwischen Design und Nutzererfahrung. Mit Begeisterung habe ich Ihre Projekte im Bereich E-Commerce verfolgt und bewerbe mich hiermit als Frontend Developer.

In den letzten drei Jahren habe ich bei der Creative Web Agency komplexe Single-Page-Applications mit React realisiert. Dabei lege ich besonderen Wert auf sauberen Code, Performance und Barrierefreiheit.

Ich freue mich auf ein Kennenlernen.

Mit freundlichen Grüßen,

Tim Tester`
};

// Initial state will basically be the Data Scientist one as default
export const INITIAL_RESUME = DATA_SCIENTIST_RESUME;
export const INITIAL_COVER_LETTER = DATA_SCIENTIST_COVER;
