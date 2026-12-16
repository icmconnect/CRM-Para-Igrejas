import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getAuth, confirmPasswordReset } from 'firebase/auth';

export default function DefinirSenha() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const isNovo = searchParams.get('novo') === 'true';
  const oobCode = searchParams.get('oobCode');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (isNovo) {
        setError('Por favor, utilize o fluxo de "Esqueci minha senha" na tela de login para definir sua senha de acesso.');
        return;
    }

    if (!oobCode) {
      setError('Link inválido ou expirado.');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const auth = getAuth();
      await confirmPasswordReset(auth, oobCode, password);
      navigate('/login?senha=criada');
    } catch (err: any) {
      console.error('Erro ao definir senha:', err);
      setError('Ocorreu um erro ao definir a senha. Tente solicitar um novo link.');
    } finally {
      setLoading(false);
    }
  };

  if (!oobCode && !isNovo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-md w-full text-center">
          <h1 className="text-xl font-semibold text-red-600 mb-4">Link Inválido</h1>
          <p className="text-gray-600">Este link de redefinição de senha não é válido ou já foi utilizado.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-md w-full">
        <div className="text-center mb-8">
          <img src="https://res.cloudinary.com/omdvcma9/image/upload/v1791392161/Landing_Page__Login_transparente.png" alt="ICM Connect" className="w-40 mx-auto" />
          <h1 className="text-2xl font-bold text-gray-900 mt-6">{isNovo ? 'Definir Senha' : 'Definir nova senha'}</h1>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nova Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
              required
              minLength={6}
            />
          </div>
          
          {error && <p className="text-red-500 text-sm">{error}</p>}
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-600 text-white py-2 rounded-lg font-medium hover:bg-amber-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Processando...' : 'Definir Senha'}
          </button>
        </form>
      </div>
    </div>
  );
}
