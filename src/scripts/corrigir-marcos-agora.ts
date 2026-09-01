import { db } from '../firebase';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';

export async function corrigirMarcos() {
  const email = 'marcosfrota@gmail.com';
  
  // 1. Encontrar usuário
  const usersSnap = await getDocs(collection(db, 'users'));
  const userDoc = usersSnap.docs.find(d => d.data().email === email);
  
  if (!userDoc) {
    console.log('❌ Marcos não encontrado');
    return;
  }
  
  console.log('Dados atuais do Marcos:', userDoc.data());
  
  // 2. Encontrar igreja "Exu Tiriri"
  const igrejasSnap = await getDocs(collection(db, 'igrejas'));
  const igrejaDoc = igrejasSnap.docs.find(d => 
    d.data().nome?.toLowerCase().includes('exu tiriri') ||
    d.data().admin_email === email
  );
  
  if (igrejaDoc) {
    // Vincular à igreja encontrada
    await updateDoc(doc(db, 'users', userDoc.id), {
      id_igreja: igrejaDoc.id,
      role: 'ADMIN_IGREJA'
    });
    console.log('✅ Marcos vinculado à igreja:', igrejaDoc.data().nome, igrejaDoc.id);
  } else {
    // Criar igreja para ele
    const newCasaRef = doc(collection(db, 'igrejas'));
    await updateDoc(newCasaRef, {
      nome: 'Exu Tiriri',
      admin_email: email,
      created_at: new Date().toISOString(),
      status: 'trial'
    });
    
    await updateDoc(doc(db, 'users', userDoc.id), {
      id_igreja: newCasaRef.id,
      role: 'ADMIN_IGREJA'
    });
    console.log('✅ Igreja Exu Tiriri criada e Marcos vinculado:', newCasaRef.id);
  }
}
