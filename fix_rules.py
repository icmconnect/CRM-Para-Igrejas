import os
import re

replacements = [
    (r'id_casa', 'id_igreja'),
    (r'casas_axe', 'igrejas'),
    (r'casaId', 'igrejaId'),
    (r'userCasaId', 'userIgrejaId'),
    (r'docCasaId', 'docIgrejaId'),
    (r'canAccessCasa', 'canAccessIgreja'),
    (r'casa_principal', 'casa_principal'), # keeping as is unless renamed
    (r'Casas de Axé', 'Igrejas'),
]

with open('firestore.rules', 'r', encoding='utf-8') as f:
    content = f.read()
    
for old, new in replacements:
    content = content.replace(old, new)
    
with open('firestore.rules', 'w', encoding='utf-8') as f:
    f.write(content)
