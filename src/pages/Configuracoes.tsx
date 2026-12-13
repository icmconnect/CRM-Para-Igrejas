import React, { useState, useEffect } from "react";
import { db } from "../config/firebase";
import {
  doc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
} from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import { Save, Trash2, Upload } from "lucide-react";

export default function Configuracoes() {
  const { igreja, assumedIgrejaId, refreshIgreja } = useAuth();
  const targetIgrejaId =
    assumedIgrejaId ||
    (igreja?.id && igreja.id !== "master" ? igreja.id : null);

  const [activeTab, setActiveTab] = useState<"visual" | "acesso" | "logs">("visual");
  const [nomeIgreja, setNomeIgreja] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const [membrosIgreja, setMembrosIgreja] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    setNomeIgreja(igreja?.nome || "");
    setCnpj((igreja as any)?.cnpj || "");
    setCidade((igreja as any)?.cidade || "");
    setEstado((igreja as any)?.estado || "");
    setLogoUrl((igreja as any)?.logoUrl || "");
  }, [igreja]);

  useEffect(() => {
    if (targetIgrejaId) {
      buscarDados(targetIgrejaId);
    }
  }, [targetIgrejaId]);

  const buscarDados = async (igrejaId: string) => {
    try {
      const qMembros = query(
        collection(db, "users"),
        where("id_igreja", "==", igrejaId)
      );
      const snapMembros = await getDocs(qMembros);
      setMembrosIgreja(
        snapMembros.docs.map((d) => ({ id: d.id, ...d.data() }))
      );

      const qLogs = query(
        collection(db, "audit_logs"),
        orderBy("data", "desc"),
        limit(50)
      );
      const snapLogs = await getDocs(qLogs);
      setLogs(snapLogs.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error("Erro ao carregar dados de configurações:", err);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setLogoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetIgrejaId) {
      alert("Nenhuma igreja selecionada para salvar as configurações.");
      return;
    }

    setLoading(true);
    try {
      await updateDoc(doc(db, "igrejas", targetIgrejaId), {
        nome: nomeIgreja,
        cnpj,
        cidade,
        estado,
        logoUrl,
        updatedAt: new Date().toISOString(),
      });
      await refreshIgreja();
      alert("Configurações salvas com sucesso!");
    } catch (err) {
      console.error("Erro ao salvar configurações:", err);
      alert("Erro ao salvar configurações. Verifique suas permissões.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
        Configurações
      </h1>

      <div className="flex space-x-4 border-b border-slate-200 dark:border-slate-800">
        {(["visual", "acesso", "logs"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`pb-2 text-sm transition-colors ${
              activeTab === tab
                ? "border-b-2 border-[#1E3A8A] font-bold text-[#1E3A8A] dark:text-blue-400"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {tab === "visual"
              ? "Identidade Visual"
              : tab === "acesso"
              ? "Acesso"
              : "Auditoria"}
          </button>
        ))}
      </div>

      {activeTab === "visual" && (
        <form
          onSubmit={handleSave}
          className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 space-y-5"
        >
          {!targetIgrejaId && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
              Selecione uma igreja no painel para editar dados e logo específicos dela.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              className="border border-slate-300 dark:border-slate-600 p-2.5 rounded-xl text-sm bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              placeholder="Nome da Igreja"
              value={nomeIgreja}
              onChange={(e) => setNomeIgreja(e.target.value)}
            />
            <input
              type="text"
              className="border border-slate-300 dark:border-slate-600 p-2.5 rounded-xl text-sm bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              placeholder="CNPJ"
              value={cnpj}
              onChange={(e) => setCnpj(e.target.value)}
            />
            <input
              type="text"
              className="border border-slate-300 dark:border-slate-600 p-2.5 rounded-xl text-sm bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              placeholder="Cidade"
              value={cidade}
              onChange={(e) => setCidade(e.target.value)}
            />
            <input
              type="text"
              className="border border-slate-300 dark:border-slate-600 p-2.5 rounded-xl text-sm bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              placeholder="Estado"
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Logo
            </label>

            {logoUrl ? (
              <div className="flex items-center gap-4">
                <img
                  src={logoUrl}
                  alt="Logo da Igreja"
                  className="h-20 w-auto object-contain rounded-xl border border-slate-200 p-2 bg-slate-50"
                />
                <button
                  type="button"
                  onClick={() => setLogoUrl("")}
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  Remover logo
                </button>
              </div>
            ) : (
              <div className="h-20 w-36 rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-900/40">
                Sem logo
              </div>
            )}

            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer hover:bg-slate-100">
              <Upload size={16} />
              <span>Escolher arquivo</span>
              <input
                type="file"
                onChange={handleLogoUpload}
                accept="image/*"
                className="sr-only"
              />
            </label>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || !targetIgrejaId}
              className="bg-[#1E3A8A] hover:bg-[#172554] text-white px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 shadow-sm disabled:opacity-50"
            >
              <Save size={18} />
              <span>{loading ? "Salvando..." : "Salvar"}</span>
            </button>
          </div>
        </form>
      )}

      {activeTab === "acesso" && (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="font-bold mb-4 text-slate-800 dark:text-slate-100">
            Usuários vinculados
          </h2>
          <div className="space-y-2">
            {membrosIgreja.map((m) => (
              <div
                key={m.id}
                className="flex justify-between items-center p-3 border border-slate-200 dark:border-slate-700 rounded-xl text-sm"
              >
                <span>
                  {m.email} - {m.role}
                </span>
                <button
                  type="button"
                  className="text-red-500 hover:text-red-700"
                  aria-label="Remover vínculo"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "logs" && (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="space-y-2">
            {logs.map((log) => (
              <div
                key={log.id}
                className="p-3 border border-slate-200 dark:border-slate-700 rounded-xl text-sm"
              >
                <span className="font-bold">
                  {new Date(log.data).toLocaleString()}
                </span>{" "}
                - {log.usuario_email}: {log.acao}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
