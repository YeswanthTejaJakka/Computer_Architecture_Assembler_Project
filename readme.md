# RISC-V Assembler

Convert RISC-V assembly code to machine code with a modern web interface.

## Features
- Web-based code editor
- Upload .asm files
- Real-time assembly to machine code
- Download .mc files
- Three output views (Instructions, Data, Raw)

## Quick Start

### Setup (One-time)
```bash
chmod +x setup.sh
./setup.sh
```

### Run
```bash
./start.sh
```

Then open: **http://localhost:5173**

## Manual Setup

### 1. Compile C++ Assembler
```bash
cd cpp
g++ -std=c++17 phase1_modified.cpp -o assembler
```

### 2. Start Backend
```bash
cd backend
npm install
npm run dev
```

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
```

## Usage

1. Write or upload RISC-V assembly code
2. Click "Assemble"
3. View machine code in three formats
4. Download as output.mc

## Example
```assembly
.data
arr: .word 10, 20, 30

.text
main:
    addi x1, x0, 5
    addi x2, x0, 10
    add x3, x1, x2
```

## Authors
- Ch.V.Rithish Reddy (2023CSB1113)
- D. Kumar Naidu (2023CSB1115)
- P.Tharun Sai (2023CSB1144)

## Course
CS204 - Computer Architecture

## License
MIT