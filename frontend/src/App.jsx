import { useState } from 'react';
import { Upload, CheckCircle, XCircle, Loader } from 'lucide-react';

export default function App() {
  const [pdfFile, setPdfFile] = useState(null);
  const [rules, setRules] = useState(['', '', '']);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setPdfFile(e.target.files[0]);
  };

  const handleRuleChange = (index, value) => {
    const newRules = [...rules];
    newRules[index] = value;
    setRules(newRules);
  };

  const handleCheck = async () => {
    if (!pdfFile || rules.some(r => r.trim() === '')) {
      alert('Please upload a PDF and enter all 3 rules.');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('pdf', pdfFile);
    formData.append('rules', JSON.stringify(rules));

    try {
      const response = await fetch('http://localhost:3001/check', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (data.results) {
        setResults(data.results);
      } else {
        alert('Error: ' + data.error);
      }
    } catch (error) {
      alert('Error checking PDF');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="border-b border-slate-700 bg-slate-800/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            PDF Compliance Checker
          </h1>
          <p className="text-slate-400 text-sm mt-1">Verify your documents against custom rules using AI</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Upload & Rules */}
          <div className="lg:col-span-1">
            <div className="space-y-6">
              {/* Upload Section */}
              <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700 hover:border-blue-500 transition-all duration-300 shadow-xl">
                <div className="flex flex-col items-center justify-center">
                  <Upload className="w-12 h-12 text-blue-400 mb-4" />
                  <label className="cursor-pointer w-full">
                    <div className="text-center">
                      <p className="text-white font-semibold mb-2">Upload PDF</p>
                      <p className="text-slate-400 text-xs mb-4">Click to select file (2-10 pages)</p>
                      <input 
                        type="file" 
                        accept=".pdf" 
                        onChange={handleFileChange} 
                        className="hidden"
                      />
                      <div className="bg-blue-500/20 border-2 border-dashed border-blue-400 rounded-lg py-3 px-4 hover:bg-blue-500/30 transition">
                        <p className="text-blue-300 text-sm font-medium">
                          {pdfFile ? pdfFile.name : 'Choose PDF'}
                        </p>
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Rules Section */}
              <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-xl">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full mr-3"></div>
                  Validation Rules
                </h2>
                <div className="space-y-3">
                  {rules.map((rule, index) => (
                    <div key={index}>
                      <label className="text-slate-300 text-xs font-semibold uppercase tracking-wider block mb-2">
                        Rule {index + 1}
                      </label>
                      <input
                        type="text"
                        value={rule}
                        onChange={(e) => handleRuleChange(index, e.target.value)}
                        placeholder={`e.g., Document must have a ${['skills', 'experience', 'contact'][index]} section`}
                        className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                      />
                    </div>
                  ))}
                </div>

                {/* Check Button */}
                <button
                  onClick={handleCheck}
                  disabled={loading}
                  className="w-full mt-6 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 disabled:from-slate-600 disabled:to-slate-600 text-white font-bold py-3 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-blue-500/50"
                >
                  {loading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Check Document
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Main Content - Results */}
          <div className="lg:col-span-3">
            {results.length === 0 ? (
              <div className="bg-slate-800 rounded-2xl p-12 border border-slate-700 border-dashed flex flex-col items-center justify-center min-h-96 shadow-xl">
                <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-8 h-8 text-slate-500" />
                </div>
                <p className="text-slate-400 text-center">
                  Upload a PDF and enter your validation rules to get started
                </p>
              </div>
            ) : (
              <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-xl overflow-hidden">
                <h2 className="text-xl font-bold text-white px-6 py-4 flex items-center border-b border-slate-700 bg-slate-800/50">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-3"></div>
                  Validation Results
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-700/50 border-b border-slate-700">
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-300 uppercase tracking-wider w-20">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-300 uppercase tracking-wider w-48">Rule</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-300 uppercase tracking-wider">Evidence</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-300 uppercase tracking-wider">Reasoning</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-slate-300 uppercase tracking-wider w-28">Confidence</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((result, index) => (
                        <tr
                          key={index}
                          className={`border-b border-slate-700 transition-colors duration-200 ${
                            result.status === 'pass'
                              ? 'hover:bg-green-500/10 bg-green-500/5'
                              : 'hover:bg-red-500/10 bg-red-500/5'
                          }`}
                        >
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              {result.status === 'pass' ? (
                                <>
                                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                                  <span className="px-2 py-1 rounded text-xs font-bold bg-green-500/20 text-green-300 whitespace-nowrap">
                                    PASS
                                  </span>
                                </>
                              ) : (
                                <>
                                  <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                                  <span className="px-2 py-1 rounded text-xs font-bold bg-red-500/20 text-red-300 whitespace-nowrap">
                                    FAIL
                                  </span>
                                </>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <p className="text-sm font-semibold text-white break-words">
                              {result.rule}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <p className="text-sm text-slate-300 italic text-slate-400 break-words">
                              {result.evidence}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <p className="text-sm text-slate-300 break-words">
                              {result.reasoning}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex flex-col items-center gap-2">
                              <span className="font-bold text-white text-sm">{result.confidence}%</span>
                              <div className="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
                                <div
                                  className={`h-full transition-all duration-500 ${
                                    result.confidence >= 80
                                      ? 'bg-green-500'
                                      : result.confidence >= 50
                                      ? 'bg-yellow-500'
                                      : 'bg-red-500'
                                  }`}
                                  style={{ width: `${result.confidence}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}