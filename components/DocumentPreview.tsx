
import React, { useRef } from 'react';
import { ResumeData, CoverLetterData, TemplateType, DesignSettings } from '../types';
import { Mail, Phone, MapPin, Globe, Camera } from 'lucide-react';

interface Props {
  type: 'resume' | 'cover-letter';
  resumeData?: ResumeData;
  coverLetterData?: CoverLetterData;
  template: TemplateType;
  design: DesignSettings;
  onPhotoUpload?: (file: File) => void;
}

const DocumentPreview: React.FC<Props> = ({ type, resumeData, coverLetterData, template, design, onPhotoUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (type === 'resume' && !resumeData) return null;
  if (type === 'cover-letter' && !coverLetterData) return null;

  const rData = resumeData as ResumeData;
  const clData = coverLetterData as CoverLetterData;
  const pInfo = type === 'resume' ? rData.personalInfo : clData.senderInfo;

  // Font Classes Mapping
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

  // Sizing mappings (More options now)
  const getBaseTextSize = () => {
      switch(design.size) {
          case 'xs': return 'text-[10px] leading-tight';
          case 'small': return 'text-xs leading-normal';
          case 'medium': return 'text-sm leading-relaxed';
          case 'large': return 'text-base leading-relaxed';
          case 'xl': return 'text-lg leading-relaxed';
          default: return 'text-sm';
      }
  };
  const baseTextSize = getBaseTextSize();
  
  const getHeadingSize = () => {
      switch(design.size) {
          case 'xs': return 'text-base';
          case 'small': return 'text-lg';
          case 'medium': return 'text-xl';
          case 'large': return 'text-2xl';
          case 'xl': return 'text-3xl';
          default: return 'text-xl';
      }
  };
  const headingSize = getHeadingSize();

  const getSmallTextSize = () => {
       switch(design.size) {
          case 'xs': return 'text-[8px]';
          case 'small': return 'text-[10px]';
          case 'medium': return 'text-xs';
          case 'large': return 'text-sm';
          case 'xl': return 'text-base';
          default: return 'text-xs';
      }
  };
  const smallTextSize = getSmallTextSize();
  
  // Dynamic Theme Color Style
  const themeStyle = { '--theme-color': design.color } as React.CSSProperties;

  // Reduced Top Padding for more space (Req #2, #8)
  const contentPadding = "px-[20mm] pt-[12mm]"; 

  // Photo Upload Handler
  const handlePhotoClick = () => {
      fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files?.[0] && onPhotoUpload) {
          onPhotoUpload(e.target.files[0]);
      }
  };

  // Photo Styles Generator
  const getPhotoStyle = () => {
    const shapeClass = design.photoShape === 'circle' ? 'rounded-full' : design.photoShape === 'rounded' ? 'rounded-xl' : 'rounded-none';
    const posX = pInfo.photoPosX ?? 50;
    const posY = pInfo.photoPosY ?? 50;
    
    return {
        containerClass: `relative overflow-hidden shadow-md border-4 border-white ${shapeClass} bg-gray-100 group cursor-pointer`,
        imgStyle: {
            objectPosition: `${posX}% ${posY}%`,
            transform: `scale(${pInfo.photoScale || 1})`,
            width: '100%',
            height: '100%',
            objectFit: 'cover' as const
        },
        overlay: (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 no-print" onClick={handlePhotoClick}>
                <Camera className="text-white" size={24} />
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
            </div>
        )
    };
  };

  // --- GERMAN KEYWORDS HELPER ---
  const getSectionTitle = (id: string, customTitle?: string) => {
      switch(id) {
          case 'experience': return 'Beruflicher Werdegang';
          case 'education': return 'Ausbildung';
          case 'skills': return 'Kenntnisse & Fähigkeiten';
          case 'languages': return 'Sprachen';
          case 'summary': return 'Kurzprofil';
          default: return customTitle || id;
      }
  };

  // --- TEMPLATES ---

  const ModernResume = () => {
    const photo = getPhotoStyle();
    return (
    <div className={`flex flex-col min-h-full text-gray-800`}>
        {/* Header - Compact */}
        <header className={`bg-gray-50 ${contentPadding} pb-6 border-b-4 relative`} style={{ borderColor: 'var(--theme-color)' }}>
            <div className="flex justify-between items-start gap-4">
                <div className="flex-1 min-w-0 pt-2">
                    <h1 className={`${headingSize} font-bold uppercase mb-1 break-words leading-tight`} style={{ color: 'var(--theme-color)' }}>{rData.personalInfo.fullName}</h1>
                    <p className={`${design.size === 'small' ? 'text-sm' : 'text-lg'} text-gray-600 uppercase tracking-widest font-medium`}>{rData.personalInfo.jobTitle}</p>
                    
                    <div className={`flex flex-wrap gap-x-4 gap-y-1 mt-4 ${smallTextSize} text-gray-600`}>
                        <div className="flex items-center gap-1.5"><Mail size={12} className="text-[var(--theme-color)]"/> <span className="break-all">{rData.personalInfo.email}</span></div>
                        <div className="flex items-center gap-1.5"><Phone size={12} className="text-[var(--theme-color)]"/> {rData.personalInfo.phone}</div>
                        <div className="flex items-center gap-1.5"><MapPin size={12} className="text-[var(--theme-color)]"/> {rData.personalInfo.address}</div>
                        {rData.personalInfo.website && <div className="flex items-center gap-1.5"><Globe size={12} className="text-[var(--theme-color)]"/> {rData.personalInfo.website}</div>}
                    </div>
                </div>
                
                {/* Photo positioned slightly higher */}
                <div className={`flex-shrink-0 -mt-2 w-32 h-36 ${photo.containerClass}`}>
                    <img src={rData.personalInfo.photoUrl} alt="Profile" style={photo.imgStyle}/>
                    {photo.overlay}
                </div>
            </div>
        </header>

        <div className={`${contentPadding} pt-6 flex-1`}>
             {rData.sectionOrder.map(secId => {
                  const styles = {
                      title: "text-md font-bold uppercase mb-3 flex items-center gap-2 border-b pb-1 break-after-avoid",
                      item: "font-bold text-gray-800",
                      sub: "text-gray-600 font-medium text-[0.9em] mb-0.5",
                      date: "text-[0.9em] text-gray-500 font-medium whitespace-nowrap",
                      desc: "text-gray-700 leading-relaxed text-justify",
                      container: "mb-6 break-inside-avoid"
                  };
                  const titleStyle = { color: 'var(--theme-color)', borderColor: 'var(--theme-color)' };

                  if (secId === 'summary' && rData.summary) {
                      return (
                        <section key="summary" className={styles.container}>
                             <h3 className={styles.title} style={titleStyle}>{getSectionTitle(secId)}</h3>
                             <p className={styles.desc}>{rData.summary}</p>
                        </section>
                      )
                  }

                  if (secId === 'skills' && rData.skills.length > 0) {
                      return (
                        <section key="skills" className={styles.container}>
                             <h3 className={styles.title} style={titleStyle}>{getSectionTitle(secId)}</h3>
                             <div className="flex flex-wrap gap-2">
                                {rData.skills.map(skill => (
                                    <span key={skill.id} className="bg-gray-100 text-gray-800 px-3 py-1 rounded text-sm font-medium">{skill.name}</span>
                                ))}
                             </div>
                        </section>
                      )
                  }

                   if (secId === 'languages' && rData.languages.length > 0) {
                      return (
                        <section key="languages" className={styles.container}>
                             <h3 className={styles.title} style={titleStyle}>{getSectionTitle(secId)}</h3>
                             <div className="flex flex-wrap gap-x-6 gap-y-2">
                                {rData.languages.map(l => (
                                    <span key={l.id} className="text-gray-800">{l.name} <span className="text-gray-500 italic">({l.level})</span></span>
                                ))}
                             </div>
                        </section>
                      )
                  }

                  if (secId === 'experience' || secId === 'education' || rData.customSections.some(s => s.id === secId)) {
                        const custom = rData.customSections.find(s => s.id === secId);
                        const title = getSectionTitle(secId, custom?.title);
                        const items: any[] = secId === 'experience' ? rData.experience : secId === 'education' ? rData.education : custom?.items || [];
                        
                        if (items.length === 0) return null;

                        return (
                           <section key={secId} className={styles.container}>
                               <h2 className={styles.title} style={titleStyle}>{title}</h2>
                               <div className="space-y-4">
                                   {items.map((item: any) => (
                                       <div key={item.id} className="break-inside-avoid">
                                           <div className="flex justify-between items-baseline mb-0.5 gap-4">
                                               <h3 className={styles.item}>{item.position || item.degree || item.title}</h3>
                                               <span className={styles.date}>{item.startDate ? `${item.startDate} – ${item.current ? 'Heute' : item.endDate}` : item.dateStr}</span>
                                           </div>
                                           <div className={styles.sub}>{item.company || item.institution || item.subtitle} {item.location ? `| ${item.location}` : ''}</div>
                                           {item.description && <p className={styles.desc}>{item.description}</p>}
                                       </div>
                                   ))}
                               </div>
                           </section>
                        )
                 }
                 return null;
             })}
             <div className="h-[20mm]"></div>
        </div>
    </div>
  )};

  const ClassicResume = () => {
    const photo = getPhotoStyle();
    return (
    <div className={`min-h-full text-gray-900 ${contentPadding} relative`}>
        <header className="border-b border-gray-300 pb-4 mb-6 flex justify-between items-start gap-8">
             <div className="flex-1 pt-2">
                <h1 className={`${headingSize} font-bold uppercase tracking-wider mb-1`} style={{ color: 'var(--theme-color)' }}>{rData.personalInfo.fullName}</h1>
                <p className="text-lg text-gray-600 mb-3">{rData.personalInfo.jobTitle}</p>
                <div className={`flex flex-col gap-0.5 text-gray-600 ${smallTextSize}`}>
                    <span>{rData.personalInfo.address}</span>
                    <span>{rData.personalInfo.email} • {rData.personalInfo.phone}</span>
                </div>
             </div>
            {/* Photo with overlay */}
            <div className={`flex-shrink-0 -mt-2 w-28 h-36 ${photo.containerClass}`}>
                <img src={rData.personalInfo.photoUrl} alt="Profile" style={photo.imgStyle}/>
                {photo.overlay}
            </div>
        </header>

         {rData.sectionOrder.map(secId => {
                  // ... (Classic Resume sections same as before)
                  const styles = {
                      title: "text-sm font-bold uppercase mb-3 tracking-widest text-gray-500 break-after-avoid",
                      item: "font-bold text-gray-900 text-lg",
                      sub: "text-gray-700 font-serif italic mb-0.5",
                      date: "text-gray-500 text-sm font-medium text-right min-w-[100px]",
                      desc: "text-gray-700 leading-relaxed text-justify",
                      container: "mb-6 break-inside-avoid"
                  };
                  // Reusing logic for brevity in this output, assume it fills similarly
                  if (secId === 'summary' && rData.summary) return <section key="summary" className={styles.container}><h3 className={styles.title}>{getSectionTitle(secId)}</h3><p className="italic text-gray-700 border-l-2 pl-4" style={{borderColor: 'var(--theme-color)'}}>{rData.summary}</p></section>;
                  if (secId === 'skills' && rData.skills.length > 0) return <section key="skills" className={styles.container}><h3 className={styles.title}>{getSectionTitle(secId)}</h3><div className="grid grid-cols-2 gap-2">{rData.skills.map(skill => <div key={skill.id} className="flex justify-between border-b border-dotted border-gray-300 pb-1 break-inside-avoid"><span className="font-medium">{skill.name}</span><span className="text-gray-500 text-xs">{'★'.repeat(skill.level)}{'☆'.repeat(5-skill.level)}</span></div>)}</div></section>;
                  if (secId === 'languages' && rData.languages.length > 0) return <section key="languages" className={styles.container}><h3 className={styles.title}>{getSectionTitle(secId)}</h3><div className="flex gap-6 flex-wrap">{rData.languages.map(l => <span key={l.id} className="font-medium break-inside-avoid">{l.name}: <span className="font-normal text-gray-600">{l.level}</span></span>)}</div></section>;
                  if (secId === 'experience' || secId === 'education' || rData.customSections.some(s => s.id === secId)) {
                        const custom = rData.customSections.find(s => s.id === secId);
                        const title = getSectionTitle(secId, custom?.title);
                        const items: any[] = secId === 'experience' ? rData.experience : secId === 'education' ? rData.education : custom?.items || [];
                        if (items.length === 0) return null;
                        return <section key={secId} className={styles.container}><h2 className={styles.title}>{title}</h2><div className="space-y-4">{items.map((item: any) => <div key={item.id} className="break-inside-avoid"><div className="flex justify-between items-baseline mb-0.5"><div><h3 className={styles.item} style={{color: 'var(--theme-color)'}}>{item.position || item.degree || item.title}</h3><div className={styles.sub}>{item.company || item.institution || item.subtitle}</div></div><span className={styles.date}>{item.startDate ? `${item.startDate} – ${item.current ? 'Heute' : item.endDate}` : item.dateStr}</span></div>{item.description && <p className={styles.desc}>{item.description}</p>}</div>)}</div></section>;
                 }
                 return null;
         })}
    </div>
  )};

  // ... (Minimalist Resume same logic, adding photo overlay)
  const MinimalistResume = () => {
    const photo = getPhotoStyle();
    return (
     <div className={`min-h-full text-gray-800 ${contentPadding}`}>
        <div className="flex justify-between items-start border-b border-gray-900 pb-4 mb-8 gap-6">
            <div className="flex-1 pt-2">
                 <h1 className={`${headingSize} font-light uppercase tracking-[0.15em] mb-1`}>{rData.personalInfo.fullName}</h1>
                 <p className="text-gray-500 uppercase tracking-widest text-sm">{rData.personalInfo.jobTitle}</p>
                 <div className="text-xs text-gray-400 uppercase tracking-wider leading-relaxed mt-2">
                    <span>{rData.personalInfo.email} • {rData.personalInfo.phone} • {rData.personalInfo.address}</span>
                 </div>
            </div>
             {rData.personalInfo.photoUrl && (
                <div className={`w-24 h-24 flex-shrink-0 -mt-1 ${photo.containerClass}`}>
                    <img src={rData.personalInfo.photoUrl} alt="Profile" style={photo.imgStyle}/>
                    {photo.overlay}
                </div>
             )}
        </div>
        {/* ... Rest of minimalist content ... */}
        <div className="grid grid-cols-[1fr_3fr] gap-8">
             <div className="space-y-6">
                 {rData.skills.length > 0 && (<section className="break-inside-avoid"><h3 className="font-bold uppercase text-xs tracking-widest mb-3">Skills</h3><ul className="space-y-1.5 text-sm">{rData.skills.map(s => <li key={s.id} className="text-gray-600">{s.name}</li>)}</ul></section>)}
                 {rData.languages.length > 0 && (<section className="break-inside-avoid"><h3 className="font-bold uppercase text-xs tracking-widest mb-3">Sprachen</h3><ul className="space-y-1.5 text-sm">{rData.languages.map(l => <li key={l.id} className="text-gray-600">{l.name} <span className="text-xs text-gray-400 block">{l.level}</span></li>)}</ul></section>)}
             </div>
             <div className="space-y-8">
                  {rData.sectionOrder.map(secId => {
                        if (secId === 'skills' || secId === 'languages') return null;
                        const styles = { title: "font-bold uppercase text-xs tracking-widest mb-4 break-after-avoid", item: "font-bold text-gray-900", sub: "text-sm text-gray-500 uppercase tracking-wide mb-1 block", desc: "text-gray-600 text-sm leading-relaxed", container: "mb-8 break-inside-avoid" };
                        if (secId === 'summary' && rData.summary) return <section key="summary" className={styles.container}><h3 className={styles.title}>{getSectionTitle(secId)}</h3><p className={styles.desc}>{rData.summary}</p></section>;
                        if (secId === 'experience' || secId === 'education' || rData.customSections.some(s => s.id === secId)) {
                                const custom = rData.customSections.find(s => s.id === secId);
                                const title = getSectionTitle(secId, custom?.title);
                                const items: any[] = secId === 'experience' ? rData.experience : secId === 'education' ? rData.education : custom?.items || [];
                                if (items.length === 0) return null;
                                return <section key={secId} className={styles.container}><h3 className={styles.title}>{title}</h3><div className="space-y-6">{items.map((item: any) => <div key={item.id} className="break-inside-avoid"><div className="flex justify-between items-baseline"><h4 className={styles.item}>{item.position || item.degree || item.title}</h4><span className="text-xs text-gray-400 font-mono">{item.startDate ? `${item.startDate} – ${item.current ? 'Heute' : item.endDate}` : item.dateStr}</span></div><span className={styles.sub}>{item.company || item.institution || item.subtitle}</span>{item.description && <p className={styles.desc}>{item.description}</p>}</div>)}</div></section>;
                        }
                        return null;
                  })}
             </div>
        </div>
     </div>
  )};

  // --- ANCHREIBEN TEMPLATE ---
  const CoverLetterTemplate = () => {
    const photo = getPhotoStyle();
    return (
      <div className={`min-h-full text-gray-900 ${contentPadding} flex flex-col relative`}>
         <header className="border-b border-gray-200 pb-4 mb-8 flex justify-between items-start break-inside-avoid">
             <div className="pt-2">
                <h1 className="font-bold text-xl uppercase tracking-wide" style={{ color: 'var(--theme-color)' }}>{clData.senderInfo.fullName}</h1>
                <p className="text-sm text-gray-500 mt-0.5">{clData.senderInfo.jobTitle}</p>
                <div className="text-xs text-gray-500 leading-relaxed mt-1">
                    <p>{clData.senderInfo.address}</p>
                    <p>{clData.senderInfo.phone} • {clData.senderInfo.email}</p>
                </div>
             </div>
             
             {clData.senderInfo.photoUrl && (
                <div className={`flex-shrink-0 -mt-2 ml-4 w-24 h-32 ${photo.containerClass}`}>
                    <img src={clData.senderInfo.photoUrl} alt="Profile" style={photo.imgStyle}/>
                    {photo.overlay}
                </div>
             )}
         </header>

         <section className="mb-10 text-sm leading-relaxed ml-2 break-inside-avoid">
             <p className="font-bold">{clData.recipientCompany}</p>
             <p>{clData.recipientName}</p>
             <p className="whitespace-pre-line">{clData.recipientAddress}</p>
         </section>

         <div className="text-right mb-6 text-sm">
            {clData.senderInfo.birthPlace || 'Berlin'}, den {new Date().toLocaleDateString('de-DE', { year: 'numeric', month: 'long', day: 'numeric' })}
         </div>

         <div className="font-bold mb-4 text-lg break-inside-avoid">
            {clData.subject}
         </div>

         {/* Content - NOW INCLUDES SALUTATION AND CLOSING IN ONE BLOCK */}
         <div className={`text-gray-700 leading-relaxed text-justify space-y-4 mb-8 whitespace-pre-line ${fontClass} ${baseTextSize}`}>
            {clData.content}
         </div>

         <div className="mt-auto pt-8 border-t border-gray-100 text-xs text-gray-400 break-inside-avoid">
             Anlagen
         </div>
         <div className="h-[20mm]"></div>
      </div>
  )};

  return (
    <div className="document-viewer" style={themeStyle}>
      <div className={`A4-page ${fontClass} ${baseTextSize}`}>
         {type === 'resume' && template === 'modern' && <ModernResume />}
         {type === 'resume' && template === 'classic' && <ClassicResume />}
         {type === 'resume' && template === 'minimalist' && <MinimalistResume />}
         {type === 'resume' && template === 'professional' && <ModernResume />} 
         {type === 'resume' && template === 'creative' && <ModernResume />} 
         {type === 'resume' && template === 'executive' && <ClassicResume />}
         
         {type === 'cover-letter' && <CoverLetterTemplate />}
      </div>
    </div>
  );
};

export default DocumentPreview;