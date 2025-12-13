
import React, { useState } from 'react';
import { ResumeData, CoverLetterData, ApplicationFolder, SavedJob, JobPortal, AttachedFile, DATA_SCIENTIST_RESUME, DATA_SCIENTIST_COVER } from '../types';
import { FileText, Plus, Trash2, Copy, Clock, Briefcase, Settings, Download, Upload, PieChart, ShieldAlert, FileOutput, CheckCircle, Lightbulb, TrendingUp, History, FolderOpen, LayoutDashboard, Search, Eye, X, ExternalLink, Bookmark, Linkedin, Globe, Building2, MapPin, Paperclip, File, Edit2, Calendar } from 'lucide-react';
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
}

const GERMAN_PORTALS: JobPortal[] = [
    { id: 'linkedin', name: 'LinkedIn', url: 'https://de.linkedin.com/jobs', color: '#0077b5', iconType: 'linkedin' },
    { id: 'xing', name: 'Xing', url: 'https://www.xing.com/jobs', color: '#006567', iconType: 'xing' },
    { id: 'stepstone', name: 'StepStone', url: 'https://www.stepstone.de', color: '#cc4b37', iconType: 'stepstone' },
    { id: 'indeed', name: 'Indeed', url: 'https://de.indeed.com', color: '#2557a7', iconType: 'indeed' },
    { id: 'arbeitsagentur', name: 'Arbeitsagentur', url: 'https://www.arbeitsagentur.de/jobsuche/', color: '#e3000f', iconType: 'arbeitsagentur' },
    { id: 'meinestadt', name: 'meinestadt.de', url: 'https://jobs.meinestadt.de', color: '#f39200', iconType: 'generic' },
];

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
  onImportData
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'resumes' | 'coverLetters' | 'folders' | 'portals' | 'jobs' | 'history' | 'settings'>('overview');
  const [folders, setFolders] = useState<ApplicationFolder[]>([]); 
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);

  // --- MODAL STATES ---
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  
  // New States for Viewing
  const [viewFolder, setViewFolder] = useState<ApplicationFolder | null>(null);
  const [viewHistoryItem, setViewHistoryItem] = useState<any>(null);
  const [historyViewMode, setHistoryViewMode] = useState<'resume' | 'cover'>('resume');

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
  ]);

  const formatDate = (ts: number) => {
    const date = new Date(ts);
    return new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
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
            ${activeTab === id ? 'bg-slate-200 text-slate-800' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'}`}
      >
          {icon} {label}
      </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex dashboard-layout font-sans">
        {/* SIDEBAR - Reordered as requested */}
        <aside className="w-64 bg-slate-100 border-r border-slate-200 flex-shrink-0 fixed h-full z-10 left-0 top-16 md:top-0 pt-20 md:pt-6 px-4 flex flex-col shadow-sm">
             <div className="mb-8 px-2 hidden md:block">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-xl">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-lg font-serif">BM</div>
                    BewerbungsMaster
                </div>
             </div>

             <div className="space-y-1 flex-1">
                 <SidebarItem id="overview" label="Übersicht" icon={<LayoutDashboard size={18}/>} />
                 <SidebarItem id="resumes" label="Lebensläufe" icon={<Briefcase size={18}/>} />
                 <SidebarItem id="coverLetters" label="Anschreiben" icon={<FileText size={18}/>} />
                 <SidebarItem id="folders" label="Mappen" icon={<FolderOpen size={18}/>} />
                 <SidebarItem id="jobs" label="Stellenanzeigen" icon={<Bookmark size={18}/>} />
                 <SidebarItem id="portals" label="Job Portale" icon={<Globe size={18}/>} />
                 <SidebarItem id="history" label="Versendet" icon={<History size={18}/>} />
                 <div className="pt-4 mt-4 border-t border-slate-200">
                    <SidebarItem id="settings" label="Einstellungen" icon={<Settings size={18}/>} />
                 </div>
             </div>
             <div className="py-4 text-xs text-center text-slate-400">
                 v1.5.0 • Pro
             </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 ml-0 md:ml-64 p-8 pt-20 md:pt-8 text-slate-800">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
                <div className="animate-fadeIn max-w-5xl space-y-8">
                    <div className="flex justify-between items-center">
                        <h1 className="text-2xl font-bold text-slate-800">Willkommen zurück</h1>
                        <span className="text-sm text-slate-500">{new Date().toLocaleDateString('de-DE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition cursor-pointer" onClick={() => setActiveTab('resumes')}>
                             <div className="flex justify-between items-start mb-4">
                                 <div className="bg-blue-50 p-3 rounded-lg text-blue-600"><Briefcase size={24}/></div>
                                 <span className="text-2xl font-bold">{resumes.length}</span>
                             </div>
                             <h3 className="text-slate-600 font-medium">Lebensläufe</h3>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition cursor-pointer" onClick={() => setActiveTab('coverLetters')}>
                             <div className="flex justify-between items-start mb-4">
                                 <div className="bg-purple-50 p-3 rounded-lg text-purple-600"><FileText size={24}/></div>
                                 <span className="text-2xl font-bold">{coverLetters.length}</span>
                             </div>
                             <h3 className="text-slate-600 font-medium">Anschreiben</h3>
                        </div>
                         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition cursor-pointer" onClick={() => setActiveTab('jobs')}>
                             <div className="flex justify-between items-start mb-4">
                                 <div className="bg-green-50 p-3 rounded-lg text-green-600"><Bookmark size={24}/></div>
                                 <span className="text-2xl font-bold">{savedJobs.length}</span>
                             </div>
                             <h3 className="text-slate-600 font-medium">Gespeicherte Jobs</h3>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition cursor-pointer" onClick={() => setActiveTab('folders')}>
                             <div className="flex justify-between items-start mb-4">
                                 <div className="bg-orange-50 p-3 rounded-lg text-orange-600"><FolderOpen size={24}/></div>
                                 <span className="text-2xl font-bold">{folders.length}</span>
                             </div>
                             <h3 className="text-slate-600 font-medium">Mappen</h3>
                        </div>
                    </div>
                </div>
            )}

            {/* JOB PORTALS TAB */}
            {activeTab === 'portals' && (
                <div className="animate-fadeIn space-y-6">
                    <div>
                         <h2 className="text-2xl font-bold text-slate-800">Job Portale</h2>
                         <p className="text-sm text-slate-500">Direkter Zugriff auf die wichtigsten deutschen Jobbörsen.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {GERMAN_PORTALS.map(portal => (
                            <div key={portal.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-lg transition-all group">
                                {getPortalIcon(portal.iconType, portal.color)}
                                <h3 className="font-bold text-lg text-slate-800 mb-1">{portal.name}</h3>
                                <p className="text-sm text-slate-500 mb-6">Suche nach Stellenangeboten auf {portal.name}.</p>
                                <div className="flex gap-2">
                                    <a href={portal.url} target="_blank" rel="noreferrer" className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition">
                                        <ExternalLink size={16}/> Öffnen
                                    </a>
                                    <button 
                                        onClick={() => openJobModal(portal.name)}
                                        className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition"
                                    >
                                        <Plus size={16}/> Job merken
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* JOBS TAB (IMPROVED UI) */}
             {activeTab === 'jobs' && (
                 <div className="animate-fadeIn space-y-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">Gespeicherte Stellenanzeigen</h2>
                            <p className="text-sm text-slate-500">Ihre persönliche Merkliste für interessante Jobs.</p>
                        </div>
                        <button onClick={() => openJobModal()} className="bg-green-600 text-white hover:bg-green-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition">
                            <Plus size={18}/> Job hinzufügen
                        </button>
                    </div>
                    {savedJobs.length === 0 ? <EmptyState title="Keine Jobs gespeichert" action={() => openJobModal()} icon={<Bookmark size={32}/>} actionText="Job hinzufügen" color="green" /> : (
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                             {savedJobs.map(job => (
                                 <div key={job.id} className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col hover:shadow-md transition relative group overflow-hidden">
                                     <div className={`h-1.5 w-full ${job.status === 'Beworben' ? 'bg-blue-500' : job.status === 'Absage' ? 'bg-red-500' : 'bg-green-500'}`}></div>
                                     <div className="p-5 flex-1 flex flex-col">
                                         <div className="flex justify-between items-start mb-2">
                                             <div className="bg-slate-50 p-2 rounded-lg text-slate-500">
                                                 <Building2 size={20}/>
                                             </div>
                                             <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                 <button onClick={() => openJobModal(undefined, job)} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded" title="Bearbeiten"><Edit2 size={14}/></button>
                                                 <button onClick={() => deleteJob(job.id)} className="p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded" title="Löschen"><Trash2 size={14}/></button>
                                             </div>
                                         </div>
                                         <h3 className="font-bold text-lg text-slate-800 mb-1 leading-tight">{job.title}</h3>
                                         <p className="text-slate-600 text-sm mb-4 font-medium">{job.company}</p>
                                         
                                         <div className="mt-auto space-y-2">
                                             <div className="flex items-center gap-2 text-xs text-slate-500">
                                                 <MapPin size={12}/> {job.location}
                                             </div>
                                             <div className="flex items-center gap-2 text-xs text-slate-500">
                                                 <Globe size={12}/> {job.sourcePortal || 'Direkt'}
                                             </div>
                                             <div className="flex items-center gap-2 text-xs text-slate-500">
                                                 <Calendar size={12}/> {formatDate(job.dateSaved)}
                                             </div>
                                         </div>
                                     </div>
                                     <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex justify-between items-center">
                                         <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border ${
                                             job.status === 'Beworben' ? 'bg-blue-50 text-blue-700 border-blue-200' : 
                                             job.status === 'Absage' ? 'bg-red-50 text-red-700 border-red-200' : 
                                             'bg-green-50 text-green-700 border-green-200'
                                         }`}>{job.status}</span>
                                         {job.url && <a href={job.url} target="_blank" className="text-xs font-medium text-blue-600 hover:underline flex items-center gap-1">Zum Job <ExternalLink size={12}/></a>}
                                     </div>
                                 </div>
                             ))}
                         </div>
                    )}
                </div>
            )}

             {/* FOLDERS TAB (UPDATED WITH UNIFIED PREVIEW) */}
            {activeTab === 'folders' && (
                 <div className="animate-fadeIn space-y-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">Bewerbungsmappen</h2>
                            <p className="text-sm text-slate-500">Lebenslauf, Anschreiben und Anlagen in einem PDF.</p>
                        </div>
                        <button onClick={openFolderModal} className="bg-orange-500 text-white hover:bg-orange-600 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition">
                            <Plus size={18}/> Mappe erstellen
                        </button>
                    </div>
                    {folders.length === 0 ? <EmptyState title="Noch keine Mappen" action={openFolderModal} icon={<FolderOpen size={32}/>} actionText="Mappe anlegen" color="orange" /> : (
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                             {folders.map(f => (
                                 <div key={f.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative group hover:border-orange-300 transition cursor-pointer">
                                     <div className="flex items-center gap-3 mb-4">
                                         <FolderOpen className="text-orange-500" size={24} />
                                         <div>
                                            <h3 className="font-bold text-slate-800 leading-tight">{f.name}</h3>
                                            <span className="text-xs text-slate-400">{formatDate(f.lastModified)}</span>
                                         </div>
                                     </div>
                                     
                                     <div className="space-y-2 mb-4">
                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Briefcase size={14} className={f.resumeId ? "text-blue-500" : "text-slate-300"}/>
                                            <span className={f.resumeId ? "" : "text-slate-400 italic"}>{f.resumeId ? resumes.find(r=>r.id===f.resumeId)?.title : "Kein Lebenslauf"}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <FileText size={14} className={f.coverLetterId ? "text-purple-500" : "text-slate-300"}/>
                                            <span className={f.coverLetterId ? "" : "text-slate-400 italic"}>{f.coverLetterId ? coverLetters.find(c=>c.id===f.coverLetterId)?.title : "Kein Anschreiben"}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Paperclip size={14} className={f.attachments.length > 0 ? "text-gray-600" : "text-slate-300"}/>
                                            <span className={f.attachments.length > 0 ? "" : "text-slate-400 italic"}>{f.attachments.length} Anlagen</span>
                                        </div>
                                     </div>

                                     <button onClick={() => setViewFolder(f)} className="w-full mt-2 bg-slate-50 border border-slate-200 text-slate-700 py-2 rounded-lg text-sm hover:bg-white hover:border-orange-200 transition font-medium">Öffnen & Senden</button>
                                 </div>
                             ))}
                         </div>
                    )}
                </div>
            )}


            {/* RESUMES TAB */}
            {activeTab === 'resumes' && (
                <div className="animate-fadeIn space-y-6">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-slate-800">Meine Lebensläufe</h2>
                        <button onClick={onCreateResume} className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition">
                            <Plus size={18}/> Neu erstellen
                        </button>
                    </div>
                    {resumes.length === 0 ? <EmptyState title="Keine Lebensläufe" action={onCreateResume} /> : (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {resumes.map(r => <DocumentCard key={r.id} title={r.title} subtitle={r.personalInfo.jobTitle} date={formatDate(r.lastModified)} type="resume" onEdit={() => onEditResume(r.id)} onDelete={() => onDeleteResume(r.id)} onDuplicate={() => onDuplicateResume(r)} />)}
                        </div>
                    )}
                </div>
            )}

            {/* COVER LETTERS TAB */}
            {activeTab === 'coverLetters' && (
                 <div className="animate-fadeIn space-y-6">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-slate-800">Meine Anschreiben</h2>
                        <button onClick={onCreateCoverLetter} className="bg-purple-600 text-white hover:bg-purple-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition">
                            <Plus size={18}/> Neu erstellen
                        </button>
                    </div>
                    {coverLetters.length === 0 ? <EmptyState title="Keine Anschreiben" action={onCreateCoverLetter} /> : (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {coverLetters.map(c => <DocumentCard key={c.id} title={c.title} subtitle={c.recipientCompany} date={formatDate(c.lastModified)} type="coverLetter" onEdit={() => onEditCoverLetter(c.id)} onDelete={() => onDeleteCoverLetter(c.id)} onDuplicate={() => onDuplicateCoverLetter(c)} />)}
                        </div>
                    )}
                </div>
            )}

            {/* HISTORY TAB */}
            {activeTab === 'history' && (
                <div className="animate-fadeIn space-y-6">
                     <h2 className="text-2xl font-bold text-slate-800">Versendete Bewerbungen</h2>
                     <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                        <table className="w-full text-sm text-left text-slate-600">
                            <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold">
                                <tr>
                                    <th className="px-6 py-3">Firma</th>
                                    <th className="px-6 py-3">Position</th>
                                    <th className="px-6 py-3">Datum</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3">Vorschau</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {historyItems.map(item => (
                                    <tr key={item.id} className="hover:bg-slate-50 transition">
                                        <td className="px-6 py-4 font-medium text-slate-900">{item.company}</td>
                                        <td className="px-6 py-4">{item.jobTitle}</td>
                                        <td className="px-6 py-4">{item.dateSent}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold 
                                                ${item.status === 'Versendet' ? 'bg-blue-100 text-blue-700' : 
                                                  item.status === 'Absage' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {item.resumeSnapshot ? (
                                                <button onClick={() => { setViewHistoryItem(item); setHistoryViewMode('resume'); }} className="text-slate-400 hover:text-blue-600 flex items-center gap-1 transition"><Eye size={16}/> Anzeigen</button>
                                            ) : ( <span className="text-slate-300 italic text-xs">Keine Daten</span> )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {/* View Modal Reuse (Existing logic) */}
                    {viewHistoryItem && (
                        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fadeIn backdrop-blur-sm">
                            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full flex flex-col h-[90vh]">
                                <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-xl">
                                    <div><h3 className="font-bold text-lg text-slate-800">{viewHistoryItem.company}</h3><p className="text-sm text-slate-500">{viewHistoryItem.jobTitle} • {viewHistoryItem.dateSent}</p></div>
                                    <button onClick={() => setViewHistoryItem(null)} className="text-slate-400 hover:text-slate-600 bg-white p-2 rounded-full shadow-sm transition"><X size={20}/></button>
                                </div>
                                <div className="flex border-b border-slate-200 px-6 pt-4 gap-4 bg-white">
                                    <button onClick={() => setHistoryViewMode('resume')} className={`pb-3 font-medium text-sm transition-colors border-b-2 ${historyViewMode === 'resume' ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}><Briefcase size={16} className="inline mr-2 -mt-0.5"/>Lebenslauf</button>
                                    <button onClick={() => setHistoryViewMode('cover')} className={`pb-3 font-medium text-sm transition-colors border-b-2 ${historyViewMode === 'cover' ? 'border-purple-500 text-purple-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}><FileText size={16} className="inline mr-2 -mt-0.5"/>Anschreiben</button>
                                </div>
                                <div className="p-8 overflow-y-auto bg-slate-200 flex-1 flex justify-center">
                                    <div className="origin-top scale-[0.65] md:scale-[0.8] shadow-lg print-modal-content">
                                        <DocumentPreview type={historyViewMode === 'resume' ? 'resume' : 'cover-letter'} resumeData={viewHistoryItem.resumeSnapshot} coverLetterData={viewHistoryItem.coverLetterSnapshot} template="modern" design={{ color: '#000000', font: 'sans', size: 'medium', photoShape: 'square' }} isEditing={false} />
                                    </div>
                                </div>
                                <div className="p-4 border-t border-slate-200 flex justify-end gap-2 bg-white rounded-b-xl">
                                    <button className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium transition" onClick={() => setViewHistoryItem(null)}>Schließen</button>
                                    <button onClick={() => handlePrintModal(`${viewHistoryItem.company}_Dokument`)} className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg text-sm font-medium flex items-center gap-2"><Download size={16}/> PDF Download</button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
            {/* SETTINGS TAB */}
            {activeTab === 'settings' && (
                 <div className="animate-fadeIn max-w-2xl space-y-6">
                     <h2 className="text-2xl font-bold text-slate-800">Einstellungen & Daten</h2>
                     <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
                        <div>
                            <h3 className="font-bold text-slate-800 mb-2">Datensicherung</h3>
                            <div className="flex flex-wrap gap-4">
                                <button onClick={handleExportBackup} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2 rounded-lg font-medium transition"><Download size={18}/> Backup speichern</button>
                                <label className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2 rounded-lg font-medium transition cursor-pointer"><Upload size={18}/> <span>Backup laden</span><input type="file" accept=".json" onChange={handleImportBackup} className="hidden" /></label>
                            </div>
                        </div>
                        <div className="pt-6 border-t border-slate-100">
                             <h3 className="font-bold text-red-800 mb-2">Gefahrenzone</h3>
                             <button onClick={() => { if(confirm("Alle Daten löschen?")) onResetData(); }} className="bg-white border border-red-200 text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition"><ShieldAlert size={16}/> App zurücksetzen</button>
                        </div>
                     </div>
                 </div>
            )}
        </main>

        {/* --- MODALS --- */}
        
        {/* VIEW FOLDER MODAL (Unified Preview) */}
        {viewFolder && (
             <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fadeIn backdrop-blur-sm">
                <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full flex flex-col h-[95vh]">
                    <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-xl">
                        <div>
                            <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2"><FolderOpen size={20} className="text-orange-500"/> {viewFolder.name}</h3>
                            <p className="text-sm text-slate-500">Gesamtvorschau (Mappe)</p>
                        </div>
                        <button onClick={() => setViewFolder(null)} className="text-slate-400 hover:text-slate-600 bg-white p-2 rounded-full shadow-sm transition"><X size={20}/></button>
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
                    
                    <div className="p-4 border-t border-slate-200 flex justify-end gap-2 bg-white rounded-b-xl">
                        <button className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium transition" onClick={() => setViewFolder(null)}>Schließen</button>
                        <button onClick={() => handlePrintModal(`${viewFolder.name}_Bewerbung`)} className="px-6 py-2 bg-orange-500 text-white hover:bg-orange-600 rounded-lg text-sm font-medium flex items-center gap-2"><Download size={18}/> Mappe als PDF speichern</button>
                    </div>
                </div>
            </div>
        )}

        {/* ADD JOB MODAL */}
        {isJobModalOpen && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fadeIn backdrop-blur-sm">
                <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                    <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                        <h3 className="font-bold text-lg text-slate-800">{newJob.id ? 'Job bearbeiten' : 'Stellenanzeige hinzufügen'}</h3>
                        <button onClick={() => setIsJobModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                    </div>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Job Titel *</label>
                            <input autoFocus className="w-full p-2 border border-slate-300 rounded focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none" placeholder="z.B. Frontend Developer" value={newJob.title} onChange={e => setNewJob({...newJob, title: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Firma *</label>
                            <input className="w-full p-2 border border-slate-300 rounded focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none" placeholder="z.B. Tech GmbH" value={newJob.company} onChange={e => setNewJob({...newJob, company: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Standort</label>
                            <input className="w-full p-2 border border-slate-300 rounded focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none" placeholder="z.B. Berlin / Remote" value={newJob.location} onChange={e => setNewJob({...newJob, location: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Link zur Anzeige</label>
                            <input className="w-full p-2 border border-slate-300 rounded focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none" placeholder="https://..." value={newJob.url} onChange={e => setNewJob({...newJob, url: e.target.value})} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Portal / Quelle</label>
                                <select className="w-full p-2 border border-slate-300 rounded" value={newJob.sourcePortal} onChange={e => setNewJob({...newJob, sourcePortal: e.target.value})}>
                                    <option value="">Sonstige</option>
                                    {GERMAN_PORTALS.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Status</label>
                                <select className="w-full p-2 border border-slate-300 rounded" value={newJob.status} onChange={e => setNewJob({...newJob, status: e.target.value as any})}>
                                    <option value="Gespeichert">Gespeichert</option>
                                    <option value="Beworben">Beworben</option>
                                    <option value="Interview">Interview</option>
                                    <option value="Absage">Absage</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
                        <button onClick={() => setIsJobModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded text-sm font-medium">Abbrechen</button>
                        <button onClick={saveJob} className="px-6 py-2 bg-green-600 text-white hover:bg-green-700 rounded text-sm font-medium">Speichern</button>
                    </div>
                </div>
            </div>
        )}

        {/* CREATE FOLDER MODAL */}
        {isFolderModalOpen && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fadeIn backdrop-blur-sm">
                <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
                    <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                        <h3 className="font-bold text-lg text-slate-800">Neue Mappe erstellen</h3>
                        <button onClick={() => setIsFolderModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                    </div>
                    <div className="p-6 space-y-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Name der Mappe *</label>
                            <input autoFocus className="w-full p-2 border border-slate-300 rounded focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none" placeholder="z.B. Bewerbung SAP 2024" value={newFolder.name} onChange={e => setNewFolder({...newFolder, name: e.target.value})} />
                        </div>
                        
                        <div className="bg-slate-50 p-4 rounded-lg space-y-4 border border-slate-200">
                             <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Lebenslauf auswählen</label>
                                <select className="w-full p-2 border border-slate-300 rounded bg-white" value={newFolder.resumeId} onChange={e => setNewFolder({...newFolder, resumeId: e.target.value})}>
                                    <option value="">-- Kein Lebenslauf --</option>
                                    {resumes.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}
                                </select>
                            </div>
                             <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Anschreiben auswählen</label>
                                <select className="w-full p-2 border border-slate-300 rounded bg-white" value={newFolder.coverLetterId} onChange={e => setNewFolder({...newFolder, coverLetterId: e.target.value})}>
                                    <option value="">-- Kein Anschreiben --</option>
                                    {coverLetters.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-2 flex justify-between">
                                <span>Anlagen / Dateien</span>
                                <span className="text-slate-400 font-normal normal-case">(Zeugnisse, Zertifikate...)</span>
                            </label>
                            
                            {newFolder.attachments.length > 0 && (
                                <div className="space-y-2 mb-3">
                                    {newFolder.attachments.map((file, idx) => (
                                        <div key={idx} className="flex items-center justify-between bg-slate-50 p-2 rounded border border-slate-200 text-sm">
                                            <div className="flex items-center gap-2 truncate">
                                                <File size={14} className="text-slate-400"/>
                                                <span className="truncate max-w-[200px] text-slate-700 font-medium">{file.name}</span>
                                                <span className="text-xs text-slate-400">({file.size})</span>
                                            </div>
                                            <button onClick={() => setNewFolder({...newFolder, attachments: newFolder.attachments.filter((_, i) => i !== idx)})} className="text-red-400 hover:text-red-600"><X size={14}/></button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <label className="flex items-center justify-center gap-2 w-full p-3 border-2 border-dashed border-slate-300 rounded-lg text-slate-500 hover:text-slate-700 hover:border-slate-400 cursor-pointer transition">
                                <Upload size={16}/>
                                <span className="text-sm font-medium">Datei vom Computer hochladen</span>
                                <input type="file" className="hidden" onChange={handleAttachmentUpload} />
                            </label>
                        </div>
                    </div>
                    <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
                        <button onClick={() => setIsFolderModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded text-sm font-medium">Abbrechen</button>
                        <button onClick={saveFolder} className="px-6 py-2 bg-orange-500 text-white hover:bg-orange-600 rounded text-sm font-medium">Mappe erstellen</button>
                    </div>
                </div>
            </div>
        )}

    </div>
  );
};

const EmptyState = ({ title, action, icon, actionText, color = 'blue' }: any) => {
    const colorClasses = {
        blue: 'text-blue-500 bg-blue-50 hover:text-blue-600',
        purple: 'text-purple-500 bg-purple-50 hover:text-purple-600',
        green: 'text-green-500 bg-green-50 hover:text-green-600',
        orange: 'text-orange-500 bg-orange-50 hover:text-orange-600',
    };
    // @ts-ignore
    const activeColor = colorClasses[color] || colorClasses.blue;

    return (
        <div className="bg-white border-2 border-dashed border-slate-200 rounded-xl p-12 text-center flex flex-col items-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${activeColor.split(' ')[1]} ${activeColor.split(' ')[0]}`}>{icon || <FileOutput size={32}/>}</div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">{title}</h3>
            <button onClick={action} className={`font-medium mt-2 underline transition ${activeColor.split(' ')[0]}`}>{actionText || "Jetzt erstellen"}</button>
        </div>
    );
}

const DocumentCard = ({ title, subtitle, date, type, onEdit, onDuplicate, onDelete }: any) => (
    <div className="group bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden">
        <div className={`h-2 w-full ${type === 'resume' ? 'bg-blue-500' : 'bg-purple-500'}`}></div>
        <div className="p-5 flex flex-col flex-1">
            <div className="flex justify-between items-start mb-2">
                <div className={`p-2 rounded-lg ${type === 'resume' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>{type === 'resume' ? <Briefcase size={20}/> : <FileText size={20}/>}</div>
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-1 truncate">{title}</h3>
            <p className="text-sm text-slate-500 mb-4 truncate">{subtitle}</p>
            <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400 flex items-center gap-1"><Clock size={12} /> {date}</span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                     <button onClick={onDuplicate} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg" title="Kopie"><Copy size={16}/></button>
                     <button onClick={onDelete} className="p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-lg" title="Löschen"><Trash2 size={16}/></button>
                </div>
            </div>
            <button onClick={onEdit} className="mt-3 w-full bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium py-2 rounded-lg text-sm transition-colors">Bearbeiten</button>
        </div>
    </div>
);

export default Dashboard;
