"use client"
import React, { useState, useEffect, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = supabaseUrl ? createClient(supabaseUrl, supabaseKey) : null;

export default function NotesApp() {
  const [isLoading, setIsLoading] = useState(true);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js';
    script.async = true;
    document.body.appendChild(script);

    const timer = setTimeout(() => { setIsLoading(false); }, 3500);
    if (supabase) fetchFiles();

    return () => {
      clearTimeout(timer);
      if (document.body.contains(script)) document.body.removeChild(script);
    };
  }, []);

  async function fetchFiles() {
    const { data } = await supabase.storage.from('class_notes').list('', { limit: 50, sortBy: { column: 'created_at', order: 'desc' } });
    if (data) setFiles(data.filter(f => f.name !== '.emptyFolderPlaceholder'));
  }

  const handleUpload = async () => {
    if (!selectedFile || !supabase) return;
    setUploading(true);
    const cleanFileName = selectedFile.name.replace(/\s+/g, '_');
    const filePath = `${Date.now()}_${cleanFileName}`;

    const { error } = await supabase.storage.from('class_notes').upload(filePath, selectedFile);
    if (error) {
      alert('Upload failed: ' + error.message);
    } else {
      alert('File shared successfully!');
      setSelectedFile(null);
      fetchFiles();
    }
    setUploading(false);
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center">
        <lottie-player src="/loading.json" background="transparent" speed="1" style={{ width: '250px', height: '250px' }} loop autoplay></lottie-player>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] font-sans text-slate-900 pb-10 overflow-x-hidden">
      
      {/* HERO SECTION */}
      <section className="flex flex-col bg-white">
        <div className="w-full h-64 relative">
          <img src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=800" alt="Study Desk" className="w-full h-full object-cover"/>
        </div>
        <div className="p-8 pb-12">
          <div className="flex items-center gap-4 mb-6">
            <h1 className="text-3xl font-bold tracking-tight text-slate-800">Notes</h1>
            <div className="h-[3px] w-12 bg-slate-800 mt-1 rounded-full"></div>
          </div>
          <h2 className="text-[2.75rem] leading-[1.1] font-extrabold tracking-tight text-black max-w-sm">
            Don&apos;t worry about study materials now.
          </h2>
        </div>
      </section>

      {/* FILE UPLOADING SECTION */}
      <section className="flex flex-col">
        <div className="bg-[#1E293B] py-6 px-6">
          <h3 className="text-lg font-bold text-[#60A5FA] uppercase tracking-widest">File Uploading</h3>
        </div>

        <div className="flex flex-col">
          <div className="bg-[#F8FAFC] py-16 px-6 flex justify-center items-center">
            <div className="bg-white border-2 border-dashed border-slate-300 rounded-3xl p-10 w-full max-w-sm flex flex-col items-center text-center gap-4">
              <div className="bg-[#EFF6FF] p-5 rounded-full text-[#3B82F6]">
                <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></svg>
              </div>
              <p className="font-bold text-slate-600">Select a file below to share</p>
            </div>
          </div>

          <div className="bg-[#FDE047] py-20 px-6 flex justify-center items-center relative overflow-hidden">
            <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 shadow-2xl relative z-10 w-full max-w-sm border border-white/50">
              <div className="flex flex-col items-center gap-6">
                 <input type="file" ref={fileInputRef} onChange={(e) => setSelectedFile(e.target.files[0])} className="hidden" />
                 
                 <div onClick={() => fileInputRef.current.click()} className="flex items-center justify-center gap-6 text-slate-300 cursor-pointer hover:scale-105 transition">
                    <svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="drop-shadow-md"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></svg>
                 </div>
                 
                 <p className="font-bold text-slate-700 text-sm text-center truncate w-full px-2">
                   {selectedFile ? selectedFile.name : "Tap icon above to pick a file"}
                 </p>

                 {uploading && <p className="text-blue-500 font-bold text-sm animate-pulse">Uploading...</p>}

                 <div className="flex gap-3 w-full mt-2">
                    <button onClick={handleUpload} disabled={!selectedFile || uploading} className="flex-1 bg-blue-500 text-white font-bold py-3.5 rounded-xl text-sm shadow-md disabled:opacity-50">Upload</button>
                    <button onClick={() => setSelectedFile(null)} className="flex-1 bg-[#F87171] text-white font-bold py-3.5 rounded-xl text-sm shadow-md">Clear</button>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CLASS ARCHIVE SECTION */}
      <section className="px-6 py-12 bg-white">
        <h3 className="text-2xl font-bold text-[#475569] tracking-wider mb-8 uppercase">Class Archive</h3>
        <div className="flex flex-col gap-3">
          {files.length === 0 ? (
             <p className="text-slate-500 font-medium">No files uploaded yet.</p>
          ) : (
            files.map((file) => (
              <div key={file.id} className="flex justify-between items-center bg-[#F4F5F7] p-4 rounded-xl">
                <span className="font-bold text-slate-800 truncate mr-4">{file.name.split('_').slice(1).join('_') || file.name}</span>
                <a href={supabase.storage.from('class_notes').getPublicUrl(file.name).data.publicUrl} target="_blank" rel="noreferrer" className="bg-[#60A5FA] text-white p-2 rounded-lg shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                </a>
              </div>
            ))
          )}
        </div>
      </section>

      <footer className="text-center mt-8 mb-8">
        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Created and Managed by Mishu</p>
      </footer>
    </div>
  );
  }
