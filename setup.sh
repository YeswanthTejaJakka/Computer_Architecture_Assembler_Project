#!/bin/bash

echo "🚀 RISC-V Assembler - Setup"
echo "============================"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check prerequisites
echo -e "\n${YELLOW}Checking prerequisites...${NC}"

if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not installed${NC}"
    echo "Install from: https://nodejs.org/"
    exit 1
fi
echo -e "${GREEN}✓ Node.js $(node --version)${NC}"

if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ npm $(npm --version)${NC}"

if ! command -v g++ &> /dev/null; then
    echo -e "${RED}❌ g++ not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ g++ $(g++ --version | head -n 1)${NC}"

# Create directories
echo -e "\n${YELLOW}Creating directories...${NC}"
mkdir -p backend/temp
mkdir -p cpp
mkdir -p examples
echo -e "${GREEN}✓ Directories created${NC}"

# Compile C++ assembler
echo -e "\n${YELLOW}Compiling C++ assembler...${NC}"
if [ -f "cpp/phase1_modified.cpp" ]; then
    cd cpp
    g++ -std=c++17 phase1_modified.cpp -o assembler
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ Assembler compiled successfully${NC}"
    else
        echo -e "${RED}❌ Compilation failed${NC}"
        exit 1
    fi
    cd ..
else
    echo -e "${YELLOW}⚠ phase1_modified.cpp not found, skipping compilation${NC}"
fi

# Setup backend
echo -e "\n${YELLOW}Setting up backend...${NC}"
cd backend

if [ ! -f "package.json" ]; then
    echo -e "${YELLOW}Creating package.json...${NC}"
    cat > package.json << 'PKGJSON'
{
  "name": "riscv-assembler-backend",
  "version": "1.0.0",
  "description": "RISC-V Assembler Backend Server",
  "main": "server.ts",
  "scripts": {
    "dev": "ts-node server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "multer": "^1.4.5-lts.1"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/multer": "^1.4.11",
    "@types/node": "^20.10.0",
    "ts-node": "^10.9.2",
    "typescript": "^5.3.3"
  }
}
PKGJSON
fi

if [ ! -f "tsconfig.json" ]; then
    cat > tsconfig.json << 'TSCONFIG'
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "outDir": "./dist",
    "rootDir": "./",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["*.ts"],
  "exclude": ["node_modules", "dist"]
}
TSCONFIG
fi

cat > .gitignore << 'GITIGNORE'
node_modules/
dist/
temp/
*.log
.env
GITIGNORE

echo -e "${YELLOW}Installing backend dependencies...${NC}"
npm install

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Backend setup complete${NC}"
else
    echo -e "${RED}❌ Backend setup failed${NC}"
    exit 1
fi

cd ..

# Setup frontend
echo -e "\n${YELLOW}Setting up frontend...${NC}"

if [ ! -d "frontend" ] || [ ! -f "frontend/package.json" ]; then
    echo -e "${YELLOW}Creating React app with Vite...${NC}"
    npm create vite@latest frontend -- --template react-ts
fi

cd frontend

echo -e "${YELLOW}Installing frontend dependencies...${NC}"
npm install
npm install lucide-react

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Frontend setup complete${NC}"
else
    echo -e "${RED}❌ Frontend setup failed${NC}"
    exit 1
fi

cd ..

# Create example files
echo -e "\n${YELLOW}Creating example files...${NC}"

cat > examples/simple.asm << 'SIMPLE'
.data
arr: .word 10, 20, 30

.text
main:
    addi x1, x0, 5
    addi x2, x0, 10
    add x3, x1, x2
    sw x3, 0(x0)
SIMPLE

cat > examples/fibonacci.asm << 'FIB'
.data
n: .word 10

.text
main:
    addi x1, x0, 0     # fib(0) = 0
    addi x2, x0, 1     # fib(1) = 1
    addi x3, x0, 10    # n = 10
    addi x4, x0, 0     # counter
loop:
    beq x4, x3, end
    add x5, x1, x2     # fib(i) = fib(i-1) + fib(i-2)
    add x1, x0, x2     # update fib(i-1)
    add x2, x0, x5     # update fib(i)
    addi x4, x4, 1     # counter++
    beq x0, x0, loop
end:
    addi x6, x0, 0
FIB

echo -e "${GREEN}✓ Example files created${NC}"

# Create start script
cat > start.sh << 'STARTSH'
#!/bin/bash

echo "🚀 Starting RISC-V Assembler..."
echo ""

# Start backend
echo "Starting backend server..."
cd backend
npm run dev > backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"
cd ..

# Wait for backend to start
sleep 3

# Start frontend
echo "Starting frontend server..."
cd frontend
npm run dev > frontend.log 2>&1 &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"
cd ..

sleep 2

echo ""
echo "✅ Services started!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🌐 Frontend: http://localhost:5173"
echo "🔧 Backend:  http://localhost:3001"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Handle Ctrl+C
trap "echo ''; echo 'Stopping services...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT

# Wait for processes
wait $BACKEND_PID $FRONTEND_PID
STARTSH

chmod +x start.sh

echo -e "\n${GREEN}✅ Setup Complete!${NC}"
echo ""
echo -e "${YELLOW}Important: Make sure you have these files:${NC}"
echo "  1. backend/server.ts"
echo "  2. frontend/src/App.tsx"
echo "  3. cpp/phase1_modified.cpp"
echo ""
echo -e "${GREEN}Next steps:${NC}"
echo "  1. Copy the code files to their locations"
echo "  2. Run: ./start.sh"
echo "  3. Open: http://localhost:5173"
echo ""