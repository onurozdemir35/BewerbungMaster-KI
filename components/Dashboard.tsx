import React, { useState } from 'react';
import { ResumeData, CoverLetterData } from '../types';
import { FileText, Plus, Trash2, Copy, Edit3, Clock, Briefcase, File, MoreVertical, LayoutTemplate } from 'lucide-react';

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
  onDuplicateCoverLetter
}) => {
  const [activeTab, setActiveTab] = useState<'resumes' | 'coverLetters'>('resumes');

  const formatDate = (ts: number) => {
    const date = new Date(ts);
    return new Intl.DateTimeFormat('de-DE', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric',
        hour: '2-digit', 
        minute: '2-digit' 
    }).format(date);
  };

  const EmptyState = ({ type }: { type: 'resumes' | 'coverLetters' }) => (
    <div className="flex flex-col items-center justify-center py-20 bg-white border-2 border-dashed border-gray-200 rounded-xl text-center">
      <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${type === 'resumes' ? 'bg-blue-50 text-blue-500' : 'bg-purple-50 text-purple-500'}`}>
         {type === 'resumes' ? <Briefcase size={32} /> : <FileText size={32} />}
      </div>
      <h3 className="text-lg font-bold text-gray-800 mb-1">
        {type === 'resumes' ? 'Noch kein Lebenslauf vorhanden' : 'Noch kein Anschreiben vorhanden'}
      </h3>
      <p className="text-gray-500 mb-6 max-w-sm">
        {type === 'resumes' 
            ? 'Erstellen Sie jetzt Ihren professionellen Lebenslauf mit unseren Vorlagen.' 
            : 'Verfassen Sie ein überzeugendes Anschreiben mit KI-Unterstützung.'}
      </p>
      <button 
        onClick={type === 'resumes' ? onCreateResume : onCreateCoverLetter}
        className={`px-6 py-3 rounded-lg text-white font-medium shadow-md transition-transform transform hover:-translate-y-0.5 ${type === 'resumes' ? 'bg-brand-600 hover:bg-brand-700' : 'bg-purple-600 hover:bg-purple-700'}`}
      >
        <div className="flex items-center gap-2">
            <Plus size={20} />
            {type === 'resumes' ? 'Lebenslauf erstellen' : 'Anschreiben erstellen'}
        </div>
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-10 md:py-14">
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">
              Willkommen im BewerbungsMaster
            </h1>
            <p className="text-lg text-gray-500 max-w-2xl">
              Erstellen, verwalten und optimieren Sie Ihre Bewerbungsunterlagen einfach und professionell an einem Ort.
            </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        
        {/* Navigation Tabs */}
        <div className="flex gap-1 bg-gray-200/50 p-1 rounded-xl w-fit mb-8">
            <button 
                onClick={() => setActiveTab('resumes')}
                className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === 'resumes' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                <Briefcase size={18} /> Lebensläufe <span className="bg-gray-100 px-2 py-0.5 rounded-full text-xs text-gray-600 ml-1">{resumes.length}</span>
            </button>
            <button 
                onClick={() => setActiveTab('coverLetters')}
                className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === 'coverLetters' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                <FileText size={18} /> Anschreiben <span className="bg-gray-100 px-2 py-0.5 rounded-full text-xs text-gray-600 ml-1">{coverLetters.length}</span>
            </button>
        </div>

        {/* Content Area */}
        {activeTab === 'resumes' && (
            <div className="animate-fadeIn">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800">Meine Lebensläufe</h2>
                    {resumes.length > 0 && (
                        <button onClick={onCreateResume} className="text-brand-600 hover:bg-brand-50 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1 transition">
                            <Plus size={16}/> Neu erstellen
                        </button>
                    )}
                </div>

                {resumes.length === 0 ? <EmptyState type="resumes" /> : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {resumes.map(resume => (
                            <DocumentCard 
                                key={resume.id}
                                title={resume.title}
                                subtitle={resume.personalInfo.jobTitle || 'Kein Titel'}
                                date={formatDate(resume.lastModified)}
                                type="resume"
                                onEdit={() => onEditResume(resume.id)}
                                onDuplicate={() => onDuplicateResume(resume)}
                                onDelete={() => onDeleteResume(resume.id)}
                            />
                        ))}
                    </div>
                )}
            </div>
        )}

        {activeTab === 'coverLetters' && (
             <div className="animate-fadeIn">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800">Meine Anschreiben</h2>
                    {coverLetters.length > 0 && (
                        <button onClick={onCreateCoverLetter} className="text-purple-600 hover:bg-purple-50 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1 transition">
                            <Plus size={16}/> Neu erstellen
                        </button>
                    )}
                </div>

                 {coverLetters.length === 0 ? <EmptyState type="coverLetters" /> : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {coverLetters.map(cl => (
                            <DocumentCard 
                                key={cl.id}
                                title={cl.title}
                                subtitle={cl.recipientCompany || 'Kein Empfänger'}
                                date={formatDate(cl.lastModified)}
                                type="coverLetter"
                                onEdit={() => onEditCoverLetter(cl.id)}
                                onDuplicate={() => onDuplicateCoverLetter(cl)}
                                onDelete={() => onDeleteCoverLetter(cl.id)}
                            />
                        ))}
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
};

// Reusable Card Component
const DocumentCard = ({ title, subtitle, date, type, onEdit, onDuplicate, onDelete }: any) => {
    return (
        <div className="group bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col">
            {/* Visual Preview Stub */}
            <div 
                onClick={onEdit}
                className={`h-32 w-full relative cursor-pointer flex items-center justify-center ${type === 'resume' ? 'bg-gradient-to-br from-blue-50 to-indigo-50' : 'bg-gradient-to-br from-purple-50 to-pink-50'}`}
            >
                {/* Simulated page content */}
                <div className="w-24 h-32 bg-white shadow-md rounded-t-md transform translate-y-4 scale-90 opacity-80 flex flex-col gap-2 p-2 items-start">
                    <div className="w-1/2 h-2 bg-gray-200 rounded-full"></div>
                    <div className="w-full h-1 bg-gray-100 rounded-full"></div>
                    <div className="w-full h-1 bg-gray-100 rounded-full"></div>
                    <div className="w-3/4 h-1 bg-gray-100 rounded-full"></div>
                </div>
                
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <span className="bg-white/90 text-gray-800 px-3 py-1 rounded-full text-xs font-bold shadow-sm">Öffnen</span>
                </div>
            </div>

            {/* Content */}
            <div className="p-5 flex flex-col flex-1">
                <div className="flex items-start justify-between mb-1">
                    <h3 className="font-bold text-gray-800 truncate pr-2" title={title}>{title}</h3>
                    <div className="relative group/menu">
                         <button className="text-gray-400 hover:text-gray-600"><MoreVertical size={16}/></button>
                         {/* Dropdown would go here, but for simplicity using inline actions for now or separate buttons */}
                    </div>
                </div>
                <p className="text-sm text-gray-500 mb-4 truncate">{subtitle}</p>
                
                <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-100">
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Clock size={12} /> {date}
                    </span>
                    <div className="flex items-center gap-1">
                         <button onClick={onDuplicate} className="p-1.5 text-gray-400 hover:bg-gray-100 hover:text-blue-600 rounded transition" title="Duplizieren"><Copy size={14}/></button>
                         <button onClick={onDelete} className="p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 rounded transition" title="Löschen"><Trash2 size={14}/></button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Dashboard;