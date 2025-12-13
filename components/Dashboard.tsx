
import React, { useState } from 'react';
import { ResumeData, CoverLetterData, ApplicationFolder, SavedJob, DATA_SCIENTIST_RESUME, DATA_SCIENTIST_COVER } from '../types';
import { FileText, Plus, Trash2, Copy, Clock, Briefcase, Settings, Download, Upload, PieChart, ShieldAlert, FileOutput, CheckCircle, Lightbulb, TrendingUp, History, FolderOpen, LayoutDashboard, Search, Eye, X, ExternalLink, Bookmark } from 'lucide-react';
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
  const [activeTab, setActiveTab] = useState<'overview' | 'resumes' | 'coverLetters' | 'folders' | 'jobs' | 'history' | 'settings'>('overview');
  const [folders, setFolders] = useState<ApplicationFolder[]>([]); 
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);

  // Detailed Mock History Data with Snapshots for Preview
  const [historyItems, setHistoryItems] = useState([
      { 
          id: 1, 
          company: 'Future AI Corp', 
          jobTitle: 'Senior Data Scientist', 
          dateSent: '15.05.2024', 
          status: 'Versendet', 
          // Using the Data Scientist examples as snapshots for the history view
          resumeSnapshot: DATA_SCIENTIST_RESUME,
          coverLetterSnapshot: DATA_SCIENTIST_COVER
      },
      { 
          id: 2, 
          company: 'Tech Startup Berlin', 
          jobTitle: 'Frontend Engineer', 
          dateSent: '10.05.2024', 
          status: 'Absage', 
          resumeSnapshot: undefined, // Simulating older entry without snapshot
          coverLetterSnapshot: undefined
      },
  ]);
  const [viewHistoryItem, setViewHistoryItem] = useState<any>(null);
  const [historyViewMode, setHistoryViewMode] = useState<'resume' | 'cover'>('resume');

  const formatDate = (ts: number) => {
    const date = new Date(ts);
    return new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
  };

  const createFolder = () => {
      const name = prompt("Name der neuen Mappe:");
      if (name) {
          setFolders([...folders, { id: Date.now().toString(), name, lastModified: Date.now() }]);
      }
  };
  
  const addJob = () => {
      const title = prompt("Jobtitel:");
      const company = prompt("Firma:");
      if (title && company) {
          setSavedJobs([...savedJobs, { 
              id: Date.now().toString(), 
              title, company, 
              location: 'Remote', 
              status: 'Gespeichert', 
              dateSaved: Date.now() 
          }]);
      }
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
        {/* SIDEBAR - Updated Colors */}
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
                 <SidebarItem id="history" label="Versendet" icon={<History size={18}/>} />
                 <div className="pt-4 mt-4 border-t border-slate-200">
                    <SidebarItem id="settings" label="Einstellungen" icon={<Settings size={18}/>} />
                 </div>
             </div>
             <div className="py-4 text-xs text-center text-slate-400">
                 v1.3.0 • Basic Plan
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

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
                             <div className="flex justify-between items-start mb-4">
                                 <div className="bg-blue-50 p-3 rounded-lg text-blue-600"><Briefcase size={24}/></div>
                                 <span className="text-2xl font-bold">{resumes.length}</span>
                             </div>
                             <h3 className="text-slate-600 font-medium">Lebensläufe</h3>
                             <button onClick={() => setActiveTab('resumes')} className="text-sm text-blue-600 mt-2 hover:underline">Verwalten &rarr;</button>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
                             <div className="flex justify-between items-start mb-4">
                                 <div className="bg-purple-50 p-3 rounded-lg text-purple-600"><FileText size={24}/></div>
                                 <span className="text-2xl font-bold">{coverLetters.length}</span>
                             </div>
                             <h3 className="text-slate-600 font-medium">Anschreiben</h3>
                             <button onClick={() => setActiveTab('coverLetters')} className="text-sm text-purple-600 mt-2 hover:underline">Verwalten &rarr;</button>
                        </div>
                         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
                             <div className="flex justify-between items-start mb-4">
                                 <div className="bg-green-50 p-3 rounded-lg text-green-600"><Bookmark size={24}/></div>
                                 <span className="text-2xl font-bold">{savedJobs.length}</span>
                             </div>
                             <h3 className="text-slate-600 font-medium">Gespeicherte Jobs</h3>
                             <button onClick={() => setActiveTab('jobs')} className="text-sm text-green-600 mt-2 hover:underline">Ansehen &rarr;</button>
                        </div>
                    </div>

                    <div className="bg-blue-50 rounded-xl border border-blue-100 p-6">
                        <h3 className="font-bold text-blue-800 mb-4 flex items-center gap-2"><Lightbulb size={18}/> Karrieretipp</h3>
                        <p className="text-blue-700 text-sm">Passen Sie Ihr Anschreiben immer an das spezifische Unternehmen an. Nennen Sie konkrete Gründe, warum Sie gerade dort arbeiten möchten, und beziehen Sie sich auf aktuelle Projekte oder Werte der Firma.</p>
                    </div>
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

            {/* FOLDERS TAB */}
            {activeTab === 'folders' && (
                 <div className="animate-fadeIn space-y-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">Bewerbungsmappen</h2>
                            <p className="text-sm text-slate-500">Kombinieren Sie Lebenslauf, Anschreiben und Anlagen.</p>
                        </div>
                        <button onClick={createFolder} className="bg-orange-500 text-white hover:bg-orange-600 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition">
                            <Plus size={18}/> Mappe erstellen
                        </button>
                    </div>
                    {folders.length === 0 ? <EmptyState title="Noch keine Mappen" action={createFolder} icon={<FolderOpen size={32}/>} actionText="Mappe anlegen" color="orange" /> : (
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                             {folders.map(f => (
                                 <div key={f.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative group hover:border-orange-300 transition cursor-pointer">
                                     <div className="flex items-center gap-3 mb-4">
                                         <FolderOpen className="text-orange-500" size={24} />
                                         <h3 className="font-bold text-slate-800">{f.name}</h3>
                                     </div>
                                     <div className="text-xs text-slate-400 mb-4">Erstellt am {formatDate(f.lastModified)}</div>
                                     <button className="w-full mt-2 bg-white border border-slate-200 text-slate-700 py-2 rounded-lg text-sm hover:bg-slate-50">Öffnen</button>
                                 </div>
                             ))}
                         </div>
                    )}
                </div>
            )}

            {/* JOBS TAB (NEW) */}
             {activeTab === 'jobs' && (
                 <div className="animate-fadeIn space-y-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">Gespeicherte Stellenanzeigen</h2>
                            <p className="text-sm text-slate-500">Behalten Sie den Überblick über interessante Positionen.</p>
                        </div>
                        <button onClick={addJob} className="bg-green-600 text-white hover:bg-green-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition">
                            <Plus size={18}/> Job hinzufügen
                        </button>
                    </div>
                    {savedJobs.length === 0 ? <EmptyState title="Keine Jobs gespeichert" action={addJob} icon={<Bookmark size={32}/>} actionText="Job hinzufügen" color="green" /> : (
                         <div className="space-y-4">
                             {savedJobs.map(job => (
                                 <div key={job.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center hover:shadow-md transition">
                                     <div>
                                         <h3 className="font-bold text-lg text-slate-800">{job.title}</h3>
                                         <p className="text-slate-600">{job.company} • {job.location}</p>
                                         <span className="text-xs text-slate-400 mt-1 block">Gespeichert am {formatDate(job.dateSaved)}</span>
                                     </div>
                                     <div className="flex items-center gap-3 mt-4 md:mt-0">
                                         <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">{job.status}</span>
                                         <button className="p-2 text-slate-400 hover:text-slate-600"><ExternalLink size={18}/></button>
                                         <button className="p-2 text-slate-400 hover:text-red-500"><Trash2 size={18}/></button>
                                     </div>
                                 </div>
                             ))}
                         </div>
                    )}
                </div>
            )}


            {/* HISTORY TAB - UPDATED WITH WYSIWYG PREVIEW */}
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
                                                <button 
                                                    onClick={() => { setViewHistoryItem(item); setHistoryViewMode('resume'); }}
                                                    className="text-slate-400 hover:text-blue-600 flex items-center gap-1 transition"
                                                >
                                                    <Eye size={16}/> Anzeigen
                                                </button>
                                            ) : (
                                                <span className="text-slate-300 italic text-xs">Keine Daten</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Detailed Content Modal - Uses DocumentPreview */}
                    {viewHistoryItem && (
                        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fadeIn backdrop-blur-sm">
                            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full flex flex-col h-[90vh]">
                                <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-xl">
                                    <div>
                                        <h3 className="font-bold text-lg text-slate-800">{viewHistoryItem.company}</h3>
                                        <p className="text-sm text-slate-500">{viewHistoryItem.jobTitle} • {viewHistoryItem.dateSent}</p>
                                    </div>
                                    <button onClick={() => setViewHistoryItem(null)} className="text-slate-400 hover:text-slate-600 bg-white p-2 rounded-full shadow-sm transition"><X size={20}/></button>
                                </div>
                                
                                {/* Modal Tabs */}
                                <div className="flex border-b border-slate-200 px-6 pt-4 gap-4 bg-white">
                                    <button 
                                        onClick={() => setHistoryViewMode('resume')}
                                        className={`pb-3 font-medium text-sm transition-colors border-b-2 ${historyViewMode === 'resume' ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                                    >
                                        <Briefcase size={16} className="inline mr-2 -mt-0.5"/>Lebenslauf
                                    </button>
                                    <button 
                                        onClick={() => setHistoryViewMode('cover')}
                                        className={`pb-3 font-medium text-sm transition-colors border-b-2 ${historyViewMode === 'cover' ? 'border-purple-500 text-purple-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                                    >
                                        <FileText size={16} className="inline mr-2 -mt-0.5"/>Anschreiben
                                    </button>
                                </div>

                                {/* Modal Content - The actual preview */}
                                <div className="p-8 overflow-y-auto bg-slate-200 flex-1 flex justify-center">
                                    <div className="origin-top scale-[0.65] md:scale-[0.8] shadow-lg pointer-events-none select-none">
                                        <DocumentPreview 
                                            type={historyViewMode === 'resume' ? 'resume' : 'cover-letter'}
                                            resumeData={viewHistoryItem.resumeSnapshot}
                                            coverLetterData={viewHistoryItem.coverLetterSnapshot}
                                            // Render history with fixed design
                                            template="modern"
                                            design={{ color: '#000000', font: 'sans', size: 'medium', photoShape: 'square' }}
                                            isEditing={false} // Read-only mode
                                        />
                                    </div>
                                </div>
                                
                                <div className="p-4 border-t border-slate-200 flex justify-end gap-2 bg-white rounded-b-xl">
                                    <button className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium transition" onClick={() => setViewHistoryItem(null)}>Schließen</button>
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
