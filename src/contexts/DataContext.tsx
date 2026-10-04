import { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { collection, onSnapshot, query, orderBy, where } from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import { Membro, Financeiro, Evento, ItemNecessidade, AuditLog } from '../types';
import { useAuth } from './AuthContext';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
}

interface DataContextType {
  membros: Membro[];
  financeiro: Financeiro[];
  eventos: Evento[];
  itens: ItemNecessidade[];
  auditLogs: AuditLog[];
  loading: boolean;
  isDataFiltered: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user, userRole, assumedIgrejaId, loading: authLoading } = useAuth();
  
  const [rawMembros, setRawMembros] = useState<Membro[]>([]);
  const [rawFinanceiro, setRawFinanceiro] = useState<Financeiro[]>([]);
  const [rawEventos, setRawEventos] = useState<Evento[]>([]);
  const [rawItens, setRawItens] = useState<ItemNecessidade[]>([]);
  const [rawLogs, setRawLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !userRole) {
      setLoading(false);
      return;
    }

    let loaded = 0;
    const checkLoading = () => {
      loaded++;
      if (loaded === 5) setLoading(false);
    };

    const processSnapshot = (snapshot: any, setter: any, type: string) => {
      const dadosBrutos = snapshot.docs.map((doc: any) => ({
        ...doc.data(),
        id: doc.id
      }));
      
      // FILTRO ZERO TOLERÂNCIA
      let dadosFiltrados;
      
      if (!userRole) {
        // Sem userRole carregado, não mostrar nada
        dadosFiltrados = [];
      } else if (userRole.role === 'MASTER') {
        if (assumedIgrejaId) {
          dadosFiltrados = dadosBrutos.filter((doc: any) => doc.id_igreja === assumedIgrejaId);
        } else {
          // MASTER vê tudo
          dadosFiltrados = dadosBrutos;
        }
      } else if (!userRole.id_igreja) {
        // Se não for MASTER e não tiver igreja, não vê nada
        dadosFiltrados = [];
      } else if (userRole.role === 'TESTADOR') {
        // TESTADOR só vê ambiente='teste'
        dadosFiltrados = dadosBrutos.filter((doc: any) => doc.ambiente === 'teste');
      } else {
        // OUTROS: filtro ESTRITO por id_igreja
        dadosFiltrados = dadosBrutos.filter((doc: any) => {
          // Se o documento não tem id_igreja, BLOQUEAR
          if (!doc.id_igreja) {
            console.warn(`Documento ${type} sem id_igreja bloqueado:`, doc.id);
            return false;
          }
          // Só mostrar se id_igreja for EXATAMENTE igual
          return doc.id_igreja === userRole.id_igreja;
        });
      }
      
      setter(dadosFiltrados);
      checkLoading();
    };

    let queryConstraints: any[] = [];
    if (userRole.role !== 'MASTER' && userRole.role !== 'TESTADOR') {
      if (!userRole.id_igreja) {
        setLoading(false);
        return;
      }
      queryConstraints.push(where('id_igreja', '==', userRole.id_igreja));
    } else if (userRole.role === 'MASTER' && assumedIgrejaId) {
      queryConstraints.push(where('id_igreja', '==', assumedIgrejaId));
    } else if (userRole.role === 'TESTADOR') {
      queryConstraints.push(where('ambiente', '==', 'teste'));
    }

    const unsubMembros = onSnapshot(query(collection(db, 'membros'), ...queryConstraints), (snapshot) => {
      processSnapshot(snapshot, setRawMembros, 'membros');
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'membros');
      checkLoading();
    });

    const unsubFin = onSnapshot(query(collection(db, 'financeiro'), ...queryConstraints, orderBy('data', 'desc')), (snapshot) => {
      processSnapshot(snapshot, setRawFinanceiro, 'financeiro');
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'financeiro');
      checkLoading();
    });

    const unsubEventos = onSnapshot(query(collection(db, 'eventos'), ...queryConstraints), (snapshot) => {
      processSnapshot(snapshot, setRawEventos, 'eventos');
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'eventos');
      checkLoading();
    });

    const unsubItens = onSnapshot(query(collection(db, 'itens_necessidade'), ...queryConstraints), (snapshot) => {
      processSnapshot(snapshot, setRawItens, 'itens_necessidade');
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'itens_necessidade');
      checkLoading();
    });

    const unsubLogs = onSnapshot(query(collection(db, 'audit_logs'), ...queryConstraints, orderBy('data', 'desc')), (snapshot) => {
      // Regra especial para logs: testador não vê nada
      const dadosBrutos = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      let dadosFiltrados;
      if (!userRole || userRole.role === 'TESTADOR') {
        dadosFiltrados = [];
      } else if (userRole.role === 'MASTER') {
        if (assumedIgrejaId) {
          dadosFiltrados = dadosBrutos.filter((doc: any) => doc.id_igreja === assumedIgrejaId);
        } else {
          dadosFiltrados = dadosBrutos;
        }
      } else {
        dadosFiltrados = dadosBrutos.filter((doc: any) => {
          if (!doc.id_igreja) return false;
          return doc.id_igreja === userRole.id_igreja;
        });
      }
      setRawLogs(dadosFiltrados);
      checkLoading();
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'audit_logs');
      checkLoading();
    });

    return () => {
      unsubMembros();
      unsubFin();
      unsubEventos();
      unsubItens();
      unsubLogs();
    };
  }, [user, userRole, assumedIgrejaId, authLoading]);

  const membros = rawMembros;
  const financeiro = rawFinanceiro;
  const eventos = rawEventos;
  const itens = rawItens;
  const auditLogs = rawLogs;

  const isDataFiltered = useMemo(() => {
    return userRole?.role !== 'MASTER';
  }, [userRole]);

  return (
    <DataContext.Provider value={{ membros, financeiro, eventos, itens, auditLogs, loading, isDataFiltered }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
