
import React, { useState } from 'react';
import { ResumeData, CoverLetterData, ApplicationFolder, SavedJob, JobPortal, AttachedFile, DATA_SCIENTIST_RESUME, DATA_SCIENTIST_COVER } from '../types';
import { FileText, Plus, Trash2, Copy, Clock, Briefcase, Settings, Download, Upload, PieChart, ShieldAlert, FileOutput, CheckCircle, Lightbulb, TrendingUp, History, FolderOpen, LayoutDashboard, Search, Eye, X, ExternalLink, Bookmark, Linkedin, Globe, Building2, MapPin, Paperclip, File, Edit2, Calendar, User, CreditCard, Shield, Languages, Moon, Lock } from 'lucide-react';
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
        jobPortals: 'Job Portale',
        history: 'Versendet',
        settings: 'Einstellungen',
        overview: 'Übersicht',
        new: 'Neu erstellen',
        createFolder: 'Mappe erstellen',
        addJob: 'Job hinzufügen',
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
        passChanged: 'Passwort erfolgreich geändert'
    },
    en: {
        welcome: 'Welcome back',
        resumes: 'Resumes',
        coverLetters: 'Cover Letters',
        folders: 'Folders',
        savedJobs: 'Saved Jobs',
        jobPortals: 'Job Portals',
        history: 'Sent Applications',
        settings: 'Settings',
        overview: 'Overview',
        new: 'Create New',
        createFolder: 'Create Folder',
        addJob: 'Add Job',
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
        passChanged: 'Password changed successfully'
    }
};

const GERMAN_PORTALS: JobPortal[] = [
    { id: 'linkedin', name: 'LinkedIn', url: 'https://de.linkedin.com/jobs', color: '#0077b5', iconType: 'linkedin' },
    { id: 'xing', name: 'Xing', url: 'https://www.xing.com/jobs', color: '#006567', iconType: 'xing' },
    { id: 'stepstone', name: 'StepStone', url: 'https://www.stepstone.de', color: '#cc4b37', iconType: 'stepstone' },
    { id: 'indeed', name: 'Indeed', url: 'https://de.indeed.com', color: '#2557a7', iconType: 'indeed' },
    { id: 'arbeitsagentur', name: 'Arbeitsagentur', url: 'https://www.arbeitsagentur.de/jobsuche/', color: '#e3000f', iconType: 'arbeitsagentur' },
    { id: 'meinestadt', name: 'meinestadt.de', url: 'https://jobs.meinestadt.de', color: '#f39200', iconType: 'generic' },
];

