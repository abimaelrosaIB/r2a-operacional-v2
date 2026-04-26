import React, { useState } from 'react';
import { 
  Folder, File, Search, Grid, List, 
  Upload, MoreVertical, HardDrive 
} from 'lucide-react';

export default function Arquivos() {
  const [viewMode, setViewMode] = useState('grid');
  
  // Simulating file data for V1
  const files = [
    { id: 1, name: 'Brandbook_R2A.pdf', type: 'PDF', size: '12MB', date: '2 horas atrás' },
    { id: 2, name: 'Logo_Variacoes.zip', type: 'ZIP', size: '45MB', date: 'Ontem' },
    { id: 3, name: 'Campanha_Verao_v1.mp4', type: 'Video', size: '120MB', date: '15 Out' },
    { id: 4, name: 'Estrategia_Editorial.docx', type: 'DOCX', size: '1.2MB', date: '12 Out' },
  ];

  return (
    <div className="main-content">
      <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>Arquivos & Entregas</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Repositório central de assets e documentos dos projetos.</p>
        </div>
        <button className="btn-primary">
          <Upload size={18} /> Upload de Arquivo
        </button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '3rem' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.5rem' }}>
           <div style={{ padding: '0.75rem', background: '#f8f9fa', borderRadius: '12px' }}>
              <Folder size={24} color="#4dabf7" />
           </div>
           <div>
              <div style={{ fontWeight: 700 }}>Brand Assets</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>12 arquivos</div>
           </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.5rem' }}>
           <div style={{ padding: '0.75rem', background: '#f8f9fa', borderRadius: '12px' }}>
              <Folder size={24} color="#fab005" />
           </div>
           <div>
              <div style={{ fontWeight: 700 }}>Social Media</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>45 arquivos</div>
           </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.5rem' }}>
           <div style={{ padding: '0.75rem', background: '#f8f9fa', borderRadius: '12px' }}>
              <Folder size={24} color="#fa5252" />
           </div>
           <div>
              <div style={{ fontWeight: 700 }}>Vídeos/Reels</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>8 arquivos</div>
           </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.5rem', background: 'var(--accent)', color: '#fff' }}>
           <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}>
              <HardDrive size={24} color="#fff" />
           </div>
           <div>
              <div style={{ fontWeight: 700 }}>Uso total</div>
              <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>2.4 GB / 10 GB</div>
           </div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
           <div style={{ position: 'relative', width: '300px' }}>
              <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input type="text" placeholder="Pesquisar arquivos..." style={{ width: '100%', padding: '0.6rem 1rem 0.6rem 2.5rem', borderRadius: '10px', border: '1px solid var(--border)' }} />
           </div>
           <div style={{ display: 'flex', gap: '0.5rem', background: '#f8f9fa', padding: '0.25rem', borderRadius: '8px' }}>
              <button onClick={() => setViewMode('grid')} style={{ padding: '0.4rem', borderRadius: '6px', background: viewMode === 'grid' ? '#fff' : 'transparent', boxShadow: viewMode === 'grid' ? 'var(--shadow-sm)' : 'none' }}>
                <Grid size={18} />
              </button>
              <button onClick={() => setViewMode('list')} style={{ padding: '0.4rem', borderRadius: '6px', background: viewMode === 'list' ? '#fff' : 'transparent', boxShadow: viewMode === 'list' ? 'var(--shadow-sm)' : 'none' }}>
                <List size={18} />
              </button>
           </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem' }}>
           {files.map(file => (
             <div key={file.id} style={{ padding: '1.5rem', border: '1px solid var(--border)', borderRadius: '16px', textAlign: 'center', position: 'relative' }}>
                <button style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', color: 'var(--text-muted)' }}>
                   <MoreVertical size={16} />
                </button>
                <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
                   <File size={40} strokeWidth={1.5} color="var(--text-muted)" />
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                   {file.name}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{file.size} • {file.date}</div>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
}
