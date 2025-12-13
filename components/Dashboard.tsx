
import React, { useState } from 'react';
import { ResumeData, CoverLetterData, ApplicationFolder } from '../types';
import { FileText, Plus, Trash2, Copy, Clock, Briefcase, Settings, Download, Upload, PieChart, ShieldAlert, FileOutput, CheckCircle, Lightbulb, TrendingUp, History, FolderOpen, LayoutDashboard, Search, Eye, X } from 'lucide-react';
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
  const [activeTab, setActiveTab] = useState<'overview' | 'resumes' | 'coverLetters' | 'folders' | 'history' | 'settings'>('overview');
  const [folders, setFolders] = useState<ApplicationFolder[]>([]); 

  // Detailed Mock History Data
  const [historyItems, setHistoryItems] = useState([
      { 
          id: 1, 
          company: 'Beispiel GmbH', 
          position: 'Senior Developer', 
          date: '15.05.2024', 
          status: 'Offen', 
          resumeContent: "PROFIL\nErfahrener Senior Developer mit 5 Jahren Erfahrung...\n\nBERUFSERFAHRUNG\n...\n",
          coverLetterContent: "Sehr geehrte Damen und Herren,\n\nhiermit bewerbe ich mich auf die Stelle als Senior Developer. Ihre Firma ist bekannt für Innovation...\n\nMit freundlichen Grüßen,\nMax Mustermann"
      },
      { 
          id: 2, 
          company: 'Tech Startup Berlin', 
          position: 'Frontend Engineer', 
          date: '10.05.2024', 
          status: 'Absage', 
          resumeContent: "PROFIL\nFrontend Spezialist...\n\nSKILLS\nReact, TypeScript, Tailwind...\n",
          coverLetterContent: "Hallo Team,\n\nich liebe eure Produkte und möchte mitarbeiten...\n\nViele Grüße"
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

  const handleExportBackup = () => {
    const backupData = { resumes, coverLetters, folders, exportDate: new Date().toISOString(), version: "1.1" };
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
            ${activeTab === id ? 'bg-brand-50 text-brand-700' : 'text-gray-600 hover:bg-gray-100'}`}
      >
          {icon} {label}
      </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex dashboard-layout">
        {/* SIDEBAR */}
        <aside className="w-64 bg-white border-r border-gray-200 flex-shrink-0 fixed h-full z-10 left-0 top-16 md:top-0 pt-20 md:pt-6 px-4 flex flex-col">
             <div className="mb-8 px-2 hidden md:block">
                <div className="flex items-center gap-2 text-brand-700 font-bold text-xl">
                    <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white text-lg">BM</div>
                    BewerbungsMaster
                </div>
             </div>

             <div className="space-y-1 flex-1">
                 <SidebarItem id="overview" label="Übersicht" icon={<LayoutDashboard size={18}/>} />
                 <SidebarItem id="resumes" label="Lebensläufe" icon={<Briefcase size={18}/>} />
                 <SidebarItem id="coverLetters" label="Anschreiben" icon={<FileText size={18}/>} />
                 <SidebarItem id="folders" label="Meine Mappen" icon={<FolderOpen size={18}/>} />
                 <SidebarItem id="history" label="Versendet" icon={<History size={18}/>} />
                 <div className="pt-4 mt-4 border-t border-gray-100">
                    <SidebarItem id="settings" label="Einstellungen" icon={<Settings size={18}/>} />
                 </div>
             </div>
             <div className="py-4 text-xs text-center text-gray-400">
                 v1.2.0 • Basic Plan
             </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 ml-0 md:ml-64 p-8 pt-20 md:pt-8">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
                <div className="animate-fadeIn max-w-5xl space-y-8">
                    <div className="flex justify-between items-center">
                        <h1 className="text-2xl font-bold text-gray-800">Willkommen zurück</h1>
                        <span className="text-sm text-gray-500">{new Date().toLocaleDateString('de-DE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                             <div className="flex justify-between items-start mb-4">
                                 <div className="bg-blue-50 p-3 rounded-lg text-blue-600"><Briefcase size={24}/></div>
                                 <span className="text-2xl font-bold">{resumes.length}</span>
                             </div>
                             <h3 className="text-gray-600 font-medium">Lebensläufe</h3>
                             <button onClick={() => setActiveTab('resumes')} className="text-sm text-blue-600 mt-2 hover:underline">Verwalten &rarr;</button>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                             <div className="flex justify-between items-start mb-4">
                                 <div className="bg-purple-50 p-3 rounded-lg text-purple-600"><FileText size={24}/></div>
                                 <span className="text-2xl font-bold">{coverLetters.length}</span>
                             </div>
                             <h3 className="text-gray-600 font-medium">Anschreiben</h3>
                             <button onClick={() => setActiveTab('coverLetters')} className="text-sm text-purple-600 mt-2 hover:underline">Verwalten &rarr;</button>
                        </div>
                         <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                             <div className="flex justify-between items-start mb-4">
                                 <div className="bg-green-50 p-3 rounded-lg text-green-600"><CheckCircle size={24}/></div>
                                 <span className="text-2xl font-bold">{historyItems.length}</span>
                             </div>
                             <h3 className="text-gray-600 font-medium">Offene Bewerbungen</h3>
                             <button onClick={() => setActiveTab('history')} className="text-sm text-green-600 mt-2 hover:underline">Details &rarr;</button>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 p-6">
                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Lightbulb size={18} className="text-yellow-500"/> Karrieretipp des Tages</h3>
                        <p className="text-gray-600 text-sm">Passen Sie Ihr Anschreiben immer an das spezifische Unternehmen an. Nennen Sie konkrete Gründe, warum Sie gerade dort arbeiten möchten, und beziehen Sie sich auf aktuelle Projekte oder Werte der Firma.</p>
                    </div>
                </div>
            )}

            {/* RESUMES TAB */}
            {activeTab === 'resumes' && (
                <div className="animate-fadeIn space-y-6">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-gray-800">Meine Lebensläufe</h2>
                        <button onClick={onCreateResume} className="bg-brand-600 text-white hover:bg-brand-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm">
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
                        <h2 className="text-2xl font-bold text-gray-800">Meine Anschreiben</h2>
                        <button onClick={onCreateCoverLetter} className="bg-purple-600 text-white hover:bg-purple-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm">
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
                            <h2 className="text-2xl font-bold text-gray-800">Bewerbungsmappen</h2>
                            <p className="text-sm text-gray-500">Kombinieren Sie Lebenslauf, Anschreiben und Anlagen.</p>
                        </div>
                        <button onClick={createFolder} className="bg-orange-500 text-white hover:bg-orange-600 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm">
                            <Plus size={18}/> Mappe erstellen
                        </button>
                    </div>
                    
                    {folders.length === 0 ? (
                        <div className="bg-white border-2 border-dashed border-gray-200 rounded-xl p-12 text-center flex flex-col items-center">
                            <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center text-orange-500 mb-4"><FolderOpen size={32}/></div>
                            <h3 className="font-bold text-gray-800">Noch keine Mappen</h3>
                            <p className="text-gray-500 mb-6 text-sm">Erstellen Sie digitale Mappen um Ihre Dokumente zu bündeln.</p>
                            <button onClick={createFolder} className="text-orange-600 hover:underline font-medium">Jetzt Mappe anlegen</button>
                        </div>
                    ) : (
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                             {folders.map(f => (
                                 <div key={f.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm relative group hover:border-orange-300 transition">
                                     <div className="flex items-center gap-3 mb-4">
                                         <FolderOpen className="text-orange-500" size={24} />
                                         <h3 className="font-bold text-gray-800">{f.name}</h3>
                                     </div>
                                     <div className="text-xs text-gray-400 mb-4">Erstellt am {formatDate(f.lastModified)}</div>
                                     <div className="flex gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                                         <div className="flex-1 text-center border-r border-gray-200">
                                            <div className="font-bold text-gray-800">{f.resumeId ? '1' : '0'}</div>
                                            <div className="text-xs">Lebenslauf</div>
                                         </div>
                                         <div className="flex-1 text-center">
                                            <div className="font-bold text-gray-800">{f.coverLetterId ? '1' : '0'}</div>
                                            <div className="text-xs">Anschreiben</div>
                                         </div>
                                     </div>
                                     <button className="w-full mt-4 bg-white border border-gray-200 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50">Inhalt verwalten</button>
                                 </div>
                             ))}
                         </div>
                    )}
                </div>
            )}

            {/* HISTORY TAB - UPDATED WITH MODAL */}
            {activeTab === 'history' && (
                <div className="animate-fadeIn space-y-6">
                     <h2 className="text-2xl font-bold text-gray-800">Versendete Bewerbungen</h2>
                     
                     <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-semibold">
                                <tr>
                                    <th className="px-6 py-3">Firma</th>
                                    <th className="px-6 py-3">Position</th>
                                    <th className="px-6 py-3">Datum</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3">Inhalt</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {historyItems.map(item => (
                                    <tr key={item.id} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 font-medium text-gray-900">{item.company}</td>
                                        <td className="px-6 py-4 text-gray-600">{item.position}</td>
                                        <td className="px-6 py-4 text-gray-500">{item.date}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold 
                                                ${item.status === 'Offen' ? 'bg-blue-50 text-blue-600' : 
                                                  item.status === 'Absage' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button 
                                                onClick={() => { setViewHistoryItem(item); setHistoryViewMode('resume'); }}
                                                className="text-gray-400 hover:text-brand-600 flex items-center gap-1"
                                            >
                                                <Eye size={16}/> Anzeigen
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Detailed Content Modal */}
                    {viewHistoryItem && (
                        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fadeIn">
                            <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full flex flex-col max-h-[85vh]">
                                <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 rounded-t-xl">
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-800">{viewHistoryItem.company}</h3>
                                        <p className="text-sm text-gray-500">{viewHistoryItem.position} • {viewHistoryItem.date}</p>
                                    </div>
                                    <button onClick={() => setViewHistoryItem(null)} className="text-gray-400 hover:text-gray-600 bg-white p-2 rounded-full shadow-sm"><X size={20}/></button>
                                </div>
                                
                                {/* Modal Tabs */}
                                <div className="flex border-b border-gray-200 px-6 pt-4 gap-4">
                                    <button 
                                        onClick={() => setHistoryViewMode('resume')}
                                        className={`pb-3 font-medium text-sm transition-colors border-b-2 ${historyViewMode === 'resume' ? 'border-brand-500 text-brand-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                                    >
                                        <Briefcase size={16} className="inline mr-2 -mt-0.5"/>Lebenslauf
                                    </button>
                                    <button 
                                        onClick={() => setHistoryViewMode('cover')}
                                        className={`pb-3 font-medium text-sm transition-colors border-b-2 ${historyViewMode === 'cover' ? 'border-purple-500 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                                    >
                                        <FileText size={16} className="inline mr-2 -mt-0.5"/>Anschreiben
                                    </button>
                                </div>

                                {/* Modal Content */}
                                <div className="p-8 overflow-y-auto bg-gray-100 flex-1">
                                    <div className="bg-white shadow-sm p-8 min-h-[400px] text-sm text-gray-800 font-serif leading-relaxed whitespace-pre-wrap rounded">
                                        {historyViewMode === 'resume' ? viewHistoryItem.resumeContent : viewHistoryItem.coverLetterContent}
                                    </div>
                                </div>
                                
                                <div className="p-4 border-t border-gray-200 flex justify-end gap-2">
                                    <button className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium" onClick={() => setViewHistoryItem(null)}>Schließen</button>
                                    <button className="px-4 py-2 bg-brand-600 text-white hover:bg-brand-700 rounded-lg text-sm font-medium flex items-center gap-2"><Copy size={16}/> Inhalt kopieren</button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* SETTINGS TAB */}
            {activeTab === 'settings' && (
                 <div className="animate-fadeIn max-w-2xl space-y-6">
                     <h2 className="text-2xl font-bold text-gray-800">Einstellungen & Daten</h2>
                     <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
                        <div>
                            <h3 className="font-bold text-gray-800 mb-2">Datensicherung</h3>
                            <div className="flex flex-wrap gap-4">
                                <button onClick={handleExportBackup} className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-medium transition"><Download size={18}/> Backup speichern</button>
                                <label className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-medium transition cursor-pointer"><Upload size={18}/> <span>Backup laden</span><input type="file" accept=".json" onChange={handleImportBackup} className="hidden" /></label>
                            </div>
                        </div>
                        <div className="pt-6 border-t border-gray-100">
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

const EmptyState = ({ title, action }: any) => (
    <div className="bg-white border-2 border-dashed border-gray-200 rounded-xl p-12 text-center flex flex-col items-center">
        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 mb-4"><FileOutput size={32}/></div>
        <h3 className="text-lg font-bold text-gray-800 mb-1">{title}</h3>
        <button onClick={action} className="text-brand-600 font-medium hover:underline mt-2">Jetzt erstellen</button>
    </div>
);

const DocumentCard = ({ title, subtitle, date, type, onEdit, onDuplicate, onDelete }: any) => (
    <div className="group bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden">
        <div className={`h-2 w-full ${type === 'resume' ? 'bg-brand-500' : 'bg-purple-500'}`}></div>
        <div className="p-5 flex flex-col flex-1">
            <div className="flex justify-between items-start mb-2">
                <div className={`p-2 rounded-lg ${type === 'resume' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>{type === 'resume' ? <Briefcase size={20}/> : <FileText size={20}/>}</div>
            </div>
            <h3 className="font-bold text-gray-800 text-lg mb-1 truncate">{title}</h3>
            <p className="text-sm text-gray-500 mb-4 truncate">{subtitle}</p>
            <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-400 flex items-center gap-1"><Clock size={12} /> {date}</span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                     <button onClick={onDuplicate} className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg" title="Kopie"><Copy size={16}/></button>
                     <button onClick={onDelete} className="p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 rounded-lg" title="Löschen"><Trash2 size={16}/></button>
                </div>
            </div>
            <button onClick={onEdit} className="mt-3 w-full bg-gray-50 hover:bg-gray-100 text-gray-700 font-medium py-2 rounded-lg text-sm transition-colors">Bearbeiten</button>
        </div>
    </div>
);

export default Dashboard;
