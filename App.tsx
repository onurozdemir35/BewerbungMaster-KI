
import React, { useState, useEffect, useRef } from 'react';
import { 
  INITIAL_RESUME, INITIAL_COVER_LETTER, 
  WEB_DEV_RESUME, WEB_DEV_COVER,
  ResumeData, CoverLetterData, TemplateType, DesignSettings 
} from './types';
import DocumentPreview from './components/DocumentPreview';
import { ResumeEditor, CoverLetterEditor } from './components/EditorForms';
import Dashboard from './components/Dashboard';
import { Layout, Briefcase, ChevronLeft, Download, FileDown, Eye, Minimize2, Edit3, Monitor, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { exportResumeToWord, exportCoverLetterToWord } from './services/wordExportService';
import { exportToPdf } from './services/pdfExportService';

const translations = {
    de: {
        dashboard: 'Dashboard',
        resume: 'Lebenslauf',
        coverLetter: 'Anschreiben',
        preview: 'Vorschau',
        editor: 'Bearbeiten',
        openEditor: 'Editor öffnen',
        word: 'Word',
        pdf: 'PDF',
    },
    en: {
        dashboard: 'Dashboard',
        resume: 'Resume',
        coverLetter: 'Cover Letter',
        preview: 'Preview',
        editor: 'Edit',
        openEditor: 'Open Editor',
        word: 'Word',
        pdf: 'PDF',
    }
};

const App: React.FC = () => {
  // --- State ---
  const [view, setView] = useState<'dashboard' | 'editor'>('dashboard');
  const [activeTab, setActiveTab] = useState<'resume' | 'cover-letter'>('resume');
  const [template, setTemplate] = useState<TemplateType>('modern');
  const [isPreviewFull, setIsPreviewFull] = useState(false);
  
  // Mobile View State: 'edit' or 'preview'
  const [mobileViewMode, setMobileViewMode] = useState<'edit' | 'preview'>('edit');
  
  // Editor Panel Visibility State
  const [isEditorPanelVisible, setIsEditorPanelVisible] = useState(true);
  const [editorWidth, setEditorWidth] = useState(500); 

  // Settings: Dark Mode & Language
  const [darkMode, setDarkMode] = useState(false);
  const [lang, setLang] = useState<'de'|'en'>('de');

  // Design State - Default: Black, Sans, Medium (German Standards)
  const [design, setDesign] = useState<DesignSettings>({
    color: '#000000', 
    font: 'sans',
    size: 'medium',
    photoShape: 'square'
  });

  const t = translations[lang];

  // Dark Mode Effect
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Data Loading - Include Defaults if empty
  const [resumes, setResumes] = useState<ResumeData[]>(() => {
    const saved = localStorage.getItem('bm_resumes');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const migrated = parsed.map((r: any) => {
           const customSections = r.customSections || [];
           const defaultOrder = ['summary', 'experience', 'education', ...customSections.map((s: any) => s.id), 'skills', 'languages'];
           return { ...r, customSections, sectionOrder: r.sectionOrder || defaultOrder };
        });
        return migrated.length > 0 ? migrated : [INITIAL_RESUME, WEB_DEV_RESUME];
      } catch (e) { return [INITIAL_RESUME, WEB_DEV_RESUME]; }
    }
    return [INITIAL_RESUME, WEB_DEV_RESUME];
  });
  
  const [coverLetters, setCoverLetters] = useState<CoverLetterData[]>(() => {
    const saved = localStorage.getItem('bm_cover_letters');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            return parsed.length > 0 ? parsed : [INITIAL_COVER_LETTER, WEB_DEV_COVER];
        } catch (e) { return [INITIAL_COVER_LETTER, WEB_DEV_COVER]; }
    }
    return [INITIAL_COVER_LETTER, WEB_DEV_COVER];
  });

  const [currentResumeId, setCurrentResumeId] = useState<string | null>(null);
  const [currentCoverLetterId, setCurrentCoverLetterId] = useState<string | null>(null);

  const activeResume = resumes.find(r => r.id === currentResumeId) || resumes[0];
  const activeCoverLetter = coverLetters.find(c => c.id === currentCoverLetterId) || coverLetters[0];

  useEffect(() => { localStorage.setItem('bm_resumes', JSON.stringify(resumes)); }, [resumes]);
  useEffect(() => { localStorage.setItem('bm_cover_letters', JSON.stringify(coverLetters)); }, [coverLetters]);

  // --- Handlers ---
  const handleCreateResume = () => {
    const newResume: ResumeData = { ...INITIAL_RESUME, id: Date.now().toString(), title: lang === 'de' ? 'Neuer Lebenslauf' : 'New Resume', lastModified: Date.now() };
    setResumes([newResume, ...resumes]); setCurrentResumeId(newResume.id); setActiveTab('resume'); setView('editor');
  };

  const handleCreateCoverLetter = () => {
    const newLetter: CoverLetterData = { ...INITIAL_COVER_LETTER, id: Date.now().toString(), title: lang === 'de' ? 'Neues Anschreiben' : 'New Cover Letter', lastModified: Date.now() };
    setCoverLetters([newLetter, ...coverLetters]); setCurrentCoverLetterId(newLetter.id); setActiveTab('cover-letter'); setView('editor');
  };

  const handleEditResume = (id: string) => { setCurrentResumeId(id); setActiveTab('resume'); setView('editor'); setMobileViewMode('edit'); setIsEditorPanelVisible(true); };
  const handleEditCoverLetter = (id: string) => { setCurrentCoverLetterId(id); setActiveTab('cover-letter'); setView('editor'); setMobileViewMode('edit'); setIsEditorPanelVisible(true); };
  const handleDeleteResume = (id: string) => { if (confirm('Wirklich löschen?')) setResumes(resumes.filter(r => r.id !== id)); };
  const handleDeleteCoverLetter = (id: string) => { if (confirm('Wirklich löschen?')) setCoverLetters(coverLetters.filter(c => c.id !== id)); };
  const handleDuplicateResume = (r: ResumeData) => setResumes([{...r, id: Date.now().toString(), title: r.title + ' (Kopie)'}, ...resumes]);
  const handleDuplicateCoverLetter = (c: CoverLetterData) => setCoverLetters([{...c, id: Date.now().toString(), title: c.title + ' (Kopie)'}, ...coverLetters]);

  const updateResume = (data: ResumeData) => setResumes(resumes.map(r => r.id === data.id ? {...data, lastModified: Date.now()} : r));
  const updateCoverLetter = (data: CoverLetterData) => setCoverLetters(coverLetters.map(c => c.id === data.id ? {...data, lastModified: Date.now()} : c));

  const handlePhotoUpload = (file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
          const result = reader.result as string;
          if (activeTab === 'resume' && activeResume) {
             const updated = { ...activeResume, personalInfo: { ...activeResume.personalInfo, photoUrl: result } };
             updateResume(updated);
          } else if (activeTab === 'cover-letter' && activeCoverLetter) {
             const updated = { ...activeCoverLetter, senderInfo: { ...activeCoverLetter.senderInfo, photoUrl: result } };
             updateCoverLetter(updated);
          }
      };
      reader.readAsDataURL(file);
  };

  const handleDownloadPDF = () => {
    // Determine filename
    const title = activeTab === 'resume' 
        ? (activeResume ? activeResume.title : 'Lebenslauf') 
        : (activeCoverLetter ? activeCoverLetter.title : 'Anschreiben');
    
    // Call Service
    exportToPdf('document-preview-target', title.replace(/[^a-z0-9]/gi, '_'));
  };

  const handleWordDownload = () => {
    if (activeTab === 'resume' && activeResume) {
        exportResumeToWord(activeResume);
    } else if (activeTab === 'cover-letter' && activeCoverLetter) {
        exportCoverLetterToWord(activeCoverLetter);
    }
  };

  // --- Resizing Logic ---
  const resizingRef = useRef(false);
  const handleMouseDown = (e: React.MouseEvent) => { resizingRef.current = true; document.body.style.cursor = 'col-resize'; };
  const handleMouseMove = (e: MouseEvent) => { if (resizingRef.current) setEditorWidth(Math.max(300, Math.min(window.innerWidth - 300, e.clientX))); };
  const handleMouseUp = () => { resizingRef.current = false; document.body.style.cursor = 'default'; };

  useEffect(() => {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
          window.removeEventListener('mousemove', handleMouseMove);
          window.removeEventListener('mouseup', handleMouseUp);
      }
  }, []);

  // --- Render ---
  if (view === 'dashboard') {
    return (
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
        onResetData={() => {setResumes([INITIAL_RESUME]); setCoverLetters([INITIAL_COVER_LETTER]);}} 
        onImportData={(d) => { if(d.resumes) setResumes(d.resumes); if(d.coverLetters) setCoverLetters(d.coverLetters); }} 
        lang={lang}
        setLang={setLang}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />
    );
  }

  const hasData = activeTab === 'resume' ? !!activeResume : !!activeCoverLetter;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-100 dark:bg-slate-900 text-gray-800 dark:text-slate-200 transition-colors">
      
      {/* Top Bar */}
      <header className={`bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 z-20 flex flex-col md:flex-row md:h-16 h-auto no-print ${isPreviewFull ? 'hidden' : 'block'}`}>
        <div className="flex items-center justify-between px-4 h-14 md:h-full w-full">
             <div className="flex items-center gap-4">
              <button onClick={() => setView('dashboard')} className="flex items-center gap-1 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white transition text-sm font-medium"><ChevronLeft size={18} /> <span className="hidden sm:inline">{t.dashboard}</span></button>
              <div className="h-6 w-px bg-gray-300 dark:bg-slate-600 hidden md:block"></div>
              
              {/* Toggle Editor Panel Button */}
              <button onClick={() => setIsEditorPanelVisible(!isEditorPanelVisible)} className="p-2 rounded text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700" title={isEditorPanelVisible ? "Menü einklappen" : "Menü ausklappen"}>
                  {isEditorPanelVisible ? <PanelLeftClose size={18}/> : <PanelLeftOpen size={18}/>}
              </button>

              <div className="hidden md:block font-semibold text-gray-700 dark:text-gray-300 truncate w-32">{hasData ? (activeTab === 'resume' ? activeResume.title : activeCoverLetter.title) : ''}</div>
            </div>
             <div className="flex bg-gray-100 dark:bg-slate-700 p-1 rounded-lg ml-auto mr-4 md:mr-0">
              <button onClick={() => { if (!currentResumeId && resumes.length) setCurrentResumeId(resumes[0].id); setActiveTab('resume'); }} className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${activeTab === 'resume' ? 'bg-white shadow-sm text-brand-600 dark:bg-slate-600 dark:text-brand-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'}`}>{t.resume}</button>
              <button onClick={() => { if (!currentCoverLetterId && coverLetters.length) setCurrentCoverLetterId(coverLetters[0].id); setActiveTab('cover-letter'); }} className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${activeTab === 'cover-letter' ? 'bg-white shadow-sm text-brand-600 dark:bg-slate-600 dark:text-brand-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'}`}>{t.coverLetter}</button>
            </div>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-2 ml-4 min-w-fit">
                <button onClick={() => setIsPreviewFull(true)} className="p-2 text-gray-500 hover:text-brand-600 dark:text-gray-400 dark:hover:text-brand-400" title={t.preview}><Eye size={20}/></button>
                <button onClick={handleWordDownload} className="flex items-center gap-2 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-200 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"><FileDown size={16} /> <span className="hidden lg:inline">{t.word}</span></button>
                <button onClick={handleDownloadPDF} className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium shadow-sm"><Download size={16} /> <span className="hidden lg:inline">{t.pdf}</span></button>
            </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden relative">
        
        {/* Left Panel: Editor (Resizable, Responsive) */}
        {!isPreviewFull && (
          <>
            <div 
              style={{ width: window.innerWidth < 768 ? '100%' : (isEditorPanelVisible ? editorWidth : 0), opacity: isEditorPanelVisible ? 1 : 0, padding: isEditorPanelVisible ? undefined : 0 }} 
              className={`bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 overflow-y-auto z-10 flex flex-col flex-shrink-0 editor-panel transition-all duration-300 ease-in-out ${mobileViewMode === 'preview' ? 'hidden md:flex' : 'flex'}`}
            >
              <div className={`p-6 pb-32 md:pb-6 transition-opacity duration-200 ${isEditorPanelVisible ? 'opacity-100' : 'opacity-0 hidden'}`}>
                {activeTab === 'resume' ? (
                    activeResume ? (
                        <ResumeEditor 
                            data={activeResume} 
                            onChange={updateResume} 
                            lang={lang} 
                            design={design}
                            setDesign={setDesign}
                            template={template}
                            setTemplate={setTemplate}
                        />
                    ) : null
                ) : (
                    activeCoverLetter ? (
                        <CoverLetterEditor 
                            data={activeCoverLetter} 
                            resumeData={activeResume} 
                            onChange={updateCoverLetter} 
                            lang={lang}
                            design={design}
                            setDesign={setDesign}
                            template={template}
                            setTemplate={setTemplate}
                        />
                    ) : null
                )}
              </div>
            </div>
            
            {/* Resizer Handle (Hidden on Mobile or when collapsed) */}
            {isEditorPanelVisible && <div onMouseDown={handleMouseDown} className="hidden md:block w-1 bg-gray-200 dark:bg-slate-700 hover:bg-brand-400 dark:hover:bg-brand-500 cursor-col-resize z-20 flex-shrink-0 transition-colors" />}
          </>
        )}

        {/* Right Panel: Preview (Responsive) */}
        <div className={`flex-1 bg-zinc-200 dark:bg-zinc-900 overflow-y-auto relative print-container ${mobileViewMode === 'edit' && !isPreviewFull ? 'hidden md:block' : 'block'}`}>
          {isPreviewFull && (
              <button onClick={() => setIsPreviewFull(false)} className="fixed top-6 right-6 z-50 bg-white dark:bg-slate-800 shadow-lg p-3 rounded-full text-gray-800 dark:text-white hover:bg-gray-100 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-600 no-print flex items-center gap-2 font-medium">
                  <Minimize2 size={20}/> {t.openEditor}
              </button>
          )}
          
          <div className={`w-full min-h-full flex justify-center py-10 ${isPreviewFull ? 'items-start' : 'items-start'}`}>
            {/* Added ID for PDF Generation Target */}
            <div id="document-preview-target" className={`origin-top transition-transform duration-200 ease-in-out print-scale-reset w-fit ${isPreviewFull ? 'scale-100' : 'scale-[0.5] sm:scale-[0.6] md:scale-[0.7] lg:scale-[0.8] xl:scale-[0.9]'}`}>
               {hasData && <DocumentPreview type={activeTab} resumeData={activeResume} coverLetterData={activeCoverLetter} template={template} design={design} onPhotoUpload={handlePhotoUpload} isEditing={!isPreviewFull && mobileViewMode === 'edit'} />}
            </div>
          </div>
        </div>

        {/* MOBILE BOTTOM NAVIGATION */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700 p-2 flex justify-around items-center z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
            <button onClick={() => setMobileViewMode('edit')} className={`flex flex-col items-center gap-1 p-2 rounded-lg ${mobileViewMode === 'edit' ? 'text-brand-600 bg-brand-50 dark:bg-brand-900/30' : 'text-gray-500 dark:text-gray-400'}`}>
                <Edit3 size={20}/>
                <span className="text-xs font-medium">{t.editor}</span>
            </button>
            <div className="h-8 w-px bg-gray-200 dark:bg-slate-600"></div>
            <button onClick={() => setMobileViewMode('preview')} className={`flex flex-col items-center gap-1 p-2 rounded-lg ${mobileViewMode === 'preview' ? 'text-brand-600 bg-brand-50 dark:bg-brand-900/30' : 'text-gray-500 dark:text-gray-400'}`}>
                <Monitor size={20}/>
                <span className="text-xs font-medium">{t.preview}</span>
            </button>
            {mobileViewMode === 'preview' && (
                <>
                <div className="h-8 w-px bg-gray-200 dark:bg-slate-600"></div>
                <button onClick={handleDownloadPDF} className="flex flex-col items-center gap-1 p-2 rounded-lg text-brand-600">
                    <Download size={20}/>
                    <span className="text-xs font-medium">PDF</span>
                </button>
                </>
            )}
        </div>

      </main>
    </div>
  );
};

export default App;
