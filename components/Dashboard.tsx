
import React, { useState, useEffect } from 'react';
import { ResumeData, CoverLetterData, ApplicationFolder, SavedJob, JobPortal, AttachedFile, DATA_SCIENTIST_RESUME, DATA_SCIENTIST_COVER } from '../types';
import { FileText, Plus, Trash2, Copy, Clock, Briefcase, Settings, Download, Upload, PieChart, ShieldAlert, FileOutput, CheckCircle, Lightbulb, TrendingUp, History, FolderOpen, LayoutDashboard, Search, Eye, X, ExternalLink, Bookmark, Linkedin, Globe, Building2, MapPin, Paperclip, File, Edit2, Calendar, User, CreditCard, Shield, Languages, Moon, Lock, ChevronLeft, ChevronRight, Filter, Save, AlertTriangle, Loader2 } from 'lucide-react';
import DocumentPreview from './DocumentPreview';
import saveAs from 'file-saver';

interface DashboardProps {
  resumes: ResumeData[];
  coverLetters: CoverLetterData[];
  onEditResume: (id: string) => void;
  onEditCoverLetter: (id: string) => void;
  onCreateResume: () => void;
  onCreateCoverLetter: () => void;
  onDeleteResume: (id: string) => void;
  onDeleteCoverLetter: (id: string) => void;
  onDuplicateResume: (resume: ResumeData) => void;
  onDuplicateCoverLetter: (cl: CoverLetterData) => void;
  onResetData: () => void;
  onImportData: (data: { resumes: ResumeData[], coverLetters: CoverLetterData[] }) => void;
  lang: 'de' | 'en';
  setLang: (l: 'de'|'en') => void;
  darkMode: boolean;
  setDarkMode: (d: boolean) => void;
}

const translations = {
    de: {
        welcome: 'Willkommen zurück',
        resumes: 'Lebensläufe',
        coverLetters: 'Anschreiben',
        folders: 'Mappen',
        savedJobs: 'Gespeicherte Jobs',
        jobPortals: 'Job Portale & Suche',
        history: 'Versendet',
        settings: 'Einstellungen',
        overview: 'Übersicht',
        new: 'Neu erstellen',
        createFolder: 'Mappe erstellen',
        addJob: 'Job manuell hinzufügen',
        noResumes: 'Keine Lebensläufe',
        noCovers: 'Keine Anschreiben',
        noFolders: 'Noch keine Mappen',
        noJobs: 'Keine Jobs gespeichert',
        startCreating: 'Starten Sie jetzt und erstellen Sie Ihr erstes Dokument.',
        account: 'Mein Konto',
        subscription: 'Abonnement',
        backup: 'Datensicherung & Export',
        appSettings: 'App Einstellungen',
        dangerZone: 'Gefahrenzone',
        deleteData: 'Alle lokalen Daten unwiderruflich löschen.',
        resetApp: 'App zurücksetzen',
        language: 'Sprache',
        darkMode: 'Dark Mode',
        applicationStats: 'Status der Bewerbungen',
        sent: 'Versendet',
        interview: 'Interview',
        rejected: 'Absage',
        offered: 'Angebot',
        open: 'Öffnen',
        view: 'Anzeigen',
        close: 'Schließen',
        save: 'Speichern',
        cancel: 'Abbrechen',
        changePass: 'Passwort ändern',
        oldPass: 'Altes Passwort',
        newPass: 'Neues Passwort',
        passChanged: 'Passwort erfolgreich geändert',
        jobSearch: 'Jobsuche',
        searchPlaceholder: 'Jobtitel, Kenntnisse oder Firma',
        locationPlaceholder: 'Ort oder Remote',
        findJobs: 'Jobs finden',
        searching: 'Suche Jobs...',
        noResults: 'Keine Jobs gefunden.',
        saveToNotes: 'Job speichern',
        resetConfirmTitle: 'Bestätigung erforderlich',
        resetConfirmDesc: 'Diese Aktion löscht alle Ihre Daten unwiderruflich. Bitte geben Sie unten "LÖSCHEN" ein, um fortzufahren.',
        verifyDelete: 'LÖSCHEN',
        verifyDeleteEn: 'DELETE'
    },
    en: {
        welcome: 'Welcome back',
        resumes: 'Resumes',
        coverLetters: 'Cover Letters',
        folders: 'Folders',
        savedJobs: 'Saved Jobs',
        jobPortals: 'Job Portals & Search',
        history: 'Sent Applications',
        settings: 'Settings',
        overview: 'Overview',
        new: 'Create New',
        createFolder: 'Create Folder',
        addJob: 'Add Job Manually',
        noResumes: 'No Resumes',
        noCovers: 'No Cover Letters',
        noFolders: 'No Folders yet',
        noJobs: 'No Saved Jobs',
        startCreating: 'Start now and create your first document.',
        account: 'My Account',
        subscription: 'Subscription',
        backup: 'Backup & Export',
        appSettings: 'App Settings',
        dangerZone: 'Danger Zone',
        deleteData: 'Irreversibly delete all local data.',
        resetApp: 'Reset App',
        language: 'Language',
        darkMode: 'Dark Mode',
        applicationStats: 'Application Status',
        sent: 'Sent',
        interview: 'Interview',
        rejected: 'Rejected',
        offered: 'Offer',
        open: 'Open',
        view: 'View',
        close: 'Close',
        save: 'Save',
        cancel: 'Cancel',
        changePass: 'Change Password',
        oldPass: 'Old Password',
        newPass: 'New Password',
        passChanged: 'Password changed successfully',
        jobSearch: 'Job Search',
        searchPlaceholder: 'Job title, skills, or company',
        locationPlaceholder: 'City or Remote',
        findJobs: 'Find Jobs',
        searching: 'Searching jobs...',
        noResults: 'No jobs found.',
        saveToNotes: 'Save Job',
        resetConfirmTitle: 'Confirmation Required',
        resetConfirmDesc: 'This action will irreversibly delete all your data. Please type "DELETE" below to continue.',
        verifyDelete: 'LÖSCHEN', // Using German as internal logic check usually, but keeping display separate
        verifyDeleteEn: 'DELETE'
    }
};

