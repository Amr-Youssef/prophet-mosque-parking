import os

EXCLUDED_DIRS = {
    'node_modules', '.next', '.git', '.vscode', 'dist', 'build', 'coverage', 
    '__pycache__', '.supabase'
}
EXCLUDED_FILES = {
    'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', '.DS_Store', 
    'project_code.pdf', 'generate_pdf.py', 'generate_code_pdf.py'
}
INCLUDED_EXTENSIONS = {
    '.ts', '.tsx', '.js', '.mjs', '.css', '.json'
}

def get_files(start_path):
    file_list = []
    for root, dirs, files in os.walk(start_path):
        # Filter directories
        dirs[:] = [d for d in dirs if d not in EXCLUDED_DIRS]
        
        for file in files:
            if file in EXCLUDED_FILES:
                continue
            
            _, ext = os.path.splitext(file)
            if ext.lower() in INCLUDED_EXTENSIONS:
                file_list.append(os.path.join(root, file))
    return sorted(file_list)

files = get_files('.')
for f in files:
    print(f)
