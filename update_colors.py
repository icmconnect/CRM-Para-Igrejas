import os
import re

# First, replace arbitrary hex values with new semantic classes
replacements = [
    # Hex classes to semantic classes
    (r'text-\[\#D97706\]', 'text-primary-600'),
    (r'bg-\[\#D97706\]', 'bg-primary-600'),
    (r'border-\[\#D97706\]', 'border-primary-600'),
    (r'text-\[\#B45309\]', 'text-primary-700'),
    (r'bg-\[\#B45309\]', 'bg-primary-700'),
    (r'from-\[\#F59E0B\]', 'from-accent-500'),
    (r'to-\[\#D97706\]', 'to-accent-600'),
    (r'hover:from-\[\#D97706\]', 'hover:from-accent-600'),
    (r'hover:to-\[\#B45309\]', 'hover:to-accent-700'),
    (r'bg-\[\#FFF9E6\]', 'bg-primary-50'),
    (r'bg-\[\#FEF3C7\]', 'bg-primary-100'),
    (r'border-\[\#FDE68A\]', 'border-primary-200'),
    (r'bg-\[\#FFFDF7\]', 'bg-slate-50'), # Using slate-50 as standard light background
    
    # Replace amber with primary (general)
    (r'amber-50(?!\d)', 'primary-50'),
    (r'amber-100', 'primary-100'),
    (r'amber-200', 'primary-200'),
    (r'amber-300', 'primary-300'),
    (r'amber-400', 'primary-400'),
    (r'amber-500', 'primary-500'),
    (r'amber-600', 'primary-600'),
    (r'amber-700', 'primary-700'),
    (r'amber-800', 'primary-800'),
    (r'amber-900', 'primary-900'),
    (r'amber-950', 'primary-950'),
]

exclude_dirs = ['node_modules', 'dist', '.git', 'public']

def process_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            
        new_content = content
        for old, new in replacements:
            new_content = re.sub(old, new, new_content)
            
        # Manually fix buttons that use primary-500/600 gradient to use accent
        new_content = re.sub(r'from-primary-500 to-primary-600', 'from-accent-500 to-accent-600', new_content)
        new_content = re.sub(r'hover:from-primary-600 hover:to-primary-700', 'hover:from-accent-600 hover:to-accent-700', new_content)
        
        if new_content != content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Updated colors: {filepath}")
    except Exception as e:
        print(f"Error processing {filepath}: {e}")

for root, dirs, files in os.walk('.'):
    dirs[:] = [d for d in dirs if d not in exclude_dirs]
    for file in files:
        if file.endswith(('.ts', '.tsx', '.json', '.html')):
            filepath = os.path.join(root, file)
            process_file(filepath)

