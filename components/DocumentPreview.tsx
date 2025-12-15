
import React, { useRef } from 'react';
import { ResumeData, CoverLetterData, TemplateType, DesignSettings, ApplicationFolder } from '../types';
import { Mail, Phone, MapPin, Globe, Camera, Paperclip, File, Linkedin, Calendar, Briefcase, GraduationCap, Award, Languages } from 'lucide-react';

interface Props {
  type: 'resume' | 'cover-letter' | 'folder';
  resumeData?: ResumeData;
  coverLetterData?: CoverLetterData;
  folderData?: ApplicationFolder;
  template: TemplateType;
  design: DesignSettings;
  onPhotoUpload?: (file: File) => void;
  isEditing?: boolean; 
}

const DocumentPreview: React.FC<Props> = ({ type, resumeData, coverLetterData, folderData, template, design, onPhotoUpload, isEditing = true }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- FOLDER RENDERER ---
  if (type === 'folder' && folderData) {
      return (
          <div className="document-viewer" style={{ paddingTop: 0, paddingBottom: 0, background: 'transparent' }}>
              {/* PAGE 1: COVER LETTER */}
              {coverLetterData && (
                 <div className="A4-page relative mb-8 print:mb-0">
                     <DocumentPreview type="cover-letter" coverLetterData={coverLetterData} template={template} design={design} isEditing={false} />
                 </div>
              )}
              {/* PAGE 2: RESUME */}
              {resumeData && (
                 <div className="A4-page relative mb-8 print:mb-0">
                     <DocumentPreview type="resume" resumeData={resumeData} template={template} design={design} isEditing={false} />
                 </div>
              )}
              {/* PAGE 3: ATTACHMENTS */}
              {folderData.attachments && folderData.attachments.length > 0 && (
                  <div className={`A4-page relative bg-white p-[15mm] ${design.font === 'serif' ? 'font-serif' : 'font-sans'}`}>
                      <h2 className="text-xl font-bold uppercase mb-6 border-b-2 pb-2" style={{ borderColor: design.color, color: design.color }}>Anlagenverzeichnis</h2>
                      <div className="space-y-3">
                          {folderData.attachments.map((file, idx) => (
                              <div key={idx} className="flex items-center gap-4 p-3 border border-gray-200 rounded-lg">
                                  <div className="bg-gray-100 p-2 rounded text-gray-600"><File size={20} /></div>
                                  <div><p className="font-bold text-md text-gray-800">{file.name}</p><p className="text-xs text-gray-500">{file.size} • {file.type}</p></div>
                              </div>
                          ))}
                      </div>
                  </div>
              )}
          </div>
      );
  }

  if (type === 'resume' && !resumeData) return null;
  if (type === 'cover-letter' && !coverLetterData) return null;

  const rData = resumeData as ResumeData;
  const clData = coverLetterData as CoverLetterData;
  const pInfo = type === 'resume' ? rData.personalInfo : clData.senderInfo;
  const showPhoto = type === 'resume' && (!!pInfo.photoUrl || isEditing);

  // CSS VARS & FONTS
  const getFontClass = () => {
      switch(design.font) {
          case 'serif': return 'font-serif';
          case 'mono': return 'font-mono';
          case 'roboto': return 'font-roboto';
          case 'lato': return 'font-lato';
          case 'opensans': return 'font-opensans';
          case 'robotoslab': return 'font-robotoslab';
          default: return 'font-sans';
      }
  };
  const fontClass = getFontClass();

  // SCALING
  const getRootFontSize = () => {
      switch(design.size) {
          case 'xs': return 'text-[10px] leading-[1.3]';
          case 'small': return 'text-[11px] leading-[1.4]';
          case 'medium': return 'text-[12px] leading-[1.5]'; 
          case 'large': return 'text-[13px] leading-[1.5]';
          case 'xl': return 'text-[14px] leading-[1.6]';
          default: return 'text-[12px] leading-[1.5]';
      }
  };
  const rootFontSize = getRootFontSize();
  
  const themeStyle = { '--theme-color': design.color } as React.CSSProperties;
  
  // UPDATED PADDING
  const contentPadding = "px-[15mm] py-[15mm]"; 

  // PHOTO HANDLING
  const handlePhotoClick = (e: React.MouseEvent) => { e.stopPropagation(); if(fileInputRef.current) fileInputRef.current.click(); };
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files?.[0] && onPhotoUpload) { onPhotoUpload(e.target.files[0]); e.target.value = ''; } };
  const getPhotoStyle = (customSize?: string) => {
    const shapeClass = design.photoShape === 'circle' ? 'rounded-full' : design.photoShape === 'rounded' ? 'rounded-lg' : 'rounded-sm';
    const posX = pInfo.photoPosX ?? 50;
    const posY = pInfo.photoPosY ?? 50;
    const overlay = isEditing ? (
            <div className={`absolute inset-0 flex items-center justify-center transition-opacity z-20 cursor-pointer ${pInfo.photoUrl ? 'bg-black/40 opacity-0 group-hover:opacity-100' : 'bg-gray-100 opacity-100 border-2 border-dashed border-gray-300'}`} onClick={handlePhotoClick}>
                <Camera className={pInfo.photoUrl ? "text-white" : "text-gray-400"} size={20} /><input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
            </div>
    ) : null;
    return {
        containerClass: `relative overflow-hidden shadow-sm border-[3px] border-white ${shapeClass} bg-white group shrink-0`,
        imgStyle: { objectPosition: `${posX}% ${posY}%`, transform: `scale(${pInfo.photoScale || 1})`, width: '100%', height: '100%', objectFit: 'cover' as const, display: pInfo.photoUrl ? 'block' : 'none' },
        overlay
    };
  };

  const getSectionTitle = (id: string, customTitle?: string) => {
      switch(id) {
          case 'experience': return 'Beruflicher Werdegang';
          case 'education': return 'Ausbildung';
          case 'skills': return 'Kenntnisse & Fähigkeiten';
          case 'languages': return 'Sprachen';
          case 'summary': return 'Profil';
          default: return customTitle || id;
      }
  };

  // --- RESUME TEMPLATES ---
  // NOTE: Enforcing text-slate-800 or similar to prevent dark mode inheritance on the paper.

  // 1. MODERN
  const ModernResume = () => {
    const photo = getPhotoStyle();
    return (
    <div className={`flex flex-col h-full text-slate-800`}>
        <header className={`bg-gray-50 ${contentPadding} pb-4 border-b-2 break-inside-avoid`} style={{ borderColor: 'var(--theme-color)' }}>
            <div className="flex justify-between items-start gap-4">
                <div className="flex-1 pt-1">
                    <h1 className="text-[2em] font-bold uppercase mb-0.5 leading-tight text-slate-900" style={{ color: 'var(--theme-color)' }}>{rData.personalInfo.fullName}</h1>
                    <p className="text-[1em] text-gray-700 uppercase tracking-widest font-medium">{rData.personalInfo.jobTitle}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[0.85em] text-gray-600">
                        <div className="flex items-center gap-1.5"><Mail size="1em" className="text-[var(--theme-color)]"/> {rData.personalInfo.email}</div>
                        <div className="flex items-center gap-1.5"><Phone size="1em" className="text-[var(--theme-color)]"/> {rData.personalInfo.phone}</div>
                        <div className="flex items-center gap-1.5"><MapPin size="1em" className="text-[var(--theme-color)]"/> {rData.personalInfo.address}</div>
                    </div>
                </div>
                {/* Photo: Increased negative margin to -mt-6 to move higher */}
                {showPhoto && <div className={`w-28 h-36 ${photo.containerClass} -mt-6`}>{pInfo.photoUrl && <img src={pInfo.photoUrl} style={photo.imgStyle}/>}{photo.overlay}</div>}
            </div>
        </header>
        <div className={`${contentPadding} pt-4 flex-1`}>
             <ResumeSections titleStyle={{ color: 'var(--theme-color)', borderBottom: '1px solid var(--theme-color)', paddingBottom: '0.2rem', marginBottom: '0.6rem' }} layout="standard" />
        </div>
    </div>
  )};

  // 2. CLASSIC
  const ClassicResume = () => {
    const photo = getPhotoStyle();
    return (
    <div className={`h-full text-gray-900 ${contentPadding}`}>
        <header className="border-b-2 border-gray-800 pb-3 mb-4 flex justify-between items-start gap-6 break-inside-avoid">
             <div className="flex-1">
                <h1 className="text-[1.8em] font-bold uppercase tracking-wider mb-0.5" style={{ color: 'var(--theme-color)' }}>{rData.personalInfo.fullName}</h1>
                <p className="text-[1em] text-gray-700 mb-1.5 font-serif italic">{rData.personalInfo.jobTitle}</p>
                <div className="flex flex-col gap-0 text-gray-700 text-[0.9em]">
                    <span>{rData.personalInfo.address}</span>
                    <span>{rData.personalInfo.email} • {rData.personalInfo.phone}</span>
                </div>
             </div>
            {/* Photo: Increased negative margin to -mt-6 */}
            {showPhoto && <div className={`w-32 h-40 ${photo.containerClass} -mt-6`}>{pInfo.photoUrl && <img src={pInfo.photoUrl} style={photo.imgStyle}/>}{photo.overlay}</div>}
        </header>
         <ResumeSections titleStyle={{ borderBottom: '1px solid #e5e7eb', paddingBottom: '0.25rem', marginBottom: '0.5rem', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.1em' }} layout="standard" />
    </div>
  )};

  // 3. MINIMALIST
  const MinimalistResume = () => {
    const photo = getPhotoStyle();
    return (
     <div className={`h-full text-gray-800 ${contentPadding}`}>
        <div className="flex justify-between items-start border-b border-gray-900 pb-4 mb-6 gap-6 break-inside-avoid">
            <div className="flex-1">
                 <h1 className="text-[2em] font-light uppercase tracking-[0.15em] mb-0.5 text-slate-900">{rData.personalInfo.fullName}</h1>
                 <p className="text-gray-500 uppercase tracking-widest text-[0.85em] font-medium">{rData.personalInfo.jobTitle}</p>
                 <div className="text-[0.8em] text-gray-400 uppercase tracking-wider leading-relaxed mt-2 font-mono">
                    <span>{rData.personalInfo.email} • {rData.personalInfo.phone} • {rData.personalInfo.address}</span>
                 </div>
            </div>
             {/* Photo: Increased negative margin to -mt-6 */}
             {showPhoto && <div className={`w-28 h-28 flex-shrink-0 ${photo.containerClass} -mt-6`}>{pInfo.photoUrl && <img src={pInfo.photoUrl} style={photo.imgStyle}/>}{photo.overlay}</div>}
        </div>
        <div className="grid grid-cols-[1fr_3fr] gap-6">
             <div className="space-y-5">
                 {rData.skills.length > 0 && (<section className="break-inside-avoid"><h3 className="font-bold uppercase text-[0.8em] tracking-widest mb-2 border-b border-gray-200 pb-1 text-slate-800">Skills</h3><ul className="space-y-1 text-[0.9em]">{rData.skills.map(s => <li key={s.id} className="text-gray-700">{s.name}</li>)}</ul></section>)}
                 {rData.languages.length > 0 && (<section className="break-inside-avoid"><h3 className="font-bold uppercase text-[0.8em] tracking-widest mb-2 border-b border-gray-200 pb-1 text-slate-800">Sprachen</h3><ul className="space-y-1 text-[0.9em]">{rData.languages.map(l => <li key={l.id} className="text-gray-700">{l.name} <span className="text-gray-400 text-[0.85em] ml-1">{l.level}</span></li>)}</ul></section>)}
             </div>
             <div><ResumeSections layout="clean" exclude={['skills','languages']} /></div>
        </div>
     </div>
  )};

  // 4. PROFESSIONAL
  const ProfessionalResume = () => {
      const photo = getPhotoStyle();
      return (
        <div className="h-full flex flex-col text-slate-800">
            <header className="bg-slate-800 text-white p-6 flex items-center justify-between break-inside-avoid">
                <div>
                    <h1 className="text-[2.2em] font-bold uppercase">{rData.personalInfo.fullName}</h1>
                    <p className="text-[1.1em] text-slate-300 font-light mt-0.5">{rData.personalInfo.jobTitle}</p>
                </div>
                 {/* Photo: -mt-2 is sufficient here as it is inside a padded container */}
                 {showPhoto && <div className={`w-28 h-28 rounded-full border-4 border-slate-700 ${photo.containerClass}`}>{pInfo.photoUrl && <img src={pInfo.photoUrl} style={photo.imgStyle}/>}{photo.overlay}</div>}
            </header>
            <div className={`${contentPadding} bg-white flex-1 grid grid-cols-[2fr_1fr] gap-6`}>
                 <div className="border-r border-gray-100 pr-5"><ResumeSections layout="standard" exclude={['skills','languages']} titleStyle={{ color: 'var(--theme-color)', textTransform: 'uppercase', fontWeight: 'bold', paddingBottom: '0.2rem', marginBottom: '0.5rem', borderBottom: '1px solid #e5e7eb' }} /></div>
                 <div className="space-y-5">
                    <div className="text-[0.85em] space-y-1.5 text-gray-600 mb-6 break-inside-avoid">
                        <div className="flex items-center gap-2"><Mail size="1em"/> {rData.personalInfo.email}</div>
                        <div className="flex items-center gap-2"><Phone size="1em"/> {rData.personalInfo.phone}</div>
                        <div className="flex items-center gap-2"><MapPin size="1em"/> {rData.personalInfo.address}</div>
                    </div>
                    {rData.skills.length > 0 && <section className="break-inside-avoid"><h3 className="text-[0.95em] font-bold uppercase mb-2 text-slate-800">Kenntnisse</h3><div className="flex flex-wrap gap-1.5">{rData.skills.map(s => <span key={s.id} className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-[0.85em]">{s.name}</span>)}</div></section>}
                    {rData.languages.length > 0 && <section className="break-inside-avoid"><h3 className="text-[0.95em] font-bold uppercase mb-2 text-slate-800">Sprachen</h3><ul className="space-y-0.5">{rData.languages.map(l => <li key={l.id} className="flex justify-between text-[0.85em]"><span>{l.name}</span><span className="text-gray-500">{l.level}</span></li>)}</ul></section>}
                 </div>
            </div>
        </div>
      )
  };

  // 5. CREATIVE
  const CreativeResume = () => {
      const photo = getPhotoStyle();
      return (
          <div className={`h-full ${contentPadding} bg-white text-slate-800`}>
              <div className="flex gap-6 mb-6 break-inside-avoid">
                   {/* Photo: -mt-4 */}
                   {showPhoto && <div className={`w-36 h-36 ${photo.containerClass} rounded-xl shadow-lg rotate-2 -mt-4`}>{pInfo.photoUrl && <img src={pInfo.photoUrl} style={photo.imgStyle}/>}{photo.overlay}</div>}
                   <div className="flex-1 pt-1">
                       <h1 className="text-[2.8em] font-black leading-none" style={{ color: 'var(--theme-color)' }}>{rData.personalInfo.fullName}</h1>
                       <div className="h-1.5 w-16 bg-black mt-1.5 mb-1.5"></div>
                       <p className="text-[1.1em] font-bold text-gray-800 uppercase tracking-widest">{rData.personalInfo.jobTitle}</p>
                   </div>
              </div>
              <div className="grid grid-cols-2 gap-8">
                   <div>
                       <div className="mb-5 text-[0.85em] font-mono border-l-4 pl-3 border-gray-200 break-inside-avoid">
                           <p>{rData.personalInfo.email}</p>
                           <p>{rData.personalInfo.phone}</p>
                           <p>{rData.personalInfo.address}</p>
                       </div>
                       <ResumeSections layout="clean" exclude={['education','languages','skills']} titleStyle={{ fontSize: '1.1em', fontWeight: '900', marginBottom: '0.75rem', color: 'black' }} />
                   </div>
                   <div>
                       <ResumeSections layout="clean" include={['education','skills','languages']} titleStyle={{ fontSize: '1.1em', fontWeight: '900', marginBottom: '0.75rem', color: 'black' }} />
                   </div>
              </div>
          </div>
      )
  };

  // 6. EXECUTIVE
  const ExecutiveResume = () => {
    return <ClassicResume /> 
  };

  // 7. ELEGANT (New)
  const ElegantResume = () => {
      const photo = getPhotoStyle();
      return (
          <div className={`h-full ${contentPadding} flex flex-col items-center text-center text-slate-800`}>
               <header className="mb-6 w-full border-b border-gray-300 pb-5 break-inside-avoid">
                   <h1 className="text-[2.2em] font-serif italic mb-1" style={{ color: 'var(--theme-color)' }}>{rData.personalInfo.fullName}</h1>
                   <p className="text-[0.9em] uppercase tracking-[0.2em] text-gray-500 mb-3">{rData.personalInfo.jobTitle}</p>
                   <div className="flex justify-center gap-5 text-[0.85em] text-gray-600 font-serif italic">
                       <span>{rData.personalInfo.address}</span>
                       <span>{rData.personalInfo.email}</span>
                       <span>{rData.personalInfo.phone}</span>
                   </div>
                   {/* Photo: -mt-8 */}
                   {showPhoto && <div className={`w-36 h-36 mx-auto -mt-8 rounded-full border-4 border-white shadow-md ${photo.containerClass}`}>{pInfo.photoUrl && <img src={pInfo.photoUrl} style={photo.imgStyle}/>}{photo.overlay}</div>}
               </header>
               <div className="w-full text-left">
                   <ResumeSections layout="centered-headers" titleStyle={{ textAlign: 'center', fontStyle: 'italic', borderBottom: '1px solid #ddd', paddingBottom: '0.25rem', marginBottom: '1rem', fontFamily: 'serif', fontSize: '1.1em' }} />
               </div>
          </div>
      )
  };

  // 8. TECH (New)
  const TechResume = () => {
      const photo = getPhotoStyle();
      return (
          <div className="h-full flex text-slate-800">
               <aside className="w-[30%] bg-slate-900 text-white p-5 flex flex-col min-h-full print:bg-slate-900 print:text-white print-color-adjust-exact">
                   <div className="break-inside-avoid">
                       {/* Photo: -mt-2 inside panel */}
                       {showPhoto && <div className={`w-36 h-36 mx-auto mb-5 rounded-xl border-2 border-slate-700 ${photo.containerClass} -mt-2`}>{pInfo.photoUrl && <img src={pInfo.photoUrl} style={photo.imgStyle}/>}{photo.overlay}</div>}
                       <h2 className="text-[1em] font-bold mb-5 text-center">{rData.personalInfo.fullName}</h2>
                       
                       <div className="space-y-1.5 text-[0.8em] text-slate-400 mb-6 font-mono">
                           <div className="break-all">{rData.personalInfo.email}</div>
                           <div>{rData.personalInfo.phone}</div>
                           <div>{rData.personalInfo.address}</div>
                       </div>
                   </div>

                   <section className="mb-6 break-inside-avoid">
                       <h3 className="text-[0.85em] font-bold uppercase tracking-widest text-slate-500 mb-3 border-b border-slate-800 pb-1">Skills</h3>
                       <div className="flex flex-wrap gap-1.5">{rData.skills.map(s=><span key={s.id} className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[0.75em]">{s.name}</span>)}</div>
                   </section>
                   <section className="break-inside-avoid">
                       <h3 className="text-[0.85em] font-bold uppercase tracking-widest text-slate-500 mb-3 border-b border-slate-800 pb-1">Sprachen</h3>
                       <ul className="space-y-1.5 text-[0.85em]">{rData.languages.map(l=><li key={l.id}>{l.name} <span className="opacity-50">/ {l.level}</span></li>)}</ul>
                   </section>
               </aside>
               <main className={`flex-1 ${contentPadding} bg-white`}>
                   <div className="break-inside-avoid">
                       <h1 className="text-[2.2em] font-bold leading-none mb-1" style={{color: 'var(--theme-color)'}}>{rData.personalInfo.jobTitle}</h1>
                       <div className="h-1 w-16 bg-gray-200 mb-6"></div>
                   </div>
                   <ResumeSections layout="standard" exclude={['skills','languages']} titleStyle={{ color: 'var(--theme-color)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.2rem', marginBottom: '0.5rem' }} />
               </main>
          </div>
      )
  };

  // 9. COMPACT (New)
  const CompactResume = () => {
      const photo = getPhotoStyle();
      return (
          <div className={`h-full ${contentPadding} text-slate-800`}>
              <header className="flex gap-4 border-b-4 border-gray-800 pb-3 mb-3 items-end break-inside-avoid">
                   <div className="flex-1">
                       <h1 className="text-[2em] font-bold uppercase leading-none">{rData.personalInfo.fullName}</h1>
                       <div className="flex gap-3 text-[0.85em] text-gray-600 mt-1.5 font-medium">
                           <span>{rData.personalInfo.jobTitle}</span>
                           <span>|</span>
                           <span>{rData.personalInfo.email}</span>
                       </div>
                   </div>
                   {/* Photo: -mt-6 */}
                   {showPhoto && <div className={`w-24 h-24 ${photo.containerClass} -mt-6`}>{pInfo.photoUrl && <img src={pInfo.photoUrl} style={photo.imgStyle}/>}{photo.overlay}</div>}
              </header>
              <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  <div className="col-span-2"><ResumeSections layout="compact" include={['summary']} /></div>
                  <div className="col-span-1"><ResumeSections layout="compact" include={['experience']} titleStyle={{backgroundColor: '#eee', padding: '1px 4px', fontWeight: 'bold', fontSize: '0.9em', marginBottom: '0.5rem'}} /></div>
                  <div className="col-span-1 space-y-3">
                      <ResumeSections layout="compact" include={['education']} titleStyle={{backgroundColor: '#eee', padding: '1px 4px', fontWeight: 'bold', fontSize: '0.9em', marginBottom: '0.5rem'}} />
                      <ResumeSections layout="compact" include={['skills', 'languages']} titleStyle={{backgroundColor: '#eee', padding: '1px 4px', fontWeight: 'bold', fontSize: '0.9em', marginBottom: '0.5rem'}} />
                  </div>
              </div>
          </div>
      )
  };

  // 10. TIMELINE (New)
  const TimelineResume = () => {
      const photo = getPhotoStyle();
      return (
          <div className={`h-full ${contentPadding} text-slate-800`}>
               <header className="flex flex-col items-center mb-6 break-inside-avoid">
                   {/* Photo: -mt-6 */}
                   {showPhoto && <div className={`w-36 h-36 rounded-full mb-3 shadow-lg ${photo.containerClass} -mt-6`}>{pInfo.photoUrl && <img src={pInfo.photoUrl} style={photo.imgStyle}/>}{photo.overlay}</div>}
                   <h1 className="text-[2em] font-bold uppercase tracking-widest">{rData.personalInfo.fullName}</h1>
                   <p className="text-[1em] text-gray-500 font-medium mt-0.5">{rData.personalInfo.jobTitle}</p>
                   <div className="mt-3 flex gap-4 text-[0.85em] border-t border-b border-gray-100 py-1.5 px-6">
                       <span>{rData.personalInfo.email}</span>
                       <span>{rData.personalInfo.phone}</span>
                       <span>{rData.personalInfo.address}</span>
                   </div>
               </header>
               <div className="relative border-l-2 border-gray-200 ml-2 pl-6 space-y-6">
                   <ResumeSections layout="timeline" />
               </div>
          </div>
      )
  };


  // --- Helper to Render Sections Dynamically ---
  const ResumeSections = ({ layout = 'standard', include, exclude, titleStyle }: { layout?: 'standard'|'clean'|'centered-headers'|'compact'|'timeline', include?: string[], exclude?: string[], titleStyle?: React.CSSProperties }) => {
      let sections = rData.sectionOrder;
      if (include) sections = sections.filter(id => include.includes(id));
      if (exclude) sections = sections.filter(id => !exclude.includes(id));

      return (
          <>
          {sections.map(secId => {
              // Custom Section Logic
              if (secId === 'summary' && rData.summary) {
                  return (
                      <section key="summary" className="mb-4 break-inside-avoid">
                          <h3 style={titleStyle} className="font-bold text-[1em] uppercase tracking-wide">{getSectionTitle(secId)}</h3>
                          <p className="text-justify leading-snug">{rData.summary}</p>
                      </section>
                  )
              }
              if (secId === 'skills' && rData.skills.length > 0) {
                  return (
                      <section key="skills" className="mb-4 break-inside-avoid">
                          <h3 style={titleStyle} className="font-bold text-[1em] uppercase tracking-wide">{getSectionTitle(secId)}</h3>
                          <div className="flex flex-wrap gap-1.5">
                              {rData.skills.map(s => <span key={s.id} className="bg-gray-100 text-slate-800 px-2 py-0.5 rounded text-[0.85em] font-medium border border-gray-200">{s.name} {layout !== 'compact' && `(${s.level}/5)`}</span>)}
                          </div>
                      </section>
                  )
              }
              if (secId === 'languages' && rData.languages.length > 0) {
                   return (
                      <section key="languages" className="mb-4 break-inside-avoid">
                          <h3 style={titleStyle} className="font-bold text-[1em] uppercase tracking-wide">{getSectionTitle(secId)}</h3>
                          <div className="grid grid-cols-2 gap-1.5">
                              {rData.languages.map(l => <div key={l.id} className="text-[0.9em] font-medium">{l.name} <span className="text-gray-500 font-normal ml-1">({l.level})</span></div>)}
                          </div>
                      </section>
                  )
              }

              // Timeline Layout Specifics
              if (layout === 'timeline' && (secId === 'experience' || secId === 'education')) {
                   const items: any[] = secId === 'experience' ? rData.experience : rData.education;
                   if (items.length === 0) return null;
                   return (
                       <section key={secId} className="mb-6">
                           <h3 className="text-[1.1em] font-bold uppercase text-gray-400 mb-4 -ml-6 flex items-center gap-2 break-inside-avoid">
                               <div className="w-3 h-3 rounded-full bg-gray-400"></div> {getSectionTitle(secId)}
                           </h3>
                           <div className="space-y-5">
                               {items.map((item:any) => (
                                   <div key={item.id} className="relative group break-inside-avoid">
                                       <div className="absolute -left-[35px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-white bg-[var(--theme-color)] shadow-sm"></div>
                                       <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline mb-0.5">
                                           <h4 className="font-bold text-[1.05em]">{item.position || item.degree || item.title}</h4>
                                           <span className="text-[0.8em] font-mono text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded">{item.startDate ? `${item.startDate} – ${item.current ? 'Heute' : item.endDate}` : item.dateStr}</span>
                                       </div>
                                       <div className="text-[0.9em] font-medium text-gray-600 mb-1">{item.company || item.institution || item.subtitle}</div>
                                       {item.description && <p className="text-[0.9em] text-gray-700 leading-snug text-justify">{item.description}</p>}
                                   </div>
                               ))}
                           </div>
                       </section>
                   )
              }

              // Standard Layouts
              if (secId === 'experience' || secId === 'education' || rData.customSections.some(s=>s.id === secId)) {
                  const custom = rData.customSections.find(s => s.id === secId);
                  const title = getSectionTitle(secId, custom?.title);
                  const items: any[] = secId === 'experience' ? rData.experience : secId === 'education' ? rData.education : custom?.items || [];
                  if (items.length === 0) return null;

                  return (
                      <section key={secId} className="mb-4">
                          <h3 style={titleStyle} className="font-bold text-[1em] uppercase tracking-wide break-inside-avoid">{title}</h3>
                          <div className="space-y-3">
                              {items.map((item:any) => (
                                  <div key={item.id} className="break-inside-avoid">
                                       <div className="flex justify-between items-baseline mb-0.5">
                                           <h4 className="font-bold text-[1em]" style={{color: layout === 'clean' ? 'black' : 'inherit'}}>{item.position || item.degree || item.title}</h4>
                                           <span className="text-gray-500 font-medium min-w-[90px] text-right text-[0.85em]">{item.startDate ? `${item.startDate} – ${item.current ? 'Heute' : item.endDate}` : item.dateStr}</span>
                                       </div>
                                       <div className="text-[0.9em] text-gray-700 font-medium mb-0.5 italic">{item.company || item.institution || item.subtitle} {item.location && `| ${item.location}`}</div>
                                       {item.description && <p className="text-[0.9em] leading-snug text-justify text-gray-800" style={{whiteSpace: 'pre-line'}}>{item.description}</p>}
                                  </div>
                              ))}
                          </div>
                      </section>
                  )
              }
              return null;
          })}
          </>
      )
  }

  // --- COVER LETTER TEMPLATE ---
  const CoverLetterTemplate = () => {
    return (
      <div className={`h-full text-slate-900 ${contentPadding} flex flex-col relative`}>
         {/* HEADER - ADDRESS BLOCK - Updated to be simpler and proportionate */}
         <header className="border-b border-gray-200 pb-5 mb-6 flex justify-between items-start break-inside-avoid">
             <div className="pt-1">
                {/* REMOVED LARGE NAME HEADER */}
                {/* Standard Address Block Style */}
                <div className="text-base text-slate-800 font-medium">
                    {clData.senderInfo.fullName}
                </div>
                <div className="text-[0.9em] text-gray-600 mt-1">
                    {clData.senderInfo.address}
                </div>
                <div className="text-[0.9em] text-gray-600 mt-1">
                    {clData.senderInfo.phone} • {clData.senderInfo.email}
                </div>
                {clData.senderInfo.jobTitle && <div className="text-[0.9em] text-[var(--theme-color)] mt-2 font-medium">{clData.senderInfo.jobTitle}</div>}
             </div>
         </header>

         {/* RECIPIENT */}
         <section className="mb-6 text-[0.9em] leading-snug ml-1 break-inside-avoid">
             <p className="font-bold">{clData.recipientCompany}</p>
             <p>{clData.recipientName}</p>
             <p className="whitespace-pre-line">{clData.recipientAddress}</p>
         </section>

         {/* DATE */}
         <div className="text-right mb-6 text-[0.9em]">
            {clData.senderInfo.birthPlace || 'Berlin'}, den {new Date().toLocaleDateString('de-DE', { year: 'numeric', month: 'long', day: 'numeric' })}
         </div>

         {/* SUBJECT */}
         <div className="font-bold mb-4 text-[1.1em] break-inside-avoid">
            {clData.subject}
         </div>

         {/* CONTENT */}
         <div className={`text-slate-800 leading-snug text-justify whitespace-pre-line`}>
            {clData.content}
            <div className="mt-8 mb-4 break-inside-avoid">
                {/* Signature Image */}
                {clData.senderInfo.signatureUrl && (
                    <img src={clData.senderInfo.signatureUrl} alt="Unterschrift" className="h-12 object-contain -ml-2 mb-1" />
                )}
                {/* Name below signature */}
                <p>{clData.senderInfo.fullName}</p>
            </div>
         </div>

         {/* FOOTER */}
         <div className="mt-auto pt-6 border-t border-gray-100 text-[0.8em] text-gray-400 break-inside-avoid">
             <strong>Anlagen:</strong> Lebenslauf, Zeugnisse
         </div>
      </div>
  )};

  return (
    // Ensure text color is forced to slate-900 (blackish) so Dark Mode in the parent doesn't bleed into the paper
    <div className="document-viewer text-slate-900" style={themeStyle}>
      {/* Wrapper receives font class and root font size */}
      {type !== 'folder' && (
          <div className={`A4-page bg-white ${fontClass} ${rootFontSize}`}>
            {type === 'resume' && template === 'modern' && <ModernResume />}
            {type === 'resume' && template === 'classic' && <ClassicResume />}
            {type === 'resume' && template === 'minimalist' && <MinimalistResume />}
            {type === 'resume' && template === 'professional' && <ProfessionalResume />} 
            {type === 'resume' && template === 'creative' && <CreativeResume />} 
            {type === 'resume' && template === 'executive' && <ExecutiveResume />}
            {type === 'resume' && template === 'elegant' && <ElegantResume />}
            {type === 'resume' && template === 'tech' && <TechResume />}
            {type === 'resume' && template === 'compact' && <CompactResume />}
            {type === 'resume' && template === 'timeline' && <TimelineResume />}
            
            {type === 'cover-letter' && <CoverLetterTemplate />}
          </div>
      )}
    </div>
  );
};

export default DocumentPreview;