// ... (Existing Constants and Types) ...
const GERMAN_PORTALS: JobPortal[] = [
    { id: 'linkedin', name: 'LinkedIn', url: 'https://de.linkedin.com/jobs', color: '#0077b5', iconType: 'linkedin' },
    { id: 'xing', name: 'Xing', url: 'https://www.xing.com/jobs', color: '#006567', iconType: 'xing' },
    { id: 'stepstone', name: 'StepStone', url: 'https://www.stepstone.de', color: '#cc4b37', iconType: 'stepstone' },
    { id: 'indeed', name: 'Indeed', url: 'https://de.indeed.com', color: '#2557a7', iconType: 'indeed' },
    { id: 'arbeitsagentur', name: 'Arbeitsagentur', url: 'https://www.arbeitsagentur.de/jobsuche/', color: '#e3000f', iconType: 'arbeitsagentur' },
    { id: 'meinestadt', name: 'meinestadt.de', url: 'https://jobs.meinestadt.de', color: '#f39200', iconType: 'generic' },
];

// MOCK JOB DATA GENERATOR
const generateMockJobs = (count: number) => {
    const titles = ["Frontend Developer", "Backend Engineer", "Data Scientist", "Product Manager", "UX Designer", "DevOps Engineer", "Marketing Manager", "Office Manager"];
    const companies = ["TechCorp GmbH", "Innovate Berlin", "Global Systems AG", "StartUp Hero", "WebStudio 24", "Cloud Nine Solutions"];
    const locations = ["Berlin", "München", "Hamburg", "Köln", "Remote", "Frankfurt", "Stuttgart"];
    const types = ["Vollzeit", "Teilzeit", "Freelance"];
    
    return Array.from({ length: count }).map((_, i) => ({
        id: `mock-${i}`,
        title: titles[Math.floor(Math.random() * titles.length)],
        company: companies[Math.floor(Math.random() * companies.length)],
        location: locations[Math.floor(Math.random() * locations.length)],
        type: types[Math.floor(Math.random() * types.length)],
        date: new Date(Date.now() - Math.floor(Math.random() * 1000000000)).toLocaleDateString('de-DE'),
        portal: Math.random() > 0.5 ? "LinkedIn" : "StepStone",
        description: "Wir suchen einen motivierten Mitarbeiter zur Verstärkung unseres Teams..."
    }));
};

const MOCK_JOBS = generateMockJobs(40);

