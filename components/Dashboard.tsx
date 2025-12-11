import React from 'react';
import { ResumeData, CoverLetterData } from '../types';
import { FileText, Plus, Trash2, Copy, Edit3, Clock, Briefcase } from 'lucide-react';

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
  
  const formatDate = (ts: number) => new Date(ts).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Meine Dokumente</h1>
        <p className="text-gray-500">Verwalten Sie Ihre Lebensläufe und Anschreiben.</p>
      </div>

      {/* Resumes Section */}
      <section className="mb-12">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2 text-gray-800">
            <Briefcase className="text-brand-600" /> Lebensläufe ({resumes.length})
          </h2>
          <button 
            onClick={onCreateResume}
            className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition"
          >
            <Plus size={16}/> Neu erstellen
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resumes.map(resume => (
            <div key={resume.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition group">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center text-brand-600">
                  <Briefcase size={20} />
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition flex gap-2">
                   <button onClick={() => onDuplicateResume(resume)} className="text-gray-400 hover:text-brand-600 p-1" title="Duplizieren">
                     <Copy size={16} />
                   </button>
                   <button onClick={() => onDeleteResume(resume.id)} className="text-gray-400 hover:text-red-600 p-1" title="Löschen">
                     <Trash2 size={16} />
                   </button>
                </div>
              </div>
              <h3 className="font-bold text-lg mb-1 truncate">{resume.title}</h3>
              <p className="text-sm text-gray-500 mb-6 flex items-center gap-1">
                <Clock size={12} /> Geändert am {formatDate(resume.lastModified)}
              </p>
              <button 
                onClick={() => onEditResume(resume.id)}
                className="w-full py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:border-brand-500 hover:text-brand-600 transition flex items-center justify-center gap-2"
              >
                <Edit3 size={16} /> Bearbeiten
              </button>
            </div>
          ))}
          
          {resumes.length === 0 && (
            <div 
              onClick={onCreateResume}
              className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:border-brand-500 hover:text-brand-500 transition min-h-[200px]"
            >
              <Plus size={40} className="mb-2" />
              <span className="font-medium">Ersten Lebenslauf erstellen</span>
            </div>
          )}
        </div>
      </section>

      {/* Cover Letters Section */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2 text-gray-800">
            <FileText className="text-purple-600" /> Anschreiben ({coverLetters.length})
          </h2>
          <button 
            onClick={onCreateCoverLetter}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition"
          >
            <Plus size={16}/> Neu erstellen
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {coverLetters.map(cl => (
            <div key={cl.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition group">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600">
                  <FileText size={20} />
                </div>
                 <div className="opacity-0 group-hover:opacity-100 transition flex gap-2">
                   <button onClick={() => onDuplicateCoverLetter(cl)} className="text-gray-400 hover:text-purple-600 p-1" title="Duplizieren">
                     <Copy size={16} />
                   </button>
                   <button onClick={() => onDeleteCoverLetter(cl.id)} className="text-gray-400 hover:text-red-600 p-1" title="Löschen">
                     <Trash2 size={16} />
                   </button>
                </div>
              </div>
              <h3 className="font-bold text-lg mb-1 truncate">{cl.title}</h3>
              <p className="text-sm text-gray-500 mb-6 flex items-center gap-1">
                <Clock size={12} /> Geändert am {formatDate(cl.lastModified)}
              </p>
              <button 
                onClick={() => onEditCoverLetter(cl.id)}
                className="w-full py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:border-purple-500 hover:text-purple-600 transition flex items-center justify-center gap-2"
              >
                <Edit3 size={16} /> Bearbeiten
              </button>
            </div>
          ))}
          {coverLetters.length === 0 && (
            <div 
              onClick={onCreateCoverLetter}
              className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:border-purple-500 hover:text-purple-500 transition min-h-[200px]"
            >
              <Plus size={40} className="mb-2" />
              <span className="font-medium">Erstes Anschreiben erstellen</span>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
