import React, { useState, useEffect } from 'react';
import { Shield, Unlock, Lock, AlertTriangle, Database, Code, Info, Terminal, Play, RefreshCcw } from 'lucide-react';

// --- MOCK DATABASE ---
// In a real app, this would be on a server.
const MOCK_DB = [
  { id: 1, username: 'admin', password: 'supersecretpassword', role: 'Administrator', sensitive_data: 'CC: 4532-xxxx-xxxx-xxxx' },
  { id: 2, username: 'alice', password: 'password123', role: 'User', sensitive_data: 'Address: 123 Maple St' },
  { id: 3, username: 'bob', password: 'qwerty', role: 'User', sensitive_data: 'Address: 456 Oak Ave' }
];

const App = () => {
  const [activeTab, setActiveTab] = useState('vulnerable'); // vulnerable, secure, learn
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [queryResult, setQueryResult] = useState(null);
  const [loginStatus, setLoginStatus] = useState('idle'); // idle, success, failure
  const [executedQuery, setExecutedQuery] = useState('');
  const [consoleLogs, setConsoleLogs] = useState([]);

  // --- LOGGING HELPER ---
  const log = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    // Fix: Generate a unique ID using Date.now() + random string to prevent "same key" warnings
    // when logs are added rapidly in the same millisecond.
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setConsoleLogs(prev => [{ id, timestamp, message, type }, ...prev]);
  };

  // --- VULNERABLE LOGIC (SIMULATION) ---
  // This simulates a backend that uses string concatenation.
  // DANGER: NEVER DO THIS IN REAL CODE.
  const handleVulnerableLogin = () => {
    setLoginStatus('idle');
    setQueryResult(null);
    
    // 1. Construct the unsafe query string
    const rawQuery = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
    setExecutedQuery(rawQuery);
    log(`Executing Raw Query: ${rawQuery}`, 'warning');

    // 2. Simulate the SQL Injection Parsing
    // This is a naive simulation for educational purposes. 
    // It checks if the input effectively creates a tautology (always true) condition 
    // or comments out the rest of the query.
    
    let userFound = null;

    // SIMULATION CHECK 1: The Classic Tautology ' OR '1'='1
    // If the username field contains a quote allowing escape, followed by a tautology
    if (username.includes("' OR '1'='1")) {
      log('INJECTION DETECTED: Tautology found in username field.', 'danger');
      // In a real SQLi, this returns the first record in the table (usually admin)
      userFound = MOCK_DB[0]; 
    }
    // SIMULATION CHECK 2: Comment Injection admin' --
    else if (username.startsWith("admin'") && (username.includes("--") || username.includes("#"))) {
        log('INJECTION DETECTED: Comment syntax found, ignoring password check.', 'danger');
        userFound = MOCK_DB.find(u => u.username === 'admin');
    }
    // NORMAL CHECK: Exact match
    else {
      userFound = MOCK_DB.find(u => u.username === username && u.password === password);
    }

    if (userFound) {
      setLoginStatus('success');
      setQueryResult(userFound);
      log(`Login SUCCESS. Welcome, ${userFound.username}. Role: ${userFound.role}`, 'success');
    } else {
      setLoginStatus('failure');
      log('Login FAILED. Invalid credentials or query syntax error.', 'error');
    }
  };

  // --- SECURE LOGIC ---
  // This simulates using Prepared Statements / Parameterized Queries.
  const handleSecureLogin = () => {
    setLoginStatus('idle');
    setQueryResult(null);

    // 1. Construct the parameterized query visualization
    const preparedStmt = `SELECT * FROM users WHERE username = ? AND password = ?`;
    setExecutedQuery(`PREPARE stmt FROM '${preparedStmt}';\nEXECUTE stmt USING '${username}', '${password}';`);
    log(`Preparing Statement: ${preparedStmt}`, 'info');
    log(`Binding Parameters: ['$1': '${username}', '$2': '${password}']`, 'info');

    // 2. Execute Secure Logic
    // Here, we treat the input STRICTLY as a literal string value.
    // No SQL parsing happens on the input itself.
    
    const userFound = MOCK_DB.find(u => u.username === username && u.password === password);

    if (userFound) {
      setLoginStatus('success');
      setQueryResult(userFound);
      log(`Login SUCCESS. Welcome, ${userFound.username}.`, 'success');
    } else {
      setLoginStatus('failure');
      // Even if they typed ' OR '1'='1, it fails because no user has that literally as their name.
      if (username.includes("' OR '1'='1")) {
        log('Attack Neutralized: Input treated as literal string.', 'success');
      }
      log('Login FAILED.', 'error');
    }
  };

  const handleReset = () => {
    setUsername('');
    setPassword('');
    setQueryResult(null);
    setLoginStatus('idle');
    setExecutedQuery('');
    setConsoleLogs([]);
  };

  // Auto-fill malicious payload for demonstration
  const fillPayload = (payload) => {
    setUsername(payload);
    setPassword('anything');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans selection:bg-blue-500 selection:text-white">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">SQLGuard <span className="text-blue-400 font-light">Academy</span></h1>
              <p className="text-sm text-slate-400">Interactive SQL Injection (SQLi) Prevention System</p>
            </div>
          </div>
          <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-700">
            <button
              onClick={() => { setActiveTab('vulnerable'); handleReset(); }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'vulnerable' ? 'bg-red-500/20 text-red-400 shadow-sm' : 'text-slate-400 hover:text-white'}`}
            >
              <Unlock className="w-4 h-4 inline-block mr-2" />
              Vulnerable Lab
            </button>
            <button
              onClick={() => { setActiveTab('secure'); handleReset(); }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'secure' ? 'bg-green-500/20 text-green-400 shadow-sm' : 'text-slate-400 hover:text-white'}`}
            >
              <Lock className="w-4 h-4 inline-block mr-2" />
              Secure Lab
            </button>
            <button
              onClick={() => setActiveTab('learn')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'learn' ? 'bg-blue-500/20 text-blue-400 shadow-sm' : 'text-slate-400 hover:text-white'}`}
            >
              <Info className="w-4 h-4 inline-block mr-2" />
              How it Works
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {activeTab === 'learn' ? (
          <div className="col-span-12 bg-slate-800 rounded-xl border border-slate-700 p-8">
            <h2 className="text-3xl font-bold text-white mb-6">Understanding SQL Injection</h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-red-400 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" /> The Vulnerability
                </h3>
                <p className="text-slate-300 leading-relaxed">
                  SQL Injection occurs when untrusted user input is directly concatenated (glued) into a database query string. 
                  This allows an attacker to manipulate the query's structure, potentially accessing data they shouldn't see.
                </p>
                <div className="bg-slate-950 p-4 rounded-lg border border-red-500/30 font-mono text-sm text-red-300">
                  query = "SELECT * FROM users WHERE user = '" + <span className="text-yellow-400">userInput</span> + "'";
                </div>
                <p className="text-slate-400 text-sm">
                  If the user inputs <code className="bg-slate-700 px-1 text-white">' OR '1'='1</code>, the query becomes a statement that is ALWAYS true, bypassing the password check.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-green-400 flex items-center gap-2">
                  <Shield className="w-5 h-5" /> The Solution: Parameterized Queries
                </h3>
                <p className="text-slate-300 leading-relaxed">
                  Parameterized queries (also known as Prepared Statements) ensure that the database treats user input strictly as data, not as executable code. 
                  The database compiles the SQL statement <i>before</i> the user input is inserted.
                </p>
                <div className="bg-slate-950 p-4 rounded-lg border border-green-500/30 font-mono text-sm text-green-300">
                  stmt = db.prepare("SELECT * FROM users WHERE user = ?");<br/>
                  stmt.execute(<span className="text-yellow-400">userInput</span>);
                </div>
                <p className="text-slate-400 text-sm">
                  Even if the input contains SQL commands, the database treats it as a weird username, not as instructions to execute.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* LEFT COLUMN: LOGIN FORM */}
            <div className="col-span-12 lg:col-span-4 space-y-6">
              <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-xl overflow-hidden">
                <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    {activeTab === 'vulnerable' ? <Unlock className="text-red-400 w-5 h-5" /> : <Lock className="text-green-400 w-5 h-5" />}
                    Login Simulation
                  </h2>
                  <div className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${activeTab === 'vulnerable' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>
                    {activeTab === 'vulnerable' ? 'Unsafe' : 'Protected'}
                  </div>
                </div>
                
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">Username</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter username"
                      className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">Password</label>
                    <input
                      type="text" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-mono"
                    />
                    <p className="text-xs text-slate-500 mt-1">Note: Password field is visible for educational demo.</p>
                  </div>

                  <button
                    onClick={activeTab === 'vulnerable' ? handleVulnerableLogin : handleSecureLogin}
                    className={`w-full py-2 px-4 rounded-lg font-bold text-white transition-all transform active:scale-95 flex items-center justify-center gap-2
                      ${activeTab === 'vulnerable' 
                        ? 'bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 shadow-lg shadow-red-900/20' 
                        : 'bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 shadow-lg shadow-green-900/20'}`}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    {activeTab === 'vulnerable' ? 'Attempt Login' : 'Secure Login'}
                  </button>

                  <button
                    onClick={handleReset}
                    className="w-full py-2 px-4 rounded-lg font-medium text-slate-400 hover:bg-slate-700/50 transition-colors flex items-center justify-center gap-2"
                  >
                    <RefreshCcw className="w-4 h-4" /> Reset Lab
                  </button>
                </div>

                {/* Quick Payloads for Testing */}
                {activeTab === 'vulnerable' && (
                  <div className="bg-slate-900/50 p-4 border-t border-slate-700">
                    <p className="text-xs font-semibold text-slate-500 uppercase mb-3">Quick Attack Payloads</p>
                    <div className="flex flex-wrap gap-2">
                      <button 
                        onClick={() => fillPayload("' OR '1'='1")}
                        className="text-xs bg-slate-800 hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/50 text-slate-300 px-3 py-1.5 rounded border border-slate-600 transition-all font-mono"
                      >
                        ' OR '1'='1
                      </button>
                      <button 
                        onClick={() => fillPayload("admin' --")}
                        className="text-xs bg-slate-800 hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/50 text-slate-300 px-3 py-1.5 rounded border border-slate-600 transition-all font-mono"
                      >
                        admin' --
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: VISUALIZATION */}
            <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
              
              {/* 1. Database Query Preview */}
              <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-xl overflow-hidden flex flex-col">
                <div className="bg-slate-950 px-6 py-3 border-b border-slate-800 flex justify-between items-center">
                  <h3 className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                    <Database className="w-4 h-4" /> Backend Query Visualizer
                  </h3>
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/20"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500/20"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500/20"></div>
                  </div>
                </div>
                <div className="p-6 bg-slate-900 overflow-x-auto">
                  {executedQuery ? (
                    <pre className="font-mono text-sm leading-relaxed whitespace-pre-wrap break-all">
                      <code className="text-purple-400">SELECT</code> <code className="text-blue-400">*</code> <code className="text-purple-400">FROM</code> <code className="text-yellow-200">users</code> <code className="text-purple-400">WHERE</code>
                      {activeTab === 'vulnerable' ? (
                        <>
                           <span className="text-slate-300"> username = </span>
                           <span className="bg-red-500/20 text-red-300 px-1 rounded border border-red-500/30">'{username}'</span>
                           <span className="text-purple-400"> AND </span>
                           <span className="text-slate-300">password = </span>
                           <span className="text-orange-300">'{password}'</span>
                        </>
                      ) : (
                        <>
                          <span className="text-slate-300"> username = </span>
                          <span className="bg-green-500/20 text-green-300 px-1 rounded border border-green-500/30">?</span>
                          <span className="text-purple-400"> AND </span>
                          <span className="text-slate-300">password = </span>
                          <span className="bg-green-500/20 text-green-300 px-1 rounded border border-green-500/30">?</span>
                          <div className="mt-4 text-slate-500 border-t border-slate-800 pt-2">
                            {/* Visualizing the binding */}
                            <span className="text-slate-400">// Parameters bound separately:</span><br/>
                            $1 = <span className="text-green-300">"{username}"</span><br/>
                            $2 = <span className="text-green-300">"{password}"</span>
                          </div>
                        </>
                      )}
                    </pre>
                  ) : (
                    <div className="text-slate-600 italic flex items-center gap-2">
                      <Terminal className="w-4 h-4" /> Waiting for input...
                    </div>
                  )}
                </div>
              </div>

              {/* 2. System Logs & Results */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
                {/* Result Panel */}
                <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-xl overflow-hidden flex flex-col min-h-[200px]">
                  <div className="px-6 py-3 border-b border-slate-700 bg-slate-800/50">
                    <h3 className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                      <Code className="w-4 h-4" /> Query Result
                    </h3>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-center items-center text-center">
                    {loginStatus === 'success' ? (
                      <div className="animate-in fade-in zoom-in duration-300">
                        <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Unlock className="w-8 h-8" />
                        </div>
                        <h4 className="text-xl font-bold text-white mb-1">Access Granted</h4>
                        <p className="text-slate-400 mb-4">Logged in as <span className="text-white font-mono">{queryResult.username}</span></p>
                        <div className="bg-slate-950 rounded p-3 text-left w-full text-xs font-mono border border-slate-700">
                          <div className="text-slate-500 mb-1"># SENSITIVE DATA LEAKED</div>
                          <div className="text-red-400">Role: {queryResult.role}</div>
                          <div className="text-red-400">{queryResult.sensitive_data}</div>
                        </div>
                      </div>
                    ) : loginStatus === 'failure' ? (
                      <div className="animate-in fade-in zoom-in duration-300">
                        <div className="w-16 h-16 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Lock className="w-8 h-8" />
                        </div>
                        <h4 className="text-xl font-bold text-white mb-1">Access Denied</h4>
                        <p className="text-slate-400">Invalid credentials or query structure.</p>
                      </div>
                    ) : (
                      <div className="text-slate-600">
                        <Database className="w-12 h-12 mx-auto mb-3 opacity-20" />
                        <p>No query executed yet.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Console Log Panel */}
                <div className="bg-black rounded-xl border border-slate-700 shadow-xl overflow-hidden flex flex-col min-h-[200px]">
                   <div className="px-4 py-2 border-b border-slate-800 bg-slate-900 flex justify-between items-center">
                    <h3 className="text-xs font-mono text-slate-400 flex items-center gap-2">
                      <Terminal className="w-3 h-3" /> SERVER LOGS
                    </h3>
                  </div>
                  <div className="p-4 overflow-y-auto max-h-[250px] font-mono text-xs space-y-2 flex-1 scrollbar-thin scrollbar-thumb-slate-700">
                    {consoleLogs.length === 0 && <span className="text-slate-700">Server listening...</span>}
                    {consoleLogs.map((log) => (
                      <div key={log.id} className={`flex gap-2 ${
                        log.type === 'error' ? 'text-red-400' : 
                        log.type === 'success' ? 'text-green-400' :
                        log.type === 'danger' ? 'text-orange-400 font-bold' :
                        'text-blue-300'
                      }`}>
                        <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
                        <span>{log.type === 'danger' ? '⚠ ' : '> '}{log.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default App;