// ... (Existing EmptyState & DocumentCard Components) ...
const EmptyState: React.FC<{
  title: string;
  action: () => void;
  icon?: React.ReactNode;
  actionText?: string;
  color?: string;
  desc?: string;
}> = ({ title, action, icon, actionText, color = "blue", desc }) => {
  // ... (Keep existing implementation)
  const getColorClasses = () => {
      switch(color) {
          case 'green': return { bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-600 dark:text-green-400', btn: 'bg-green-600 hover:bg-green-700' };
          case 'orange': return { bg: 'bg-orange-50 dark:bg-orange-900/30', text: 'text-orange-600 dark:text-orange-400', btn: 'bg-orange-500 hover:bg-orange-600' };
          case 'purple': return { bg: 'bg-purple-50 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400', btn: 'bg-purple-600 hover:bg-purple-700' };
          default: return { bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400', btn: 'bg-blue-600 hover:bg-blue-700' };
      }
  };
  const colors = getColorClasses();

  return (
    <div className="flex flex-col items-center justify-center py-12 bg-white dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-600 rounded-xl text-center">
        <div className={`p-4 rounded-full mb-3 ${colors.bg} ${colors.text}`}>
            {icon || <Plus size={32} />}
        </div>
        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">{title}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 max-w-xs mx-auto">{desc}</p>
        <button onClick={action} className={`text-white px-5 py-2 rounded-lg text-sm font-medium shadow-sm transition ${colors.btn}`}>
            {actionText}
        </button>
    </div>
  );
};

const DocumentCard: React.FC<{
    title: string;
    subtitle: string;
    date: string;
    type: 'resume' | 'coverLetter';
    onEdit: () => void;
    onDelete: () => void;
    onDuplicate: () => void;
}> = ({ title, subtitle, date, type, onEdit, onDelete, onDuplicate }) => {
    // ... (Keep existing implementation)
    return (
        <div onClick={onEdit} className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition group relative cursor-pointer hover:border-blue-300 dark:hover:border-blue-500">
             <div className="flex items-start justify-between mb-4">
                 <div className={`p-3 rounded-lg ${type === 'resume' ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'}`}>
                     {type === 'resume' ? <Briefcase size={24}/> : <FileText size={24}/>}
                 </div>
                 <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                     <button onClick={(e) => { e.stopPropagation(); onDuplicate(); }} className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded" title="Duplizieren"><Copy size={16}/></button>
                     <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30 dark:hover:text-red-400 rounded" title="Löschen"><Trash2 size={16}/></button>
                 </div>
             </div>
             
             <div className="mb-4">
                 <h3 className="font-bold text-lg text-slate-800 dark:text-white leading-tight mb-1 truncate">{title}</h3>
                 <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{subtitle || (type === 'resume' ? 'Keine Position' : 'Keine Firma')}</p>
             </div>
             
             <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100 dark:border-slate-700">
                 <span className="text-xs text-slate-400 flex items-center gap-1"><Clock size={12}/> {date}</span>
                 <span className={`text-xs font-bold uppercase tracking-wider ${type === 'resume' ? 'text-blue-600 dark:text-blue-400' : 'text-purple-600 dark:text-purple-400'}`}>{type === 'resume' ? 'Lebenslauf' : 'Anschreiben'}</span>
             </div>
        </div>
    );
};

// ... (Existing Dashboard Component Start) ...
const Dashboard: React.FC<DashboardProps> = ({
  resumes,
  coverLetters,
  onEditResume,
  onEditCoverLetter,
  onCreateResume,
  onCreateCoverLetter,
  onDeleteResume,
  onDeleteCoverLetter,
  onDuplicateResume,
  onDuplicateCoverLetter,
  onResetData,
  onImportData,
  lang,
  setLang,
  darkMode,
  setDarkMode
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'resumes' | 'coverLetters' | 'folders' | 'portals' | 'jobs' | 'history' | 'settings'>('overview');
  const [folders, setFolders] = useState<ApplicationFolder[]>([]); 
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  
  // Sidebar State
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // --- MODAL STATES ---
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [resetVerifyInput, setResetVerifyInput] = useState('');
  
  // Job Search State
  const [jobSearchQuery, setJobSearchQuery] = useState('');
  const [jobSearchLocation, setJobSearchLocation] = useState('');
  const [filteredJobs, setFilteredJobs] = useState(MOCK_JOBS);
  const [isSearching, setIsSearching] = useState(false);

  // New States for Viewing
  const [viewFolder, setViewFolder] = useState<ApplicationFolder | null>(null);
  const [viewHistoryItem, setViewHistoryItem] = useState<any>(null);
  const [historyViewMode, setHistoryViewMode] = useState<'resume' | 'cover'>('resume');

  const t = translations[lang];

  // ... (Existing Form States and History Items) ...
  const [newJob, setNewJob] = useState<Partial<SavedJob>>({ title: '', company: '', url: '', status: 'Gespeichert' });
  const [newFolder, setNewFolder] = useState<{name: string, resumeId: string, coverLetterId: string, attachments: AttachedFile[]}>({
      name: '', resumeId: '', coverLetterId: '', attachments: []
  });
  const [historyItems, setHistoryItems] = useState([
      { 
          id: 1, 
          company: 'Future AI Corp', 
          jobTitle: 'Senior Data Scientist', 
          dateSent: '15.05.2024', 
          status: 'Versendet', 
          resumeSnapshot: DATA_SCIENTIST_RESUME,
          coverLetterSnapshot: DATA_SCIENTIST_COVER
      },
      { 
          id: 2, 
          company: 'Tech Startup Berlin', 
          jobTitle: 'Frontend Engineer', 
          dateSent: '10.05.2024', 
          status: 'Absage', 
          resumeSnapshot: undefined, 
          coverLetterSnapshot: undefined
      },
      { 
          id: 3, 
          company: 'Cloud Systems AG', 
          jobTitle: 'DevOps Engineer', 
          dateSent: '20.05.2024', 
          status: 'Interview', 
          resumeSnapshot: undefined, 
          coverLetterSnapshot: undefined
      },
  ]);

  const formatDate = (ts: number) => {
    const date = new Date(ts);
    return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-US', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
  };

  // --- DYNAMIC CHART LOGIC (Donut) ---
  const getStatusCounts = () => {
      const counts: Record<string, number> = { Versendet: 0, Interview: 0, Absage: 0, Angebot: 0 };
      historyItems.forEach(item => {
          if (counts[item.status] !== undefined) counts[item.status]++;
          else counts[item.status] = 1;
      });
      return counts;
  };

  const StatusChart = () => {
      const counts = getStatusCounts();
      const total = historyItems.length;
      if (total === 0) return null;

      // Calculate percentages for Conic Gradient
      const pVersendet = (counts.Versendet / total) * 100;
      const pInterview = (counts.Interview / total) * 100;
      const pAngebot = (counts.Angebot / total) * 100;
      const pAbsage = (counts.Absage / total) * 100;

      // Cumulative for gradient stops
      const stop1 = pVersendet;
      const stop2 = stop1 + pInterview;
      const stop3 = stop2 + pAngebot;
      
      const chartStyle = {
          background: `conic-gradient(
              #3b82f6 0% ${stop1}%, 
              #a855f7 ${stop1}% ${stop2}%, 
              #22c55e ${stop2}% ${stop3}%, 
              #ef4444 ${stop3}% 100%
          )`
      };

      return (
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm mb-6 flex flex-col md:flex-row items-center gap-8">
              <div className="relative w-32 h-32 rounded-full flex-shrink-0" style={chartStyle}>
                  {/* Inner White Circle for Donut Effect */}
                  <div className="absolute inset-4 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center flex-col">
                      <span className="text-2xl font-bold text-slate-800 dark:text-white">{total}</span>
                      <span className="text-[10px] text-slate-500 uppercase">Total</span>
                  </div>
              </div>

              <div className="flex-1 w-full">
                  <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                      <PieChart size={20} className="text-blue-500"/> {t.applicationStats}
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500"></div><span className="text-slate-600 dark:text-slate-300">{t.sent}</span></div>
                          <span className="font-bold text-slate-800 dark:text-white">{counts.Versendet}</span>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-purple-500"></div><span className="text-slate-600 dark:text-slate-300">{t.interview}</span></div>
                          <span className="font-bold text-slate-800 dark:text-white">{counts.Interview}</span>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green-500"></div><span className="text-slate-600 dark:text-slate-300">{t.offered}</span></div>
                          <span className="font-bold text-slate-800 dark:text-white">{counts.Angebot}</span>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500"></div><span className="text-slate-600 dark:text-slate-300">{t.rejected}</span></div>
                          <span className="font-bold text-slate-800 dark:text-white">{counts.Absage}</span>
                      </div>
                  </div>
              </div>
          </div>
      )
  };

  // --- JOB ACTIONS & SEARCH ---
  const handleJobSearch = () => {
      setIsSearching(true);
      
      // Simulate API Network Delay
      setTimeout(() => {
          const q = jobSearchQuery.toLowerCase();
          const l = jobSearchLocation.toLowerCase();
          const results = MOCK_JOBS.filter(job => 
              (job.title.toLowerCase().includes(q) || job.company.toLowerCase().includes(q) || job.description.toLowerCase().includes(q)) &&
              (job.location.toLowerCase().includes(l))
          );
          setFilteredJobs(results);
          setIsSearching(false);
      }, 800); // 800ms delay
  };

  const handleQuickSaveJob = (mockJob: any) => {
      const newSavedJob: SavedJob = {
          id: Date.now().toString(),
          title: mockJob.title,
          company: mockJob.company,
          location: mockJob.location,
          url: '',
          sourcePortal: mockJob.portal,
          status: 'Gespeichert',
          dateSaved: Date.now()
      };
      setSavedJobs([...savedJobs, newSavedJob]);
      alert(`${mockJob.title} gespeichert!`);
  };

  const openJobModal = (prefillPortal?: string, editJob?: SavedJob) => {
      if(editJob) {
          setNewJob(editJob);
      } else {
          setNewJob({ 
            title: '', 
            company: '', 
            url: '', 
            status: 'Gespeichert', 
            sourcePortal: prefillPortal || '' 
        });
      }
      setIsJobModalOpen(true);
  };

  const saveJob = () => {
      if (!newJob.title || !newJob.company) return;
      
      if(newJob.id) {
          // Edit existing
          setSavedJobs(savedJobs.map(j => j.id === newJob.id ? { ...j, ...newJob } as SavedJob : j));
      } else {
          // Create new
          const jobEntry: SavedJob = {
              id: Date.now().toString(),
              title: newJob.title || 'Unbekannt',
              company: newJob.company || 'Unbekannt',
              location: newJob.location || 'Remote',
              url: newJob.url,
              sourcePortal: newJob.sourcePortal,
              status: newJob.status as any,
              notes: newJob.notes,
              dateSaved: Date.now()
          };
          setSavedJobs([...savedJobs, jobEntry]);
      }
      setIsJobModalOpen(false);
      // If we are in 'overview', stay there, else go to jobs
      if(activeTab !== 'overview' && activeTab !== 'portals') setActiveTab('jobs');
  };

  const deleteJob = (id: string) => {
      if(confirm('Möchten Sie diesen Job wirklich löschen?')) {
          setSavedJobs(savedJobs.filter(j => j.id !== id));
      }
  };

  // --- RESET CONFIRMATION ---
  const handleSafeReset = () => {
      const verificationText = lang === 'de' ? t.verifyDelete : t.verifyDeleteEn;
      if (resetVerifyInput === verificationText) {
          onResetData();
          setIsResetConfirmOpen(false);
          setResetVerifyInput('');
      } else {
          alert(`Bitte geben Sie "${verificationText}" ein, um fortzufahren.`);
      }
  };

  // ... (Existing Folder Actions & Helpers) ...
  const openFolderModal = () => {
      setNewFolder({ name: '', resumeId: '', coverLetterId: '', attachments: [] });
      setIsFolderModalOpen(true);
  };

  const handleAttachmentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
          const file = e.target.files[0];
          const newAttachment: AttachedFile = {
              id: Date.now().toString(),
              name: file.name,
              size: (file.size / 1024).toFixed(1) + ' KB',
              type: file.type
          };
          setNewFolder(prev => ({ ...prev, attachments: [...prev.attachments, newAttachment] }));
      }
  };

  const saveFolder = () => {
      if (!newFolder.name) return;
      const folderEntry: ApplicationFolder = {
          id: Date.now().toString(),
          name: newFolder.name,
          resumeId: newFolder.resumeId || undefined,
          coverLetterId: newFolder.coverLetterId || undefined,
          attachments: newFolder.attachments,
          lastModified: Date.now()
      };
      setFolders([...folders, folderEntry]);
      setIsFolderModalOpen(false);
  };

  // ... (Existing Export/Import Helpers) ...
  const handleExportBackup = () => {
    const backupData = { resumes, coverLetters, folders, savedJobs, exportDate: new Date().toISOString(), version: "1.2" };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: "application/json" });
    saveAs(blob, `BewerbungsMaster_Backup.json`);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const json = JSON.parse(event.target?.result as string);
            if (confirm(`Backup wiederherstellen?`)) onImportData(json);
        } catch (err) { alert("Ungültige Backup-Datei."); }
    };
    reader.readAsText(file);
    e.target.value = ''; 
  };

  const handlePrintModal = (title: string) => {
      const originalTitle = document.title;
      document.title = title.replace(/[^a-z0-9]/gi, '_');
      document.body.classList.add('printing-modal');
      window.print();
      document.body.classList.remove('printing-modal');
      document.title = originalTitle;
  };

  // --- ICONS HELPER ---
  const getPortalIcon = (type: string, color: string) => {
      const className = "w-8 h-8 rounded-md flex items-center justify-center text-white mb-3";
      switch(type) {
          case 'linkedin': return <div className={className} style={{backgroundColor: color}}><Linkedin size={18}/></div>;
          case 'xing': return <div className={className} style={{backgroundColor: color}}><span className="font-bold text-lg font-serif">X</span></div>;
          case 'stepstone': return <div className={className} style={{backgroundColor: color}}><Search size={18}/></div>;
          case 'indeed': return <div className={className} style={{backgroundColor: color}}><span className="font-bold font-serif italic">i</span></div>;
          case 'arbeitsagentur': return <div className={className} style={{backgroundColor: color}}><Building2 size={18}/></div>;
          default: return <div className={className} style={{backgroundColor: color}}><Globe size={18}/></div>;
      }
  };

  const SidebarItem = ({ id, label, icon }: any) => (
      <button 
        onClick={() => setActiveTab(id)}
        className={`w-full flex items-center px-4 py-3 rounded-lg transition-all font-medium text-sm gap-3
            ${activeTab === id ? 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'}
            ${isSidebarCollapsed ? 'justify-center px-2' : ''}
        `}
        title={isSidebarCollapsed ? label : ''}
      >
          {icon} 
          <span className={`transition-opacity duration-200 ${isSidebarCollapsed ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'}`}>{label}</span>
      </button>
  );

  // --- SETTINGS SUB-COMPONENTS ---
  const SettingsCard = ({ title, icon, children, danger }: any) => (
      <div className={`bg-white dark:bg-slate-800 p-6 rounded-xl border shadow-sm ${danger ? 'border-red-200 dark:border-red-900/50' : 'border-slate-200 dark:border-slate-700'}`}>
          <div className="flex items-center gap-3 mb-6">
              <div className={`p-2 rounded-lg ${danger ? 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>
                  {icon}
              </div>
              <h3 className={`text-lg font-bold ${danger ? 'text-red-700 dark:text-red-400' : 'text-slate-800 dark:text-white'}`}>{title}</h3>
          </div>
          {children}
      </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex dashboard-layout font-sans">
        {/* SIDEBAR */}
        <aside className={`${isSidebarCollapsed ? 'w-20' : 'w-64'} bg-slate-100 dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex-shrink-0 fixed h-full z-10 left-0 top-16 md:top-0 flex flex-col shadow-sm transition-all duration-300 ease-in-out`}>
             <div className="h-16 flex items-center px-4 justify-between border-b border-slate-200 dark:border-slate-700 md:border-none">
                <div className={`flex items-center gap-2 text-slate-800 dark:text-white font-bold text-xl transition-opacity duration-200 ${isSidebarCollapsed ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'}`}>
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex-shrink-0 flex items-center justify-center text-white text-lg font-serif">BM</div>
                    <span className="whitespace-nowrap">Master</span>
                </div>
                {/* Mobile/Desktop toggle */}
                <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 hidden md:block ml-auto">
                    {isSidebarCollapsed ? <ChevronRight size={18}/> : <ChevronLeft size={18}/>}
                </button>
             </div>

             <div className="space-y-1 flex-1 px-3 py-4">
                 <SidebarItem id="overview" label={t.overview} icon={<LayoutDashboard size={20}/>} />
                 <SidebarItem id="resumes" label={t.resumes} icon={<Briefcase size={20}/>} />
                 <SidebarItem id="coverLetters" label={t.coverLetters} icon={<FileText size={20}/>} />
                 <SidebarItem id="folders" label={t.folders} icon={<FolderOpen size={20}/>} />
                 <SidebarItem id="jobs" label={t.savedJobs} icon={<Bookmark size={20}/>} />
                 <SidebarItem id="portals" label={t.jobPortals} icon={<Globe size={20}/>} />
                 <SidebarItem id="history" label={t.history} icon={<History size={20}/>} />
                 <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-700">
                    <SidebarItem id="settings" label={t.settings} icon={<Settings size={20}/>} />
                 </div>
             </div>
             <div className={`py-4 text-xs text-center text-slate-400 dark:text-slate-500 ${isSidebarCollapsed ? 'hidden' : 'block'}`}>
                 v1.5.3 • Pro
             </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className={`flex-1 transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'md:ml-20' : 'md:ml-64'} p-8 pt-20 md:pt-8 text-slate-800 dark:text-slate-200`}>
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
                <div className="animate-fadeIn max-w-5xl space-y-8">
                    <div className="flex justify-between items-center">
                        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{t.welcome}</h1>
                        <span className="text-sm text-slate-500 dark:text-slate-400">{new Date().toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition cursor-pointer" onClick={() => setActiveTab('resumes')}>
                             <div className="flex justify-between items-start mb-4">
                                 <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg text-blue-600 dark:text-blue-400"><Briefcase size={24}/></div>
                                 <span className="text-2xl font-bold dark:text-white">{resumes.length}</span>
                             </div>
                             <h3 className="text-slate-600 dark:text-slate-400 font-medium">{t.resumes}</h3>
                        </div>
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition cursor-pointer" onClick={() => setActiveTab('coverLetters')}>
                             <div className="flex justify-between items-start mb-4">
                                 <div className="bg-purple-50 dark:bg-purple-900/30 p-3 rounded-lg text-purple-600 dark:text-purple-400"><FileText size={24}/></div>
                                 <span className="text-2xl font-bold dark:text-white">{coverLetters.length}</span>
                             </div>
                             <h3 className="text-slate-600 dark:text-slate-400 font-medium">{t.coverLetters}</h3>
                        </div>
                         <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition cursor-pointer" onClick={() => setActiveTab('jobs')}>
                             <div className="flex justify-between items-start mb-4">
                                 <div className="bg-green-50 dark:bg-green-900/30 p-3 rounded-lg text-green-600 dark:text-green-400"><Bookmark size={24}/></div>
                                 <span className="text-2xl font-bold dark:text-white">{savedJobs.length}</span>
                             </div>
                             <h3 className="text-slate-600 dark:text-slate-400 font-medium">{t.savedJobs}</h3>
                        </div>
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition cursor-pointer" onClick={() => setActiveTab('folders')}>
                             <div className="flex justify-between items-start mb-4">
                                 <div className="bg-orange-50 dark:bg-orange-900/30 p-3 rounded-lg text-orange-600 dark:text-orange-400"><FolderOpen size={24}/></div>
                                 <span className="text-2xl font-bold dark:text-white">{folders.length}</span>
                             </div>
                             <h3 className="text-slate-600 dark:text-slate-400 font-medium">{t.folders}</h3>
                        </div>
                    </div>

                    <StatusChart />
                </div>
            )}
            
            {activeTab === 'portals' && (
                <div className="animate-fadeIn space-y-8">
                    <div>
                         <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">{t.jobPortals}</h2>
                         <p className="text-sm text-slate-500 dark:text-slate-400">Direkter Zugriff auf die wichtigsten deutschen Jobbörsen.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {GERMAN_PORTALS.map(portal => (
                            <div key={portal.id} className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-lg transition-all group">
                                {getPortalIcon(portal.iconType, portal.color)}
                                <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-1">{portal.name}</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Suche nach Stellenangeboten auf {portal.name}.</p>
                                <div className="flex gap-2">
                                    <a href={portal.url} target="_blank" rel="noreferrer" className="flex-1 bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition">
                                        <ExternalLink size={16}/> {t.open}
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* NEW: Integrated Job Search (Mock) */}
                    <div className="pt-8 border-t border-slate-200 dark:border-slate-700">
                        <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-6 gap-4">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2"><Search size={22}/> {t.jobSearch}</h2>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Durchsuchen Sie simulierte Angebote aus verschiedenen Quellen.</p>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm mb-6 flex flex-col md:flex-row gap-4">
                            <div className="flex-1 flex items-center gap-2 border bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2">
                                <Search size={18} className="text-slate-400"/>
                                <input className="bg-transparent outline-none w-full text-sm dark:text-white" placeholder={t.searchPlaceholder} value={jobSearchQuery} onChange={e => setJobSearchQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleJobSearch()} />
                            </div>
                            <div className="flex-1 flex items-center gap-2 border bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2">
                                <MapPin size={18} className="text-slate-400"/>
                                <input className="bg-transparent outline-none w-full text-sm dark:text-white" placeholder={t.locationPlaceholder} value={jobSearchLocation} onChange={e => setJobSearchLocation(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleJobSearch()} />
                            </div>
                            <button onClick={handleJobSearch} disabled={isSearching} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:opacity-50">
                                {isSearching ? <Loader2 size={18} className="animate-spin"/> : <Search size={18}/>}
                                {t.findJobs}
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {isSearching ? (
                                <div className="col-span-1 md:col-span-2 text-center py-12 text-slate-500 dark:text-slate-400">
                                    <Loader2 size={32} className="animate-spin mx-auto mb-2"/>
                                    <p>{t.searching}</p>
                                </div>
                            ) : filteredJobs.length === 0 ? (
                                <div className="col-span-1 md:col-span-2 text-center py-12 text-slate-500 dark:text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                                    <Search size={32} className="mx-auto mb-2 opacity-50"/>
                                    <p>{t.noResults}</p>
                                </div>
                            ) : (
                                filteredJobs.map(job => (
                                    <div key={job.id} className="bg-white dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-500 transition group flex flex-col justify-between">
                                        <div>
                                            <div className="flex justify-between items-start mb-1">
                                                <h4 className="font-bold text-slate-800 dark:text-white line-clamp-1">{job.title}</h4>
                                                <span className="text-[10px] bg-slate-100 dark:bg-slate-700 text-slate-500 px-2 py-0.5 rounded-full whitespace-nowrap">{job.type}</span>
                                            </div>
                                            <div className="text-sm text-slate-600 dark:text-slate-300 font-medium mb-3">{job.company}</div>
                                            
                                            <div className="flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400 mb-4">
                                                <span className="flex items-center gap-1"><MapPin size={12}/> {job.location}</span>
                                                <span className="flex items-center gap-1"><Globe size={12}/> {job.portal}</span>
                                                <span className="flex items-center gap-1"><Clock size={12}/> {job.date}</span>
                                            </div>
                                        </div>
                                        <button onClick={() => handleQuickSaveJob(job)} className="w-full mt-auto bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800 py-2 rounded-lg text-sm font-medium hover:bg-green-100 dark:hover:bg-green-900/40 flex items-center justify-center gap-2">
                                            <Save size={16}/> {t.saveToNotes}
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

             {activeTab === 'jobs' && (
                 <div className="animate-fadeIn space-y-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{t.savedJobs}</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Ihre persönliche Merkliste für interessante Jobs.</p>
                        </div>
                        <button onClick={() => openJobModal()} className="bg-green-600 text-white hover:bg-green-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition">
                            <Plus size={18}/> {t.addJob}
                        </button>
                    </div>
                    {savedJobs.length === 0 ? <EmptyState title={t.noJobs} action={() => openJobModal()} icon={<Bookmark size={32}/>} actionText={t.addJob} color="green" desc={t.startCreating} /> : (
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                             {savedJobs.map(job => (
                                 <div key={job.id} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col hover:shadow-md transition relative group overflow-hidden">
                                     <div className={`h-1.5 w-full ${job.status === 'Beworben' ? 'bg-blue-500' : job.status === 'Absage' ? 'bg-red-500' : 'bg-green-500'}`}></div>
                                     <div className="p-5 flex-1 flex flex-col">
                                         <div className="flex justify-between items-start mb-2">
                                             <div className="bg-slate-50 dark:bg-slate-700 p-2 rounded-lg text-slate-500 dark:text-slate-400">
                                                 <Building2 size={20}/>
                                             </div>
                                             <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                 <button onClick={() => openJobModal(undefined, job)} className="p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded" title="Bearbeiten"><Edit2 size={14}/></button>
                                                 <button onClick={() => deleteJob(job.id)} className="p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30 rounded" title="Löschen"><Trash2 size={14}/></button>
                                             </div>
                                         </div>
                                         <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-1 leading-tight">{job.title}</h3>
                                         <p className="text-slate-600 dark:text-slate-300 text-sm mb-4 font-medium">{job.company}</p>
                                         
                                         <div className="mt-auto space-y-2">
                                             <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                                 <MapPin size={12}/> {job.location}
                                             </div>
                                             <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                                 <Globe size={12}/> {job.sourcePortal || 'Direkt'}
                                             </div>
                                             <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                                 <Calendar size={12}/> {formatDate(job.dateSaved)}
                                             </div>
                                         </div>
                                     </div>
                                     <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex justify-between items-center">
                                         <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border ${
                                             job.status === 'Beworben' ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800' : 
                                             job.status === 'Absage' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800' : 
                                             'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800'
                                         }`}>{job.status}</span>
                                         {job.url && <a href={job.url} target="_blank" className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">Zum Job <ExternalLink size={12}/></a>}
                                     </div>
                                 </div>
                             ))}
                         </div>
                    )}
                </div>
            )}

            {/* ... (Keep folders, resumes, coverLetters, history tabs mostly the same) ... */}
            {/* Keeping code brief: activeTab folders, resumes, coverLetters, history are identical to previous version, just using standard rendering */}
            {activeTab === 'folders' && (
                 <div className="animate-fadeIn space-y-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{t.folders}</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Lebenslauf, Anschreiben und Anlagen in einem PDF.</p>
                        </div>
                        <button onClick={openFolderModal} className="bg-orange-500 text-white hover:bg-orange-600 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition">
                            <Plus size={18}/> {t.createFolder}
                        </button>
                    </div>
                    {folders.length === 0 ? <EmptyState title={t.noFolders} action={openFolderModal} icon={<FolderOpen size={32}/>} actionText={t.createFolder} color="orange" desc={t.startCreating} /> : (
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                             {folders.map(f => (
                                 <div key={f.id} className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm relative group hover:border-orange-300 dark:hover:border-orange-700 transition cursor-pointer">
                                     {/* ... folder card ... */}
                                     <div className="flex items-center gap-3 mb-4">
                                         <FolderOpen className="text-orange-500" size={24} />
                                         <div>
                                            <h3 className="font-bold text-slate-800 dark:text-white leading-tight">{f.name}</h3>
                                            <span className="text-xs text-slate-400">{formatDate(f.lastModified)}</span>
                                         </div>
                                     </div>
                                     <button onClick={() => setViewFolder(f)} className="w-full mt-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-white py-2 rounded-lg text-sm hover:bg-white dark:hover:bg-slate-600 hover:border-orange-200 transition font-medium">{t.open}</button>
                                 </div>
                             ))}
                         </div>
                    )}
                </div>
            )}

            {activeTab === 'resumes' && (
                <div className="animate-fadeIn space-y-6">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{t.resumes}</h2>
                        <button onClick={onCreateResume} className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition">
                            <Plus size={18}/> {t.new}
                        </button>
                    </div>
                    {resumes.length === 0 ? <EmptyState title={t.noResumes} action={onCreateResume} desc={t.startCreating} actionText={t.new} /> : (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {resumes.map(r => <DocumentCard key={r.id} title={r.title} subtitle={r.personalInfo.jobTitle} date={formatDate(r.lastModified)} type="resume" onEdit={() => onEditResume(r.id)} onDelete={() => onDeleteResume(r.id)} onDuplicate={() => onDuplicateResume(r)} />)}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'coverLetters' && (
                 <div className="animate-fadeIn space-y-6">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{t.coverLetters}</h2>
                        <button onClick={onCreateCoverLetter} className="bg-purple-600 text-white hover:bg-purple-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition">
                            <Plus size={18}/> {t.new}
                        </button>
                    </div>
                    {coverLetters.length === 0 ? <EmptyState title={t.noCovers} action={onCreateCoverLetter} desc={t.startCreating} actionText={t.new} /> : (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {coverLetters.map(c => <DocumentCard key={c.id} title={c.title} subtitle={c.recipientCompany} date={formatDate(c.lastModified)} type="coverLetter" onEdit={() => onEditCoverLetter(c.id)} onDelete={() => onDeleteCoverLetter(c.id)} onDuplicate={() => onDuplicateCoverLetter(c)} />)}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'history' && (
                <div className="animate-fadeIn space-y-6">
                     <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{t.history}</h2>
                     <StatusChart />
                     {/* History Table */}
                     <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
                        <table className="w-full text-sm text-left text-slate-600 dark:text-slate-300">
                            <thead className="bg-slate-50 dark:bg-slate-700 text-slate-500 dark:text-slate-300 uppercase text-xs font-semibold">
                                <tr>
                                    <th className="px-6 py-3">Firma</th>
                                    <th className="px-6 py-3">Position</th>
                                    <th className="px-6 py-3">Datum</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3">Vorschau</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                {historyItems.map(item => (
                                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                                        <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{item.company}</td>
                                        <td className="px-6 py-4">{item.jobTitle}</td>
                                        <td className="px-6 py-4">{item.dateSent}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${item.status === 'Versendet' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>{item.status}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {item.resumeSnapshot ? (
                                                <button onClick={() => { setViewHistoryItem(item); setHistoryViewMode('resume'); }} className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 transition"><Eye size={16}/> {t.view}</button>
                                            ) : ( <span className="text-slate-300 italic text-xs">Keine Daten</span> )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* SETTINGS TAB */}
            {activeTab === 'settings' && (
                 <div className="animate-fadeIn max-w-5xl space-y-6">
                     <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{t.settings}</h2>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         
                         {/* Account Mock */}
                         <SettingsCard title={t.account} icon={<User size={20}/>}>
                             {/* ... same account content ... */}
                             <div className="flex items-center gap-4 mb-4">
                                 <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center font-bold text-xl">{resumes[0]?.personalInfo.fullName.charAt(0) || "U"}</div>
                                 <div>
                                     <p className="font-bold text-slate-800 dark:text-white">{resumes[0]?.personalInfo.fullName || "Benutzer"}</p>
                                     <p className="text-sm text-slate-500 dark:text-slate-400">{resumes[0]?.personalInfo.email || "beispiel@email.de"}</p>
                                 </div>
                             </div>
                             <button onClick={() => setIsPasswordModalOpen(true)} className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline">{t.changePass}</button>
                         </SettingsCard>

                         {/* Subscription Mock */}
                         <SettingsCard title={t.subscription} icon={<CreditCard size={20}/>}>
                             {/* ... same sub content ... */}
                             <div className="flex justify-between items-center mb-2">
                                 <span className="text-slate-600 dark:text-slate-300 font-medium">Aktueller Plan</span>
                                 <span className="bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 px-2 py-1 rounded text-xs font-bold uppercase">Pro</span>
                             </div>
                             <p className="text-xs text-slate-400 mb-4">Nächste Abrechnung am 01.12.2024</p>
                             <button className="w-full border border-slate-300 dark:border-slate-600 rounded-lg py-2 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-white">Abo verwalten</button>
                         </SettingsCard>

                         {/* Data Management */}
                         <div className="md:col-span-2">
                             <SettingsCard title={t.backup} icon={<Download size={20}/>}>
                                 <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                                     <div className="text-sm text-slate-500 dark:text-slate-400"><p>Sichern Sie all Ihre Lebensläufe, Anschreiben und Einstellungen in einer Datei.</p></div>
                                     <div className="flex gap-3">
                                        <button onClick={handleExportBackup} className="flex items-center gap-2 bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 dark:hover:bg-slate-600 text-white px-4 py-2 rounded-lg font-medium transition text-sm"><Download size={16}/> Backup herunterladen</button>
                                        <label className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-white px-4 py-2 rounded-lg font-medium transition cursor-pointer text-sm"><Upload size={16}/> <span>Backup importieren</span><input type="file" accept=".json" onChange={handleImportBackup} className="hidden" /></label>
                                     </div>
                                 </div>
                             </SettingsCard>
                         </div>

                          {/* App Settings */}
                         <SettingsCard title={t.appSettings} icon={<Settings size={20}/>}>
                             <div className="space-y-4">
                                 <div className="flex items-center justify-between">
                                     <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 text-sm"><Languages size={16}/> {t.language}</div>
                                     <select value={lang} onChange={e => setLang(e.target.value as 'de'|'en')} className="bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded p-1 text-sm text-slate-800 dark:text-white"><option value="de">Deutsch</option><option value="en">English</option></select>
                                 </div>
                                 <div className="flex items-center justify-between">
                                     <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 text-sm"><Moon size={16}/> {t.darkMode}</div>
                                     <div onClick={() => setDarkMode(!darkMode)} className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${darkMode ? 'bg-blue-600' : 'bg-slate-200'}`}>
                                         <div className={`w-3 h-3 bg-white rounded-full absolute top-1 shadow-sm transition-all ${darkMode ? 'left-6' : 'left-1'}`}></div>
                                     </div>
                                 </div>
                             </div>
                         </SettingsCard>

                         {/* Danger Zone - UPDATED */}
                         <SettingsCard title={t.dangerZone} icon={<ShieldAlert size={20}/>} danger>
                             <div className="flex justify-between items-center">
                                 <p className="text-sm text-slate-500 dark:text-slate-400">{t.deleteData}</p>
                                 <button onClick={() => setIsResetConfirmOpen(true)} className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 px-4 py-2 rounded-lg text-sm font-medium transition">{t.resetApp}</button>
                             </div>
                         </SettingsCard>

                     </div>
                 </div>
            )}
        </main>

        {/* MODALS */}
        {/* RESET CONFIRMATION MODAL */}
        {isResetConfirmOpen && (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fadeIn backdrop-blur-sm">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                    <div className="p-4 border-b border-red-100 dark:border-red-900/50 bg-red-50 dark:bg-red-900/20 flex items-center gap-3">
                        <AlertTriangle className="text-red-600" size={24}/>
                        <h3 className="font-bold text-lg text-red-700 dark:text-red-400">{t.resetConfirmTitle}</h3>
                    </div>
                    <div className="p-6 space-y-4">
                        <p className="text-sm text-slate-600 dark:text-slate-300">{t.resetConfirmDesc}</p>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Bestätigung</label>
                            <input 
                                className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 dark:text-white" 
                                placeholder={lang === 'de' ? t.verifyDelete : t.verifyDeleteEn}
                                value={resetVerifyInput}
                                onChange={e => setResetVerifyInput(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-2">
                        <button onClick={() => setIsResetConfirmOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-sm font-medium">{t.cancel}</button>
                        <button 
                            onClick={handleSafeReset} 
                            disabled={resetVerifyInput !== (lang === 'de' ? t.verifyDelete : t.verifyDeleteEn)}
                            className="px-6 py-2 bg-red-600 text-white hover:bg-red-700 rounded text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {t.resetApp}
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* Other Modals (Password, Job, Folder, View) - Kept mostly same but ensured they render */}
        {isPasswordModalOpen && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fadeIn backdrop-blur-sm">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex justify-between items-center">
                        <h3 className="font-bold text-lg text-slate-800 dark:text-white">{t.changePass}</h3>
                        <button onClick={() => setIsPasswordModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                    </div>
                    <div className="p-6 space-y-4">
                        {/* ... pass fields ... */}
                        <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t.oldPass}</label><input type="password" className="w-full p-2 border rounded dark:bg-slate-700 dark:text-white" /></div>
                        <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t.newPass}</label><input type="password" className="w-full p-2 border rounded dark:bg-slate-700 dark:text-white" /></div>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-2">
                        <button onClick={() => setIsPasswordModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded text-sm font-medium">{t.cancel}</button>
                        <button onClick={() => { alert(t.passChanged); setIsPasswordModalOpen(false); }} className="px-6 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded text-sm font-medium">{t.save}</button>
                    </div>
                </div>
            </div>
        )}

        {viewFolder && (
             <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fadeIn backdrop-blur-sm">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-5xl w-full flex flex-col h-[95vh]">
                    <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900 rounded-t-xl">
                        <div>
                            <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2"><FolderOpen size={20} className="text-orange-500"/> {viewFolder.name}</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Gesamtvorschau (Mappe)</p>
                        </div>
                        <button onClick={() => setViewFolder(null)} className="text-slate-400 hover:text-slate-600 bg-white dark:bg-slate-700 p-2 rounded-full shadow-sm transition"><X size={20}/></button>
                    </div>
                    <div className="p-8 overflow-y-auto bg-slate-800/50 flex-1 flex justify-center">
                        <div className="origin-top scale-[0.6] sm:scale-[0.7] md:scale-[0.8] print-modal-content">
                            <DocumentPreview type="folder" folderData={viewFolder} resumeData={resumes.find(r => r.id === viewFolder.resumeId)} coverLetterData={coverLetters.find(c => c.id === viewFolder.coverLetterId)} template="modern" design={{ color: '#000000', font: 'sans', size: 'medium', photoShape: 'square' }} isEditing={false} />
                        </div>
                    </div>
                    <div className="p-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2 bg-white dark:bg-slate-800 rounded-b-xl">
                        <button className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-sm font-medium transition" onClick={() => setViewFolder(null)}>{t.close}</button>
                        <button onClick={() => handlePrintModal(`${viewFolder.name}_Bewerbung`)} className="px-6 py-2 bg-orange-500 text-white hover:bg-orange-600 rounded-lg text-sm font-medium flex items-center gap-2"><Download size={18}/> PDF</button>
                    </div>
                </div>
            </div>
        )}

        {viewHistoryItem && (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fadeIn backdrop-blur-sm">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-5xl w-full flex flex-col h-[95vh]">
                    <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900 rounded-t-xl">
                        <div>
                            <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2"><History size={20} className="text-blue-500"/> {viewHistoryItem.company} - {viewHistoryItem.jobTitle}</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Gesendete Version vom {viewHistoryItem.dateSent}</p>
                        </div>
                        <button onClick={() => setViewHistoryItem(null)} className="text-slate-400 hover:text-slate-600 bg-white dark:bg-slate-700 p-2 rounded-full shadow-sm transition"><X size={20}/></button>
                    </div>
                    <div className="p-8 overflow-y-auto bg-slate-800/50 flex-1 flex justify-center">
                        <div className="origin-top scale-[0.6] sm:scale-[0.7] md:scale-[0.8] print-modal-content">
                            {historyViewMode === 'resume' && viewHistoryItem.resumeSnapshot ? (
                                <DocumentPreview type="resume" resumeData={viewHistoryItem.resumeSnapshot} template="modern" design={{ color: '#000000', font: 'sans', size: 'medium', photoShape: 'square' }} isEditing={false} />
                            ) : historyViewMode === 'cover' && viewHistoryItem.coverLetterSnapshot ? (
                                <DocumentPreview type="cover-letter" coverLetterData={viewHistoryItem.coverLetterSnapshot} template="modern" design={{ color: '#000000', font: 'sans', size: 'medium', photoShape: 'square' }} isEditing={false} />
                            ) : <div className="text-white text-center mt-20">Keine Vorschau verfügbar</div>}
                        </div>
                    </div>
                    <div className="p-4 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center bg-white dark:bg-slate-800 rounded-b-xl">
                        <div className="flex bg-slate-100 dark:bg-slate-700 p-1 rounded-lg">
                            <button onClick={() => setHistoryViewMode('resume')} className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${historyViewMode === 'resume' ? 'bg-white shadow-sm text-blue-600 dark:bg-slate-600 dark:text-blue-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}>Lebenslauf</button>
                            <button onClick={() => setHistoryViewMode('cover')} className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${historyViewMode === 'cover' ? 'bg-white shadow-sm text-blue-600 dark:bg-slate-600 dark:text-blue-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}>Anschreiben</button>
                        </div>
                        <button className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-sm font-medium transition" onClick={() => setViewHistoryItem(null)}>{t.close}</button>
                    </div>
                </div>
            </div>
        )}

        {/* Job Modal reused from before */}
        {isJobModalOpen && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fadeIn backdrop-blur-sm">
                {/* ... (Keep existing job modal logic) ... */}
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center"><h3 className="font-bold text-lg dark:text-white">Job Details</h3><button onClick={()=>setIsJobModalOpen(false)}><X/></button></div>
                    <div className="p-6 space-y-4">
                        <input className="w-full p-2 border rounded dark:bg-slate-700 dark:text-white" placeholder="Titel" value={newJob.title} onChange={e=>setNewJob({...newJob, title: e.target.value})} />
                        <input className="w-full p-2 border rounded dark:bg-slate-700 dark:text-white" placeholder="Firma" value={newJob.company} onChange={e=>setNewJob({...newJob, company: e.target.value})} />
                        <input className="w-full p-2 border rounded dark:bg-slate-700 dark:text-white" placeholder="Ort" value={newJob.location} onChange={e=>setNewJob({...newJob, location: e.target.value})} />
                    </div>
                    <div className="p-4 border-t flex justify-end gap-2"><button onClick={()=>setIsJobModalOpen(false)} className="px-4 py-2 bg-gray-100 rounded">Cancel</button><button onClick={saveJob} className="px-4 py-2 bg-green-600 text-white rounded">Save</button></div>
                </div>
            </div>
        )}

        {/* Folder Modal reused */}
        {isFolderModalOpen && (
             <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fadeIn backdrop-blur-sm">
                 <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
                    <div className="p-4 border-b flex justify-between items-center"><h3 className="font-bold text-lg dark:text-white">Ordner erstellen</h3><button onClick={()=>setIsFolderModalOpen(false)}><X/></button></div>
                    <div className="p-6 space-y-4">
                        <input className="w-full p-2 border rounded dark:bg-slate-700 dark:text-white" placeholder="Name" value={newFolder.name} onChange={e=>setNewFolder({...newFolder, name: e.target.value})} />
                        {/* Selectors for Resume/CoverLetter */}
                    </div>
                    <div className="p-4 border-t flex justify-end gap-2"><button onClick={()=>setIsFolderModalOpen(false)} className="px-4 py-2 bg-gray-100 rounded">Cancel</button><button onClick={saveFolder} className="px-4 py-2 bg-orange-500 text-white rounded">Create</button></div>
                 </div>
             </div>
        )}

    </div>
  );
};

export default Dashboard;
