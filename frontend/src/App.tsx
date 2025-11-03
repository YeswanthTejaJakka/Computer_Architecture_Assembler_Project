import React, { useState, useEffect } from 'react';
import { Download, Upload, FileText, ChevronRight, Code, FileCode } from 'lucide-react';

const API_BASE_URL = 'http://localhost:3001/api';

const SAMPLE_CODE = `.data
arr: .word 10, 20, 30
msg: .asciz "Hello RISC-V"

.text
main:
    addi x1, x0, 5
    addi x2, x0, 10
    add x3, x1, x2
    sw x3, 0(x0)
    beq x1, x2, end
    addi x4, x0, 1
end:
    addi x5, x0, 100`;

interface Instruction {
  address: string;
  machineCode: string;
  assembly: string;
}

interface DataEntry {
  address: string;
  value: string;
}

const RISCVAssembler: React.FC = () => {
  const [code, setCode] = useState(SAMPLE_CODE);
  const [isAssembling, setIsAssembling] = useState(false);
  const [consoleOutput, setConsoleOutput] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'instructions' | 'data' | 'raw'>('instructions');
  
  const [instructions, setInstructions] = useState<Instruction[]>([]);
  const [dataSegment, setDataSegment] = useState<DataEntry[]>([]);
  const [machineCode, setMachineCode] = useState<string>('');
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  useEffect(() => {
    checkBackendHealth();
  }, []);

  const checkBackendHealth = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      if (response.ok) {
        setBackendStatus('online');
        addConsoleOutput('✓ Backend server connected');
      } else {
        setBackendStatus('offline');
      }
    } catch (error) {
      setBackendStatus('offline');
      addConsoleOutput('✗ Backend server offline. Please start the server.');
    }
  };

  const addConsoleOutput = (text: string) => {
    setConsoleOutput(prev => [...prev, text]);
  };

  const clearConsole = () => {
    setConsoleOutput([]);
  };

  const handleAssemble = async () => {
    if (backendStatus !== 'online') {
      addConsoleOutput('✗ Backend server is offline!');
      addConsoleOutput('Please run: cd backend && npm run dev');
      return;
    }

    clearConsole();
    addConsoleOutput('=== Assembling RISC-V Code ===');
    addConsoleOutput('Phase 1: First pass - resolving labels...');
    setIsAssembling(true);

    try {
      const response = await fetch(`${API_BASE_URL}/assemble`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });

      const result = await response.json();

      if (result.success) {
        setMachineCode(result.machineCode);
        addConsoleOutput('Phase 2: Second pass - generating machine code...');
        addConsoleOutput(`✓ Assembly complete!`);
        addConsoleOutput(`Generated ${result.instructions} instructions`);
        
        if (result.data) {
          setInstructions(result.data.instructions || []);
          setDataSegment(result.data.dataSegment || []);
        }

        addConsoleOutput('');
        addConsoleOutput('Machine code saved to output.mc');
        addConsoleOutput('Use "Download .mc" button to save the file');
      } else {
        addConsoleOutput(`✗ Assembly failed: ${result.error}`);
      }
    } catch (error: any) {
      addConsoleOutput(`✗ Error: ${error.message}`);
    } finally {
      setIsAssembling(false);
    }
  };

  const handleDownload = () => {
    if (!machineCode) {
      addConsoleOutput('✗ No machine code to download. Please assemble first.');
      return;
    }

    const blob = new Blob([machineCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'output.mc';
    a.click();
    URL.revokeObjectURL(url);
    addConsoleOutput('✓ Machine code downloaded as output.mc');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        setCode(content);
        addConsoleOutput(`✓ Loaded file: ${file.name}`);
      };
      reader.readAsText(file);
    }
  };

  const handleClearAll = () => {
    setCode('');
    setMachineCode('');
    setInstructions([]);
    setDataSegment([]);
    clearConsole();
    addConsoleOutput('Editor cleared');
  };

  const handleLoadSample = () => {
    setCode(SAMPLE_CODE);
    addConsoleOutput('✓ Sample code loaded');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              RISC-V Assembler
            </h1>
            <p className="text-slate-400">Convert Assembly Code to Machine Code</p>
          </div>
          <div className="flex items-center gap-2 bg-slate-800/50 px-4 py-2 rounded-lg border border-slate-700">
            <div className={`w-2 h-2 rounded-full ${
              backendStatus === 'online' ? 'bg-green-500' : 
              backendStatus === 'offline' ? 'bg-red-500' : 
              'bg-yellow-500'
            }`} />
            <span className="text-sm">
              {backendStatus === 'online' ? 'Connected' : 
               backendStatus === 'offline' ? 'Offline' : 
               'Checking...'}
            </span>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          {/* Code Editor */}
          <div className="bg-slate-800/50 backdrop-blur rounded-lg border border-slate-700 overflow-hidden">
            <div className="bg-slate-800 px-4 py-3 border-b border-slate-700 flex justify-between items-center">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <FileText size={20} />
                Assembly Code
              </h2>
              <div className="flex gap-2">
                <label className="cursor-pointer px-3 py-1.5 bg-blue-600 hover:bg-blue-700 rounded text-sm transition flex items-center gap-2">
                  <Upload size={16} />
                  Upload .asm
                  <input
                    type="file"
                    accept=".asm,.txt,.s"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                <button
                  onClick={handleLoadSample}
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 rounded text-sm transition"
                >
                  Sample
                </button>
                <button
                  onClick={handleClearAll}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded text-sm transition"
                >
                  Clear
                </button>
              </div>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-[500px] p-4 bg-slate-900/50 text-slate-200 font-mono text-sm resize-none focus:outline-none"
              spellCheck="false"
              placeholder="Enter RISC-V assembly code here...

Example:
.data
arr: .word 10, 20, 30

.text
main:
    addi x1, x0, 5
    add x2, x1, x1"
            />
            <div className="bg-slate-800 px-4 py-2 border-t border-slate-700 text-xs text-slate-400">
              Lines: {code.split('\n').length} | Characters: {code.length}
            </div>
          </div>

          {/* Machine Code Output */}
          <div className="bg-slate-800/50 backdrop-blur rounded-lg border border-slate-700 overflow-hidden">
            <div className="bg-slate-800 px-4 py-3 border-b border-slate-700">
              <div className="flex gap-4 mb-3">
                <button
                  onClick={() => setActiveTab('instructions')}
                  className={`px-3 py-1 rounded transition ${
                    activeTab === 'instructions'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Instructions
                </button>
                <button
                  onClick={() => setActiveTab('data')}
                  className={`px-3 py-1 rounded transition ${
                    activeTab === 'data'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Data Segment
                </button>
                <button
                  onClick={() => setActiveTab('raw')}
                  className={`px-3 py-1 rounded transition ${
                    activeTab === 'raw'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Raw Output
                </button>
              </div>
              <div className="text-sm text-slate-400">
                Instructions: {instructions.length} | Data: {dataSegment.length} bytes
              </div>
            </div>

            <div className="h-[500px] overflow-y-auto p-4">
              {activeTab === 'instructions' && (
                <div className="space-y-1">
                  {instructions.length === 0 ? (
                    <div className="text-slate-500 text-center py-16">
                      <Code size={48} className="mx-auto mb-4 opacity-50" />
                      <p>No instructions yet</p>
                      <p className="text-sm mt-2">Assemble code to see machine code</p>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-12 gap-2 pb-2 border-b border-slate-700 text-xs font-semibold text-slate-400 sticky top-0 bg-slate-900/90 backdrop-blur">
                        <div className="col-span-3">Address</div>
                        <div className="col-span-3">Machine Code</div>
                        <div className="col-span-6">Assembly</div>
                      </div>
                      {instructions.map((inst, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-12 gap-2 bg-slate-900/50 px-3 py-2 rounded text-xs font-mono hover:bg-slate-900/70 transition"
                        >
                          <div className="col-span-3 text-purple-400">{inst.address}</div>
                          <div className="col-span-3 text-green-400">{inst.machineCode}</div>
                          <div className="col-span-6 text-slate-300">{inst.assembly}</div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}

              {activeTab === 'data' && (
                <div className="space-y-1">
                  {dataSegment.length === 0 ? (
                    <div className="text-slate-500 text-center py-16">
                      <FileCode size={48} className="mx-auto mb-4 opacity-50" />
                      <p>No data segment</p>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-2 pb-2 border-b border-slate-700 text-xs font-semibold text-slate-400 sticky top-0 bg-slate-900/90 backdrop-blur">
                        <div>Address</div>
                        <div>Value (Hex)</div>
                      </div>
                      {dataSegment.map((entry, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-2 gap-2 bg-slate-900/50 px-3 py-2 rounded text-xs font-mono"
                        >
                          <div className="text-purple-400">{entry.address}</div>
                          <div className="text-green-400">{entry.value}</div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}

              {activeTab === 'raw' && (
                <div className="font-mono text-xs">
                  {!machineCode ? (
                    <div className="text-slate-500 text-center py-16">
                      <FileCode size={48} className="mx-auto mb-4 opacity-50" />
                      <p>No machine code yet</p>
                      <p className="text-sm mt-2">Click "Assemble" to generate</p>
                    </div>
                  ) : (
                    <pre className="text-slate-300 whitespace-pre-wrap break-all">
                      {machineCode}
                    </pre>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Control Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur rounded-lg border border-slate-700 p-4">
            <div className="flex flex-wrap gap-3 items-center">
              <button
                onClick={handleAssemble}
                disabled={isAssembling || backendStatus !== 'online' || !code.trim()}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed rounded-lg font-semibold transition flex items-center gap-2 shadow-lg"
              >
                <ChevronRight size={20} />
                {isAssembling ? 'Assembling...' : 'Assemble'}
              </button>

              <button
                onClick={handleDownload}
                disabled={!machineCode}
                className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed rounded-lg font-semibold transition flex items-center gap-2 shadow-lg"
              >
                <Download size={20} />
                Download .mc
              </button>

              <button
                onClick={() => {
                  checkBackendHealth();
                  addConsoleOutput('Checking backend status...');
                }}
                className="px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg font-semibold transition"
              >
                Refresh Status
              </button>
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur rounded-lg border border-slate-700 p-4">
            <h3 className="text-sm font-semibold mb-3 text-slate-400">Statistics</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Total Instructions:</span>
                <span className="text-cyan-400 font-mono">{instructions.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Data Bytes:</span>
                <span className="text-green-400 font-mono">{dataSegment.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Code Size:</span>
                <span className="text-purple-400 font-mono">{instructions.length * 4} bytes</span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className={`font-semibold ${isAssembling ? 'text-yellow-400' : 'text-slate-400'}`}>
                  {isAssembling ? 'Assembling' : 'Idle'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Console Output */}
        <div className="bg-slate-800/50 backdrop-blur rounded-lg border border-slate-700 overflow-hidden">
          <div className="bg-slate-800 px-4 py-3 border-b border-slate-700 flex justify-between items-center">
            <h2 className="text-lg font-semibold">Console Output</h2>
            <button
              onClick={clearConsole}
              className="text-xs px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded transition"
            >
              Clear
            </button>
          </div>
          <div className="h-48 overflow-y-auto p-4 font-mono text-sm bg-slate-900/50">
            {consoleOutput.length === 0 ? (
              <div className="text-slate-500">Console output will appear here...</div>
            ) : (
              consoleOutput.map((line, idx) => (
                <div key={idx} className="text-slate-300 leading-relaxed">
                  {line}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-slate-500 text-sm">
          <p>RISC-V Assembler - CS204 Project Phase 1</p>
          <p className="mt-1">Ch.V.Rithish Reddy • D. Kumar Naidu • P.Tharun Sai</p>
        </div>
      </div>
    </div>
  );
};

export default RISCVAssembler;