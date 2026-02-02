import React, { useState } from 'react';
import { useLeadStore } from '../store/useLeadStore';
import { leadService } from '../services/api';
import LeadTable from '../components/LeadTable';
import FileUpload from '../components/FileUpload';
import { Play, Loader2, Download, Trash2, Filter, FileText, AlertTriangle, XCircle, CheckCircle2 } from 'lucide-react';

const LeadListPage: React.FC = () => {
  const { leads, updateLeadsWithScores, clearLeads } = useLeadStore();
  const [scoring, setScoring] = useState(false);
  const [error, setError] = useState<React.ReactNode | null>(null);
  
  // Calculate stats for header
  const unscoredCount = leads.filter(l => l.score_probability === undefined).length;

  const handleScoreLeads = async () => {
    if (leads.length === 0) return;
    setScoring(true);
    setError(null);
    try {
      const scores = await leadService.scoreLeads(leads);
      updateLeadsWithScores(scores);
    } catch (err: any) {
      console.error("Failed to score", err);
      
      if (err.code === "ERR_NETWORK") {
        setError(
          <div>
            <strong>Connection Failed.</strong> The frontend cannot reach <code>http://localhost:8000</code>.
            <ul className="list-disc pl-5 mt-2 text-xs space-y-1">
              <li>Ensure <code>main.py</code> is running (<code>uvicorn main:app --reload</code>).</li>
              <li>
                <strong>CORS Issue:</strong> You must add <code>CORSMiddleware</code> to your <code>main.py</code>.
                <pre className="bg-red-100 p-2 rounded mt-1 overflow-x-auto">
                  app.add_middleware(CORSMiddleware, allow_origins=["*"]...)
                </pre>
              </li>
            </ul>
          </div>
        );
      } else if (err.response?.status === 422) {
        setError(
          <div>
            <strong>Data Validation Error (422).</strong> The backend rejected the data format.
            <p className="mt-1 text-xs">Ensure your CSV headers match the required fields (e.g., 'Lead Source', 'Website Visits'). Check the browser console for details.</p>
          </div>
        );
      } else {
        setError(err.message || "Unknown error occurred.");
      }
    } finally {
      setScoring(false);
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <div>
           <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Buyer Management</h1>
           <p className="text-sm text-gray-500 mt-1">
             {leads.length > 0 
               ? `${leads.length} buyers loaded • ${unscoredCount} pending analysis` 
               : "Upload your buyer data to begin AI analysis"}
           </p>
        </div>
        <div className="flex gap-2">
           {leads.length > 0 && (
             <button 
                onClick={clearLeads}
                className="px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-100 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" /> Clear
              </button>
           )}
           <button className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 hover:border-primary-300 hover:text-primary-700 rounded-lg transition-all flex items-center gap-2">
             <Filter className="w-4 h-4" /> Filter
           </button>
           <button className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 hover:border-primary-300 hover:text-primary-700 rounded-lg transition-all flex items-center gap-2">
             <Download className="w-4 h-4" /> Export
           </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-red-900">
            {error}
          </div>
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
            <XCircle className="w-5 h-5" />
          </button>
        </div>
      )}

      {leads.length === 0 && (
        <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm max-w-2xl mx-auto w-full mt-10">
          <div className="text-center mb-8">
             <div className="w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-3 border border-primary-100">
               <FileText className="w-6 h-6 text-primary-600" />
             </div>
             <h3 className="text-xl font-bold text-gray-900">Import Your Data</h3>
             <p className="text-gray-500 text-sm mt-1">Supports CSV or JSON files</p>
          </div>
          
          <FileUpload />
          
          <div className="mt-8 pt-6 border-t border-gray-100">
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Supported Formats</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-xs font-medium text-gray-700 block mb-1">CSV (Comma Separated)</span>
                <div className="bg-gray-50 text-gray-500 p-3 rounded-lg font-mono text-[10px] border border-gray-100">
                  Name,Email,Company,Lead Source<br/>
                  John Doe,john@acme.com,Acme,Web
                </div>
              </div>
              <div>
                <span className="text-xs font-medium text-gray-700 block mb-1">JSON (Array of Objects)</span>
                <div className="bg-gray-50 text-gray-500 p-3 rounded-lg font-mono text-[10px] border border-gray-100">
                  [<br/>
                  &nbsp;&nbsp;{`{"Name": "John", "lead_source": "Web"}`}<br/>
                  ]
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {leads.length > 0 && (
        <>
          <div className="bg-gradient-to-r from-primary-600 to-green-500 p-1 rounded-xl shadow-md">
            <div className="bg-white p-4 rounded-[10px] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600 border border-green-100">
                  <Play className="w-5 h-5 ml-0.5" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">AI Scoring Engine</h3>
                  <p className="text-xs text-gray-500">Run prediction model on {unscoredCount} pending buyers</p>
                </div>
              </div>
              <button 
                onClick={handleScoreLeads}
                disabled={scoring || unscoredCount === 0}
                className="px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-all shadow-lg shadow-primary-500/30 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 transform active:scale-95"
              >
                {scoring ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
                {scoring ? "Processing..." : "Score Buyers"}
              </button>
            </div>
          </div>
          
          <LeadTable />
        </>
      )}
    </div>
  );
};

export default LeadListPage;