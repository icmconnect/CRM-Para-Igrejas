import os
import re

replacements = [
    (r'igrejas de axé', 'igrejas'),
    (r'igreja de axé', 'igreja'),
    (r'Ilê Axé Opô Afonjá', 'Igreja Batista Central'),
    (r'Yalorixá - Ilê Axé Omin', 'Pastora - Igreja da Graça'),
    (r'Babalorixá - Ilê Axé Yemanjá', 'Pastor - Igreja Monte Sinai'),
    (r'uma ferramenta desenvolvida de verdade para a realidade social e religiosa de um igreja de axé.', 'uma ferramenta desenvolvida de verdade para a realidade administrativa da igreja.'),
    (r'Consigo gerenciar as obrigações anuais das filhas de santo sabendo exatamente quem já doou os panos e dotes devidos.', 'Consigo gerenciar os eventos anuais dos membros sabendo exatamente quem já contribuiu com os dízimos e ofertas.'),
    (r'comunidades tradicionais de matriz africana. Axé!', 'comunidades cristãs. Amém!'),
    (r'Axé!', 'A Paz!'),
    (r'Axé,', 'A Paz,'),
]

exclude_dirs = ['node_modules', 'dist', '.git', 'public']

def process_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            
        new_content = content
        for old, new in replacements:
            new_content = new_content.replace(old, new)
            
        if new_content != content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Updated: {filepath}")
    except Exception as e:
        print(f"Error processing {filepath}: {e}")

for root, dirs, files in os.walk('.'):
    dirs[:] = [d for d in dirs if d not in exclude_dirs]
    for file in files:
        if file.endswith(('.ts', '.tsx', '.json', '.html')):
            filepath = os.path.join(root, file)
            process_file(filepath)

