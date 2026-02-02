import React from 'react';
import Papa from 'papaparse';
import { UploadCloud, FileJson, FileSpreadsheet } from 'lucide-react';
import { useLeadStore } from '../store/useLeadStore';
import { Lead } from '../types';

const FileUpload: React.FC = () => {
  const setLeads = useLeadStore((state) => state.setLeads);

  // Maps common CSV headers to backend snake_case fields
  const mapKey = (key: string): string => {
    const normalize = key.toLowerCase().trim();
    const map: Record<string, string> = {
      'lead source': 'lead_source',
      'age bracket': 'age_bracket',
      'income bracket': 'income_bracket',
      'household type': 'household_type',
      'persona': 'persona',
      'project interest': 'project_interest',
      'price band': 'preferred_price_band',
      'preferred price band': 'preferred_price_band',
      'urgency': 'urgency_level',
      'urgency level': 'urgency_level',
      'website visits': 'website_visits',
      'time on site': 'time_on_site_minutes',
      'finance page views': 'finance_page_views',
      'email opens': 'email_opens',
      'email clicks': 'email_clicks',
      'display visits': 'display_village_visits',
      'unit size interest': 'lot_size_interest',
      'lot size interest': 'lot_size_interest',
      'sales interactions': 'sales_interactions',
      'response time': 'response_time_hours',
      'lead age': 'lead_age_days',
      'brochure': 'brochure_downloaded',
      'private viewing': 'booked_site_tour',
      'site tour': 'booked_site_tour',
      'event attended': 'attended_event',
      'spoke with sales': 'spoke_with_sales',
      'preapproved': 'finance_preapproved',
      'budget match': 'budget_match'
    };
    return map[normalize] || key; // Return mapped key or original if no match
  };

  const processData = (rawData: any[]) => {
    try {
      const processedLeads: Lead[] = rawData.map((row: any, index: number) => {
        const newLead: any = { id: index + 1 };
        
        Object.keys(row).forEach((key) => {
          const mappedKey = mapKey(key);
          let value = row[key];

          // Force integer types for numeric fields
          const intFields = [
            'website_visits', 'time_on_site_minutes', 'finance_page_views',
            'email_opens', 'email_clicks', 'display_village_visits',
            'lot_size_interest', 'sales_interactions', 'response_time_hours',
            'lead_age_days', 'brochure_downloaded', 'booked_site_tour',
            'attended_event', 'spoke_with_sales', 'finance_preapproved',
            'budget_match'
          ];

          if (intFields.includes(mappedKey)) {
            value = parseInt(value, 10);
            if (isNaN(value)) value = 0;
          }

          newLead[mappedKey] = value;
        });

        // Set defaults for missing critical fields to avoid 422 errors
        newLead.lead_source = newLead.lead_source || 'Unknown';
        newLead.persona = newLead.persona || 'General';
        newLead.urgency_level = newLead.urgency_level || 'Medium';
        
        // Remove unwanted fields that aren't in the backend schema
        delete newLead.lead_id;
        delete newLead.converted;

        return newLead as Lead;
      });

      setLeads(processedLeads);
    } catch (err) {
      console.error("Mapping error:", err);
      alert("Error processing data format.");
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type === 'application/json' || file.name.endsWith('.json')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const result = e.target?.result as string;
          const json = JSON.parse(result);
          const data = Array.isArray(json) ? json : (json.data || json.leads || [json]);
          processData(data);
        } catch (err) {
          alert('Failed to parse JSON file.');
        }
      };
      reader.readAsText(file);
      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => processData(results.data),
      error: () => alert('Failed to parse CSV file.')
    });
  };

  return (
    <div className="w-full group">
      <label className="flex flex-col items-center justify-center w-full h-44 border-2 border-primary-200 border-dashed rounded-xl cursor-pointer bg-white hover:bg-primary-50 hover:border-primary-400 transition-all duration-300 shadow-sm">
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <div className="p-4 bg-primary-100 rounded-full mb-4 group-hover:scale-110 group-hover:bg-primary-200 transition-all duration-300">
             <UploadCloud className="w-8 h-8 text-primary-600" />
          </div>
          <p className="mb-2 text-sm text-gray-700 font-medium">
            <span className="font-bold text-primary-700">Click to upload</span> or drag and drop
          </p>
          <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
            <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded border border-gray-100">
              <FileSpreadsheet className="w-3 h-3 text-green-600"/> CSV
            </span>
            <span className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded border border-gray-100">
              <FileJson className="w-3 h-3 text-green-600"/> JSON
            </span>
          </div>
        </div>
        <input type="file" accept=".csv,.json,application/json,text/csv" className="hidden" onChange={handleFileUpload} />
      </label>
    </div>
  );
};

export default FileUpload;