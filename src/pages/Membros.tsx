import { motion } from "motion/react";

interface MembroItem {
  id: string;
  nome: string;
  email: string;
}

export function Membros() {
  // Seus estados e lógicas existentes aqui...
  const membros: MembroItem[] = []; // Seu array de membros

  // Variantes de animação
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 } // Cada card entra 0.05s depois do outro
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Membros</h2>
        {/* <Button>Novo Membro</Button> */}
      </div>

      {/* Animação da Lista */}
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {membros.map((membro) => (
          <motion.div 
            key={membro.id} 
            variants={item}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm"
          >
            {/* Conteúdo do Card do Membro */}
            <h3 className="font-semibold">{membro.nome}</h3>
            <p className="text-slate-500 text-sm">{membro.email}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

export default Membros;
