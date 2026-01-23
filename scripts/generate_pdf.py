import os
import re
from fpdf import FPDF
import arabic_reshaper
from bidi.algorithm import get_display

# Configuration
OUTPUT_FILE = "project_code.pdf"
FONT_PATH = "C:\\Windows\\Fonts\\arial.ttf"

EXCLUDED_DIRS = {
    'node_modules', '.next', '.git', '.vscode', 'dist', 'build', 'coverage', 
    '__pycache__', '.supabase', 'scripts'
}
EXCLUDED_FILES = {
    'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', '.DS_Store', 
    'project_code.pdf', 'generate_pdf.py', 'generate_code_pdf.py',
    'README.md', 'QUICKSTART.md', 'DATABASE_SETUP.md', 'REALTIME_GUIDE.md', 'SUMMARY.md', 'TESTING_GUIDE.md',
    'DATA_GENERATION_README.md', '001_create_parking_tables.sql', '002_add_sample_data.sql', '002_update_geographic_structure.sql'
}
INCLUDED_EXTENSIONS = {
    '.ts', '.tsx', '.js', '.mjs', '.css', '.json'
}

class PDF(FPDF):
    def header(self):
        self.set_font('Arial', 'B', 10)
        self.cell(0, 10, 'Prophet Mosque Parking Project Code', new_x="LMARGIN", new_y="NEXT", align='C')
        self.ln(5)

    def footer(self):
        self.set_y(-15)
        self.set_font('Arial', 'I', 8)
        self.cell(0, 10, f'Page {self.page_no()}/{{nb}}', align='C')

    def chapter_title(self, title):
        self.set_font('Arial', 'B', 12)
        self.set_fill_color(200, 220, 255)
        self.cell(0, 6, title, new_x="LMARGIN", new_y="NEXT", align='L', fill=True)
        self.ln(4)

    def chapter_body(self, body):
        self.set_font('Arial', '', 10)
        
        # Split lines to handle page breaks
        lines = body.split('\n')
        for line in lines:
            # Handle Arabic text in line
            try:
                reshaped_text = arabic_reshaper.reshape(line)
                bidi_text = get_display(reshaped_text)
                # w=0 means full width
                self.multi_cell(w=0, h=5, text=bidi_text, new_x="LMARGIN", new_y="NEXT")
            except Exception:
                # Fallback
                try:
                    self.multi_cell(w=0, h=5, text=line, new_x="LMARGIN", new_y="NEXT")
                except Exception:
                    pass # Skip line if it fails completely
        self.ln()

def remove_comments(text):
    # Regex to match strings (double, single, backtick) or comments (block, line)
    # Group 1: Strings (double, single, backtick) - robust matching
    # Group 2: Comments (block, line)
    pattern = r'("(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\'|`(?:[^`\\]|\\.)*`)|(/\*[\s\S]*?\*/|//.*)'
    
    def replacer(match):
        if match.group(1):
            return match.group(1) # It's a string, keep it
        else:
            return "" # It's a comment, remove it
            
    return re.sub(pattern, replacer, text)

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

def create_pdf():
    pdf = PDF()
    pdf.set_margin(10) # Set margins to 10mm
    pdf.alias_nb_pages()
    
    # Add a Unicode font
    try:
        # fpdf2 handles unicode automatically with TTF
        pdf.add_font('Arial', '', FONT_PATH)
        pdf.add_font('Arial', 'B', FONT_PATH)
        pdf.add_font('Arial', 'I', FONT_PATH)
    except Exception as e:
        print(f"Warning: Could not load Arial font: {e}")
        # Fallback to standard font (no arabic support)
        pdf.set_font('Helvetica', '', 12)

    pdf.add_page()
    
    # Title Page
    pdf.set_font('Arial', 'B', 24)
    pdf.cell(0, 60, 'Project Source Code', new_x="LMARGIN", new_y="NEXT", align='C')
    pdf.set_font('Arial', '', 14)
    pdf.cell(0, 10, 'Prophet Mosque Parking', new_x="LMARGIN", new_y="NEXT", align='C')
    pdf.cell(0, 10, 'Copyrights Reserved', new_x="LMARGIN", new_y="NEXT", align='C')
    pdf.ln(20)
    
    files = get_files('.')
    
    print(f"Found {len(files)} files to process.")
    
    for file_path in files:
        print(f"Processing: {file_path}")
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Remove comments
            content = remove_comments(content)

            # Special cleaning for app/page.tsx to remove the "Not Configured" UI block
            # which contains documentation-like text and references to SQL scripts
            if file_path.endswith('app\\page.tsx') or file_path.endswith('app/page.tsx'):
                # Remove the {!isConfigured && (...)} block
                content = re.sub(r'\{!isConfigured && \(.*?\)\}', '{/* Documentation block removed for IP registration */}', content, flags=re.DOTALL)

            pdf.add_page()
            pdf.chapter_title(file_path)
            
            # Clean content for PDF
            content = content.replace('\t', '    ')
            
            pdf.chapter_body(content)
            
        except Exception as e:
            print(f"Error reading {file_path}: {e}")
            # pdf.chapter_body(f"Error reading file: {e}")

    try:
        pdf.output(OUTPUT_FILE)
        print(f"Successfully created {OUTPUT_FILE}")
    except Exception as e:
        print(f"Error saving PDF: {e}")

if __name__ == "__main__":
    create_pdf()