const EmptyState: React.FC<{
  title: string;
  action: () => void;
  icon?: React.ReactNode;
  actionText?: string;
  color?: string;
  desc?: string;
}> = ({ title, action, icon, actionText, color = "blue", desc }) => {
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

  // --- MODAL STATES ---
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  
  // New States for Viewing
  const [viewFolder, setViewFolder] = useState<ApplicationFolder | null>(null);
  const [viewHistoryItem, setViewHistoryItem] = useState<any>(null);
  const [historyViewMode, setHistoryViewMode] = useState<'resume' | 'cover'>('resume');

  const t = translations[lang];

  // Job Form State
  const [newJob, setNewJob] = useState<Partial<SavedJob>>({ title: '', company: '', url: '', status: 'Gespeichert' });
  
  // Folder Form State
  const [newFolder, setNewFolder] = useState<{name: string, resumeId: string, coverLetterId: string, attachments: AttachedFile[]}>({
      name: '', resumeId: '', coverLetterId: '', attachments: []
  });

  // Mock History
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

  // --- JOB ACTIONS ---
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
      if(activeTab !== 'overview') setActiveTab('jobs');
  };

  const deleteJob = (id: string) => {
      if(confirm('Möchten Sie diesen Job wirklich löschen?')) {
          setSavedJobs(savedJobs.filter(j => j.id !== id));
      }
  };

  // --- FOLDER ACTIONS ---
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
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium text-sm
            ${activeTab === id ? 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'}`}
      >
          {icon} {label}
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
        <aside className="w-64 bg-slate-100 dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex-shrink-0 fixed h-full z-10 left-0 top-16 md:top-0 pt-20 md:pt-6 px-4 flex flex-col shadow-sm transition-colors">
             <div className="mb-8 px-2 hidden md:block">
                <div className="flex items-center gap-2 text-slate-800 dark:text-white font-bold text-xl">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-lg font-serif">BM</div>
                    BewerbungsMaster
                </div>
             </div>

             <div className="space-y-1 flex-1">
                 <SidebarItem id="overview" label={t.overview} icon={<LayoutDashboard size={18}/>} />
                 <SidebarItem id="resumes" label={t.resumes} icon={<Briefcase size={18}/>} />
                 <SidebarItem id="coverLetters" label={t.coverLetters} icon={<FileText size={18}/>} />
                 <SidebarItem id="folders" label={t.folders} icon={<FolderOpen size={18}/>} />
                 <SidebarItem id="jobs" label={t.savedJobs} icon={<Bookmark size={18}/>} />
                 <SidebarItem id="portals" label={t.jobPortals} icon={<Globe size={18}/>} />
                 <SidebarItem id="history" label={t.history} icon={<History size={18}/>} />
                 <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-700">
                    <SidebarItem id="settings" label={t.settings} icon={<Settings size={18}/>} />
                 </div>
             </div>
             <div className="py-4 text-xs text-center text-slate-400 dark:text-slate-500">
                 v1.5.2 • Pro
             </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 ml-0 md:ml-64 p-8 pt-20 md:pt-8 text-slate-800 dark:text-slate-200">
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
                <div className="animate-fadeIn space-y-6">
                    <div>
                         <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{t.jobPortals}</h2>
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
                                     <div className="flex items-center gap-3 mb-4">
                                         <FolderOpen className="text-orange-500" size={24} />
                                         <div>
                                            <h3 className="font-bold text-slate-800 dark:text-white leading-tight">{f.name}</h3>
                                            <span className="text-xs text-slate-400">{formatDate(f.lastModified)}</span>
                                         </div>
                                     </div>
                                     
                                     <div className="space-y-2 mb-4">
                                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                            <Briefcase size={14} className={f.resumeId ? "text-blue-500" : "text-slate-300 dark:text-slate-600"}/>
                                            <span className={f.resumeId ? "" : "text-slate-400 italic"}>{f.resumeId ? resumes.find(r=>r.id===f.resumeId)?.title : "Kein Lebenslauf"}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                            <FileText size={14} className={f.coverLetterId ? "text-purple-500" : "text-slate-300 dark:text-slate-600"}/>
                                            <span className={f.coverLetterId ? "" : "text-slate-400 italic"}>{f.coverLetterId ? coverLetters.find(c=>c.id===f.coverLetterId)?.title : "Kein Anschreiben"}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                            <Paperclip size={14} className={f.attachments.length > 0 ? "text-gray-600 dark:text-gray-400" : "text-slate-300 dark:text-slate-600"}/>
                                            <span className={f.attachments.length > 0 ? "" : "text-slate-400 italic"}>{f.attachments.length} Anlagen</span>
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
                     
                     {/* STATS CHART */}
                     <StatusChart />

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
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold 
                                                ${item.status === 'Versendet' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' : 
                                                  item.status === 'Absage' ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' : 
                                                  item.status === 'Interview' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300' :
                                                  'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'}`}>
                                                {item.status}
                                            </span>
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
                             <div className="flex items-center gap-4 mb-4">
                                 <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center font-bold text-xl">
                                     {resumes[0]?.personalInfo.fullName.charAt(0) || "U"}
                                 </div>
                                 <div>
                                     <p className="font-bold text-slate-800 dark:text-white">{resumes[0]?.personalInfo.fullName || "Benutzer"}</p>
                                     <p className="text-sm text-slate-500 dark:text-slate-400">{resumes[0]?.personalInfo.email || "beispiel@email.de"}</p>
                                 </div>
                             </div>
                             <button onClick={() => setIsPasswordModalOpen(true)} className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline">{t.changePass}</button>
                         </SettingsCard>

                         {/* Subscription Mock */}
                         <SettingsCard title={t.subscription} icon={<CreditCard size={20}/>}>
                             <div className="flex justify-between items-center mb-2">
                                 <span className="text-slate-600 dark:text-slate-300 font-medium">Aktueller Plan</span>
                                 <span className="bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 px-2 py-1 rounded text-xs font-bold uppercase">Pro</span>
                             </div>
                             <p className="text-xs text-slate-400 mb-4">Nächste Abrechnung am 01.12.2024</p>
                             <button className="w-full border border-slate-300 dark:border-slate-600 rounded-lg py-2 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-white">Abo verwalten</button>
                         </SettingsCard>

                         {/* Data Management (Functional) */}
                         <div className="md:col-span-2">
                             <SettingsCard title={t.backup} icon={<Download size={20}/>}>
                                 <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                                     <div className="text-sm text-slate-500 dark:text-slate-400">
                                         <p>Sichern Sie all Ihre Lebensläufe, Anschreiben und Einstellungen in einer Datei.</p>
                                     </div>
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

                         {/* Danger Zone */}
                         <SettingsCard title={t.dangerZone} icon={<ShieldAlert size={20}/>} danger>
                             <div className="flex justify-between items-center">
                                 <p className="text-sm text-slate-500 dark:text-slate-400">{t.deleteData}</p>
                                 <button onClick={() => { if(confirm("Alle Daten löschen?")) onResetData(); }} className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 px-4 py-2 rounded-lg text-sm font-medium transition">{t.resetApp}</button>
                             </div>
                         </SettingsCard>

                     </div>
                 </div>
            )}
        </main>

        {/* PASSWORD MODAL */}
        {isPasswordModalOpen && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fadeIn backdrop-blur-sm">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex justify-between items-center">
                        <h3 className="font-bold text-lg text-slate-800 dark:text-white">{t.changePass}</h3>
                        <button onClick={() => setIsPasswordModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                    </div>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">{t.oldPass}</label>
                            <div className="flex items-center border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 overflow-hidden">
                                <span className="pl-3 text-slate-400"><Lock size={16}/></span>
                                <input type="password" className="w-full p-2 outline-none bg-transparent dark:text-white" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">{t.newPass}</label>
                            <div className="flex items-center border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 overflow-hidden">
                                <span className="pl-3 text-slate-400"><Lock size={16}/></span>
                                <input type="password" className="w-full p-2 outline-none bg-transparent dark:text-white" />
                            </div>
                        </div>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-2">
                        <button onClick={() => setIsPasswordModalOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-sm font-medium">{t.cancel}</button>
                        <button onClick={() => { alert(t.passChanged); setIsPasswordModalOpen(false); }} className="px-6 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded text-sm font-medium">{t.save}</button>
                    </div>
                </div>
            </div>
        )}

        {/* VIEW FOLDER MODAL */}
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
                        {/* Wrapper for printing target */}
                        <div className="origin-top scale-[0.6] sm:scale-[0.7] md:scale-[0.8] print-modal-content">
                            <DocumentPreview 
                                type="folder"
                                folderData={viewFolder}
                                resumeData={resumes.find(r => r.id === viewFolder.resumeId)}
                                coverLetterData={coverLetters.find(c => c.id === viewFolder.coverLetterId)}
                                template="modern"
                                design={{ color: '#000000', font: 'sans', size: 'medium', photoShape: 'square' }}
                                isEditing={false}
                            />
                        </div>
                    </div>
                    
                    <div className="p-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2 bg-white dark:bg-slate-800 rounded-b-xl">
                        <button className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-sm font-medium transition" onClick={() => setViewFolder(null)}>{t.close}</button>
                        <button onClick={() => handlePrintModal(`${viewFolder.name}_Bewerbung`)} className="px-6 py-2 bg-orange-500 text-white hover:bg-orange-600 rounded-lg text-sm font-medium flex items-center gap-2"><Download size={18}/> PDF</button>
                    </div>
                </div>
            </div>
        )}

        {/* ADD JOB MODAL */}
        {isJobModalOpen && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fadeIn backdrop-blur-sm">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex justify-between items-center">
                        <h3 className="font-bold text-lg text-slate-800 dark:text-white">{newJob.id ? 'Job bearbeiten' : 'Stellenanzeige hinzufügen'}</h3>
                        <button onClick={() => setIsJobModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                    </div>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Job Titel *</label>
                            <input autoFocus className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none" placeholder="z.B. Frontend Developer" value={newJob.title} onChange={e => setNewJob({...newJob, title: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Firma *</label>
                            <input className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none" placeholder="z.B. Tech GmbH" value={newJob.company} onChange={e => setNewJob({...newJob, company: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Standort</label>
                            <input className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none" placeholder="z.B. Berlin / Remote" value={newJob.location} onChange={e => setNewJob({...newJob, location: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Link zur Anzeige</label>
                            <input className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none" placeholder="https://..." value={newJob.url} onChange={e => setNewJob({...newJob, url: e.target.value})} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Portal / Quelle</label>
                                <select className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded" value={newJob.sourcePortal} onChange={e => setNewJob({...newJob, sourcePortal: e.target.value})}>
                                    <option value="">Sonstige</option>
                                    {GERMAN_PORTALS.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Status</label>
                                <select className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded" value={newJob.status} onChange={e => setNewJob({...newJob, status: e.target.value as any})}>
                                    <option value="Gespeichert">Gespeichert</option>
                                    <option value="Beworben">Beworben</option>
                                    <option value="Interview">Interview</option>
                                    <option value="Absage">Absage</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-2">
                        <button onClick={() => setIsJobModalOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-sm font-medium">{t.cancel}</button>
                        <button onClick={saveJob} className="px-6 py-2 bg-green-600 text-white hover:bg-green-700 rounded text-sm font-medium">{t.save}</button>
                    </div>
                </div>
            </div>
        )}

        {/* CREATE FOLDER MODAL */}
        {isFolderModalOpen && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fadeIn backdrop-blur-sm">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex justify-between items-center">
                        <h3 className="font-bold text-lg text-slate-800 dark:text-white">Neue Mappe erstellen</h3>
                        <button onClick={() => setIsFolderModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                    </div>
                    <div className="p-6 space-y-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Name der Mappe *</label>
                            <input autoFocus className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none" placeholder="z.B. Bewerbung SAP 2024" value={newFolder.name} onChange={e => setNewFolder({...newFolder, name: e.target.value})} />
                        </div>
                        
                        <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-lg space-y-4 border border-slate-200 dark:border-slate-700">
                             <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Lebenslauf auswählen</label>
                                <select className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white rounded" value={newFolder.resumeId} onChange={e => setNewFolder({...newFolder, resumeId: e.target.value})}>
                                    <option value="">-- Kein Lebenslauf --</option>
                                    {resumes.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}
                                </select>
                            </div>
                             <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Anschreiben auswählen</label>
                                <select className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white rounded" value={newFolder.coverLetterId} onChange={e => setNewFolder({...newFolder, coverLetterId: e.target.value})}>
                                    <option value="">-- Kein Anschreiben --</option>
                                    {coverLetters.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2 flex justify-between">
                                <span>Anlagen / Dateien</span>
                                <span className="text-slate-400 font-normal normal-case">(Zeugnisse, Zertifikate...)</span>
                            </label>
                            
                            {newFolder.attachments.length > 0 && (
                                <div className="space-y-2 mb-3">
                                    {newFolder.attachments.map((file, idx) => (
                                        <div key={idx} className="flex items-center justify-between bg-slate-50 dark:bg-slate-700 p-2 rounded border border-slate-200 dark:border-slate-600 text-sm">
                                            <div className="flex items-center gap-2 truncate">
                                                <File size={14} className="text-slate-400"/>
                                                <span className="truncate max-w-[200px] text-slate-700 dark:text-slate-200 font-medium">{file.name}</span>
                                                <span className="text-xs text-slate-400">({file.size})</span>
                                            </div>
                                            <button onClick={() => setNewFolder({...newFolder, attachments: newFolder.attachments.filter((_, i) => i !== idx)})} className="text-red-400 hover:text-red-600"><X size={14}/></button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <label className="flex items-center justify-center gap-2 w-full p-3 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white hover:border-slate-400 cursor-pointer transition">
                                <Upload size={16}/>
                                <span className="text-sm font-medium">Datei vom Computer hochladen</span>
                                <input type="file" className="hidden" onChange={handleAttachmentUpload} />
                            </label>
                        </div>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-2">
                        <button onClick={() => setIsFolderModalOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-sm font-medium">{t.cancel}</button>
                        <button onClick={saveFolder} className="px-6 py-2 bg-orange-500 text-white hover:bg-orange-600 rounded text-sm font-medium">Mappe erstellen</button>
                    </div>
                </div>
            </div>
        )}

    </div>
  );
};

export default Dashboard;
