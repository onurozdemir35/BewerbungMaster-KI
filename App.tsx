
import React, { useState, useEffect } from 'react';
import { INITIAL_RESUME, INITIAL_COVER_LETTER, ResumeData, CoverLetterData, TemplateType, DesignSettings } from './types';
import DocumentPreview from './components/DocumentPreview';
import { ResumeEditor, CoverLetterEditor } from './components/EditorForms';
import Dashboard from './components/Dashboard';
import { Layout, FileText, Briefcase, ChevronLeft, Download, Save, FileDown, Eye, Edit2, Palette, Type, ZoomIn } from 'lucide-react';
import { exportResumeToWord, exportCoverLetterToWord } from './services/wordExportService';

const App: React.FC = () => {
  // --- State ---
  const [view, setView] = useState<'dashboard' | 'editor'>('dashboard');
  const [activeTab, setActiveTab] = useState<'resume' | 'cover-letter'>('resume');
  const [template, setTemplate] = useState<TemplateType>('modern');
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  
  // Design State
  const [design, setDesign] = useState<DesignSettings>({
    color: '#3b82f6', // Default Blue
    font: 'sans',
    size: 'medium'
  });

  // Storage with Schema Migration Logic
  const [resumes, setResumes] = useState<ResumeData[]>(() => {
    const saved = localStorage.getItem('bm_resumes');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Migration: Ensure customSections and sectionOrder exists on old data
        return parsed.map((r: any) => {
           const customSections = r.customSections || [];
           // Default order if missing
           const defaultOrder = ['summary', 'experience', 'education', ...customSections.map((s: any) => s.id), 'skills', 'languages'];
           
           return {
            ...r,
            customSections,
            sectionOrder: r.sectionOrder || defaultOrder
          };
        });
      } catch (e) {
        return [INITIAL_RESUME];
      }
    }
    return [INITIAL_RESUME];
  });
  
  const [coverLetters, setCoverLetters] = useState<CoverLetterData[]>(() => {
    const saved = localStorage.getItem('bm_cover_letters');
    return saved ? JSON.parse(saved) : [INITIAL_COVER_LETTER];
  });

  // Currently Active Documents
  const [currentResumeId, setCurrentResumeId] = useState<string | null>(null);
  const [currentCoverLetterId, setCurrentCoverLetterId] = useState<string | null>(null);

  // Computed active objects
  const activeResume = resumes.find(r => r.id === currentResumeId) || resumes[0];
  const activeCoverLetter = coverLetters.find(c => c.id === currentCoverLetterId) || coverLetters[0];

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('bm_resumes', JSON.stringify(resumes));
  }, [resumes]);

  useEffect(() => {
    localStorage.setItem('bm_cover_letters', JSON.stringify(coverLetters));
  }, [coverLetters]);

  // --- Handlers ---
  
  // Create / Delete / Duplicate
  const handleCreateResume = () => {
    const newResume: ResumeData = {
      ...INITIAL_RESUME,
      id: Date.now().toString(),
      title: 'Neuer Lebenslauf',
      lastModified: Date.now()
    };
    setResumes([newResume, ...resumes]);
    setCurrentResumeId(newResume.id);
    setActiveTab('resume');
    setView('editor');
    setShowMobilePreview(false);
  };

  const handleCreateCoverLetter = () => {
    const newLetter: CoverLetterData = {
      ...INITIAL_COVER_LETTER,
      id: Date.now().toString(),
      title: 'Neues Anschreiben',
      lastModified: Date.now()
    };
    setCoverLetters([newLetter, ...coverLetters]);
    setCurrentCoverLetterId(newLetter.id);
    setActiveTab('cover-letter');
    setView('editor');
    setShowMobilePreview(false);
  };

  const handleDeleteResume = (id: string) => {
    if (confirm('Möchten Sie diesen Lebenslauf wirklich löschen?')) {
      const remaining = resumes.filter(r => r.id !== id);
      setResumes(remaining);
      if (currentResumeId === id) setCurrentResumeId(null);
    }
  };

  const handleDeleteCoverLetter = (id: string) => {
    if (confirm('Möchten Sie dieses Anschreiben wirklich löschen?')) {
      const remaining = coverLetters.filter(c => c.id !== id);
      setCoverLetters(remaining);
      if (currentCoverLetterId === id) setCurrentCoverLetterId(null);
    }
  };

  const handleDuplicateResume = (resume: ResumeData) => {
    const copy = { 
      ...resume, 
      id: Date.now().toString(), 
      title: `${resume.title} (Kopie)`,
      lastModified: Date.now() 
    };
    setResumes([copy, ...resumes]);
  };

  const handleDuplicateCoverLetter = (cl: CoverLetterData) => {
    const copy = { 
      ...cl, 
      id: Date.now().toString(), 
      title: `${cl.title} (Kopie)`,
      lastModified: Date.now() 
    };
    setCoverLetters([copy, ...coverLetters]);
  };

  // Editing
  const handleEditResume = (id: string) => {
    setCurrentResumeId(id);
    setActiveTab('resume');
    setView('editor');
    setShowMobilePreview(false);
  };

  const handleEditCoverLetter = (id: string) => {
    setCurrentCoverLetterId(id);
    setActiveTab('cover-letter');
    setView('editor');
    setShowMobilePreview(false);
  };

  const updateResume = (data: ResumeData) => {
    const updated = { ...data, lastModified: Date.now() };
    setResumes(resumes.map(r => r.id === data.id ? updated : r));
  };

  const updateCoverLetter = (data: CoverLetterData) => {
    const updated = { ...data, lastModified: Date.now() };
    setCoverLetters(coverLetters.map(c => c.id === data.id ? updated : c));
  };

  const handlePrint = () => {
    window.print();
  };

  const handleWordDownload = async () => {
    if (activeTab === 'resume' && activeResume) {
        await exportResumeToWord(activeResume);
    } else if (activeTab === 'cover-letter' && activeCoverLetter) {
        await exportCoverLetterToWord(activeCoverLetter);
    } else {
        alert("Kein Dokument ausgewählt.");
    }
  };

  // --- Render ---

  if (view === 'dashboard') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 sticky top-0 z-10 shadow-sm">
           <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">BM</div>
            <span className="font-bold text-xl tracking-tight text-gray-900">BewerbungsMaster</span>
          </div>
        </header>
        <Dashboard 
          resumes={resumes}
          coverLetters={coverLetters}
          onCreateResume={handleCreateResume}
          onCreateCoverLetter={handleCreateCoverLetter}
          onEditResume={handleEditResume}
          onEditCoverLetter={handleEditCoverLetter}
          onDeleteResume={handleDeleteResume}
          onDeleteCoverLetter={handleDeleteCoverLetter}
          onDuplicateResume={handleDuplicateResume}
          onDuplicateCoverLetter={handleDuplicateCoverLetter}
        />
      </div>
    );
  }

  // Determine if we have data to show
  const hasData = activeTab === 'resume' ? !!activeResume : !!activeCoverLetter;
  
  // Available Colors
  const accentColors = [
    '#3b82f6', // Blue
    '#1e3a8a', // Navy
    '#10b981', // Green
    '#ef4444', // Red
    '#8b5cf6', // Purple
    '#1f2937', // Black
    '#14b8a6', // Teal
  ];

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-100 text-gray-800">
      
      {/* Top Bar - No Print */}
      <header className="bg-white border-b border-gray-200 z-10 no-print flex flex-col md:flex-row md:h-16 h-auto">
        
        {/* Row 1: Nav & Title */}
        <div className="flex items-center justify-between px-3 md:px-6 h-14 md:h-full border-b md:border-b-0 border-gray-100">
             <div className="flex items-center gap-2 md:gap-4">
              <button 
                onClick={() => setView('dashboard')}
                className="flex items-center gap-1 text-gray-500 hover:text-gray-800 transition text-sm font-medium"
              >
                <ChevronLeft size={18} /> <span className="hidden sm:inline">Back</span>
              </button>
              <div className="h-6 w-px bg-gray-300 hidden md:block"></div>
              <div className="hidden md:block font-semibold text-gray-700 truncate max-w-[150px] lg:max-w-[200px]">
                {hasData ? (activeTab === 'resume' ? activeResume.title : activeCoverLetter.title) : 'New Doc'}
              </div>
            </div>

            {/* Tab Switcher - Mobile Right */}
             <div className="flex bg-gray-100 p-1 rounded-lg ml-auto md:ml-0 md:mx-4">
              <button 
                onClick={() => {
                  if (!currentResumeId && resumes.length > 0) setCurrentResumeId(resumes[0].id);
                  setActiveTab('resume');
                }}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${activeTab === 'resume' ? 'bg-white shadow-sm text-brand-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Resume
              </button>
              <button 
                onClick={() => {
                  if (!currentCoverLetterId && coverLetters.length > 0) setCurrentCoverLetterId(coverLetters[0].id);
                  setActiveTab('cover-letter');
                }}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${activeTab === 'cover-letter' ? 'bg-white shadow-sm text-brand-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Cover
              </button>
            </div>
        </div>

        {/* Row 2: Design Toolbar (Scrollable on mobile) */}
        <div className="flex-1 overflow-x-auto flex items-center px-3 md:px-6 h-14 md:h-full gap-4 md:gap-6 bg-gray-50 md:bg-white no-scrollbar">
            
            {/* Template Select */}
             <div className="flex items-center gap-2 min-w-fit">
               <Layout size={16} className="text-gray-400"/>
               <select 
                 value={template} 
                 onChange={(e) => setTemplate(e.target.value as TemplateType)}
                 className="bg-transparent text-sm font-medium text-gray-700 focus:outline-none cursor-pointer border-b border-transparent hover:border-gray-300"
               >
                 <option value="modern">Modern</option>
                 <option value="classic">Classic</option>
                 <option value="minimalist">Minimalist</option>
                 <option value="professional">Professional</option>
                 <option value="creative">Creative</option>
                 <option value="executive">Executive</option>
               </select>
            </div>

            <div className="h-6 w-px bg-gray-300 flex-shrink-0"></div>

            {/* Font Select */}
            <div className="flex items-center gap-2 min-w-fit">
                <Type size={16} className="text-gray-400"/>
                <select 
                    value={design.font} 
                    onChange={(e) => setDesign({...design, font: e.target.value as any})}
                    className="bg-transparent text-sm font-medium text-gray-700 focus:outline-none cursor-pointer border-b border-transparent hover:border-gray-300"
                >
                    <option value="sans">Sans Serif</option>
                    <option value="serif">Serif</option>
                    <option value="mono">Mono</option>
                </select>
            </div>

             {/* Size Select */}
            <div className="flex items-center gap-2 min-w-fit">
                <ZoomIn size={16} className="text-gray-400"/>
                <select 
                    value={design.size} 
                    onChange={(e) => setDesign({...design, size: e.target.value as any})}
                    className="bg-transparent text-sm font-medium text-gray-700 focus:outline-none cursor-pointer border-b border-transparent hover:border-gray-300"
                >
                    <option value="small">S (Compact)</option>
                    <option value="medium">M (Standard)</option>
                    <option value="large">L (Large)</option>
                </select>
            </div>

            <div className="h-6 w-px bg-gray-300 flex-shrink-0"></div>

            {/* Color Picker */}
            <div className="flex items-center gap-2 min-w-fit">
                <Palette size={16} className="text-gray-400"/>
                <div className="flex gap-1">
                    {accentColors.map(c => (
                        <button
                            key={c}
                            onClick={() => setDesign({...design, color: c})}
                            className={`w-5 h-5 rounded-full border border-gray-200 transition-transform hover:scale-110 ${design.color === c ? 'ring-2 ring-offset-1 ring-gray-400' : ''}`}
                            style={{ backgroundColor: c }}
                        />
                    ))}
                </div>
            </div>

            {/* Actions (Right aligned on desktop) */}
            <div className="flex items-center gap-2 ml-auto min-w-fit">
                {/* Mobile Preview Toggle */}
                <button
                    onClick={() => setShowMobilePreview(!showMobilePreview)}
                    className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                    {showMobilePreview ? <Edit2 size={20} /> : <Eye size={20} />}
                </button>

                 {hasData && (
                    <>
                    <button 
                        onClick={handleWordDownload}
                        className="hidden sm:flex items-center gap-2 bg-white text-gray-700 border border-gray-300 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors hover:bg-gray-50"
                        title="Download Word File"
                    >
                        <FileDown size={16} /> <span className="hidden lg:inline">Word</span>
                    </button>
                    <button 
                        onClick={handlePrint}
                        className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-3 md:px-4 py-1.5 rounded-lg text-sm font-medium transition-colors shadow-sm"
                        title="Print or Save as PDF"
                    >
                        <Download size={16} /> <span className="hidden lg:inline">PDF</span>
                    </button>
                    </>
                )}
            </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden relative">
        
        {/* Left Panel: Editor */}
        <div className={`
          w-full md:w-[450px] lg:w-[500px] bg-white border-r border-gray-200 overflow-y-auto no-print z-0 flex flex-col transition-all
          ${showMobilePreview ? 'hidden md:flex' : 'flex'}
        `}>
          <div className="p-6 pb-24 md:pb-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">
                {activeTab === 'resume' ? 'Editor: Resume' : 'Editor: Cover Letter'}
              </h2>
              {hasData && (
                <span className="text-xs text-green-600 flex items-center gap-1 font-medium bg-green-50 px-2 py-1 rounded">
                  <Save size={12}/> Auto-saved
                </span>
              )}
            </div>
            
            {activeTab === 'resume' ? (
              activeResume ? (
                 <ResumeEditor data={activeResume} onChange={updateResume} />
              ) : <div className="p-8 text-center text-gray-500 border-2 border-dashed border-gray-200 rounded-lg">Please create or select a resume from Dashboard.</div>
            ) : (
              activeCoverLetter ? (
                <CoverLetterEditor 
                  data={activeCoverLetter} 
                  resumeData={activeResume} 
                  onChange={updateCoverLetter} 
                />
              ) : <div className="p-8 text-center text-gray-500 border-2 border-dashed border-gray-200 rounded-lg">Please create or select a cover letter from Dashboard.</div>
            )}
          </div>
        </div>

        {/* Right Panel: Preview */}
        <div className={`
          flex-1 bg-gray-100 overflow-y-auto p-4 md:p-8 items-start justify-center print-container
          ${showMobilePreview ? 'flex' : 'hidden md:flex'}
        `}>
          {hasData ? (
             // Scale wrapper to fit the page view on smaller screens
             <div className="origin-top scale-[0.4] sm:scale-[0.5] md:scale-[0.6] lg:scale-[0.75] xl:scale-[0.85] 2xl:scale-100 transition-transform duration-200 ease-in-out print-scale-reset w-fit mx-auto">
               <DocumentPreview 
                 type={activeTab} 
                 resumeData={activeResume} 
                 coverLetterData={activeCoverLetter} 
                 template={template} 
                 design={design}
               />
             </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 w-full">
               <FileText size={64} className="mb-4 opacity-20"/>
               <p>No document selected</p>
            </div>
          )}
        </div>

        {/* Mobile Floating Action Button for Word Download when in preview mode */}
        {showMobilePreview && hasData && (
           <button 
             onClick={handleWordDownload}
             className="md:hidden absolute bottom-6 right-6 bg-white text-brand-600 p-4 rounded-full shadow-lg border border-gray-200 z-20"
             title="Download Word"
           >
             <FileDown size={24} />
           </button>
        )}

      </main>

       {/* Print Styles for clean PDF export */}
      <style>{`
        @media print {
          .print-scale-reset {
            transform: scale(1) !important;
          }
        }
        /* Hide scrollbar for toolbar */
        .no-scrollbar::-webkit-scrollbar {
            display: none;
        }
        .no-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default App;
