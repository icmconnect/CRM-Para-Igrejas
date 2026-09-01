import os
import re

replacements = [
    (r'Portal dos Sacerdotes', 'Portal da Fé'),
    (r'Ase Connect - Gestão Profissional para Casas de Axé', 'Portal da Fé - Gestão Profissional para Igrejas'),
    (r'Ase Connect', 'Portal da Fé'),
    (r'Gestão Profissional para Casas de Axé', 'Gestão Profissional para Igrejas'),
    (r'Gestão de Casas de Axé', 'Gestão de Igrejas'),
    (r'Casas de Umbanda e Candomblé', 'Igrejas e Congregações'),
    (r'Casas de Axé', 'Igrejas'),
    (r'Casa de Axé', 'Igreja'),
    (r'Terreiro', 'Igreja'),
    (r'terreiro', 'igreja'),
    (r'Pai/Mãe de Santo', 'Liderança Pastoral'),
    (r'Sacerdote', 'Pastor'),
    (r'sacerdote', 'pastor'),
    (r'Sacerdotes', 'Pastores'),
    (r'sacerdotes', 'pastores'),
    (r'Filho de Santo', 'Membro'),
    (r'Filhos de Santo', 'Membros'),
    (r'Médium', 'Membro'),
    (r'médium', 'membro'),
    (r'Mensalidade de Axé', 'Dízimo/Oferta'),
    (r'Mensalidade', 'Dízimo'),
    (r'mensalidade', 'dízimo'),
    (r'Eventos de Axé', 'Cultos e Eventos'),
    (r'Gira', 'Culto'),
    (r'gira', 'culto'),
    (r'Giras', 'Cultos'),
    (r'giras', 'cultos'),
    (r'ADMIN_CASA', 'ADMIN_IGREJA'),
    (r'id_casa', 'id_igreja'),
    (r'nomeCasa', 'nomeIgreja'),
    (r'setNomeCasa', 'setNomeIgreja'),
    (r'buscarNomeCasa', 'buscarNomeIgreja'),
    (r'assumedCasaId', 'assumedIgrejaId'),
    (r'assumeCasa', 'assumeIgreja'),
    (r'da casa', 'da igreja'),
    (r'na casa', 'na igreja'),
    (r'Sua casa', 'Sua igreja'),
    (r'sua casa', 'sua igreja'),
    (r'Minha casa', 'Minha igreja'),
    (r'minha casa', 'minha igreja'),
    (r'casa_axe', 'igreja'),
    (r'casas_axe', 'igrejas'),
    (r'casaInfo', 'igrejaInfo'),
    (r'casaDoc', 'igrejaDoc'),
    (r'casasSnap', 'igrejasSnap'),
    (r'refreshCasa', 'refreshIgreja'),
    (r'useAuth\(\)\.casa', 'useAuth().igreja'),
    (r'\{\s*casa\s*\}', '{ igreja }'),
    (r'\{\s*casa,', '{ igreja,'),
    (r',\s*casa\s*\}', ', igreja }'),
    (r'userRole\.id_casa', 'userRole.id_igreja'),
    (r'CadastroCasa', 'CadastroIgreja'),
    (r'CasaAxe', 'Igreja'),
]

# We also need to process exact words for 'casa' -> 'igreja' in some places, but replacing 'casa' blindly might affect variables.
# Let's run this first, and see.

exclude_dirs = ['node_modules', 'dist', '.git', 'public']

def process_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            
        new_content = content
        for old, new in replacements:
            new_content = re.sub(old, new, new_content)
            
        # specifically replace .casa to .igreja in some contexts
        new_content = re.sub(r'\bcasa\b', 'igreja', new_content)
        new_content = re.sub(r'\bCasa\b', 'Igreja', new_content)
        new_content = re.sub(r'\bcasas\b', 'igrejas', new_content)
        new_content = re.sub(r'\bCasas\b', 'Igrejas', new_content)
        
        # fix possible overreaches (e.g., if there's a word that was completely replaced wrongly, though \b avoids it)
        # However, it might rename 'casamento', wait, \b avoids that.
        
        if new_content != content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Updated: {filepath}")
    except Exception as e:
        print(f"Error processing {filepath}: {e}")

for root, dirs, files in os.walk('.'):
    dirs[:] = [d for d in dirs if d not in exclude_dirs]
    for file in files:
        if file.endswith(('.ts', '.tsx', '.json', '.html', '.md')):
            filepath = os.path.join(root, file)
            process_file(filepath)

