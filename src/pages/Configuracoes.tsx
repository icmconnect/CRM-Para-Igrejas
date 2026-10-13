import React, { useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { doc, getDoc, updateDoc, collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { Camera, Save, UserPlus, Trash2, Shield, Clock } from 'lucide-react';

export default function Configuracoes() {
  const { igreja, userRole } = useAuth();
  const [activeTab, setActiveTab] = useState<'visual' | 'acesso' | 'logs'>('visual');
  const [nomeIgreja, setNomeIgreja] = useState(igreja?.nome || '');
  const [cnpj, setCnpj] = useState(igreja?.cnpj || '');
  const [cidade, setCidade] = useState(igreja?.cidade || '');
  const [estado, setEstado] = useState(igreja?.estado || '');
  const [logoUrl, setLogoUrl] = useState(igreja?.logoUrl || '');
  const [loading, setLoading] = useState(false);
  
  // Acesso
  const [membrosIgreja, setMembrosIgreja] = useState<any[]>([]);
  
  // Logs
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    if (igreja?.id) {
      buscarDados();
    }
  }, [igreja?.id]);

  const buscarDados = async () => {
    // Buscar membros
    const qMembros = query(collection(db, 'users'), where('id_igreja', '==', igreja.id));
    const snapMembros = await getDocs(qMembros);
    setMembrosIgreja(snapMembros.docs.map(doc => ({ id: doc.id, ...doc.data() })));

    // Buscar logs
    const qLogs = query(collection(db, 'audit_logs'), orderBy('data', 'desc'), limit(50));
    const snapLogs = await getDocs(qLogs);
    setLogs(snapLogs.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateDoc(doc(db, 'igrejas', igreja.id), {
        nome: nomeIgreja,
        cnpj,
        cidade,
        estado,
        logoUrl,
        updatedAt: new Date().toISOString()
      });
      alert('Configurações salvas com sucesso!');
    } catch (e) {
      console.error(e);
      alert('Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Configurações</h1>
      
      <div className="flex space-x-4 border-b border-slate-200">
        {(['visual', 'acesso', 'logs'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2 ${activeTab === tab ? 'border-b-2 border-primary-600 font-bold text-primary-600' : 'text-slate-500'}`}
          >
            {tab === 'visual' ? 'Identidade Visual' : tab === 'acesso' ? 'Acesso' : 'Auditoria'}
          </button>
        ))}
      </div>

      {activeTab === 'visual' && (
        <div className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input className="border p-2 rounded" placeholder="Nome da Igreja" value={nomeIgreja} onChange={e => setNomeIgreja(e.target.value)} />
            <input className="border p-2 rounded" placeholder="CNPJ" value={cnpj} onChange={e => setCnpj(e.target.value)} />
            <input className="border p-2 rounded" placeholder="Cidade" value={cidade} onChange={e => setCidade(e.target.value)} />
            <input className="border p-2 rounded" placeholder="Estado" value={estado} onChange={e => setEstado(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Logo</label>
            {logoUrl && <img src={logoUrl} alt="Logo" className="h-20 mb-2" />}
            <input type="file" onChange={handleLogoUpload} accept="image/*" />
          </div>
          <button onClick={handleSave} disabled={loading} className="bg-primary-600 text-white px-4 py-2 rounded flex items-center gap-2">
            <Save size={18} /> Salvar
          </button>
        </div>
      )}

      {activeTab === 'acesso' && (
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h2 className="font-bold mb-4">Usuários vinculados</h2>
          <div className="space-y-2">
            {membrosIgreja.map(m => (
              <div key={m.id} className="flex justify-between items-center p-3 border rounded">
                <span>{m.email} - {m.role}</span>
                <button className="text-red-500"><Trash2 size={18} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="space-y-2">
            {logs.map(log => (
              <div key={log.id} className="p-3 border rounded text-sm">
                <span className="font-bold">{new Date(log.data).toLocaleString()}</span> - {log.usuario_email}: {log.acao}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
