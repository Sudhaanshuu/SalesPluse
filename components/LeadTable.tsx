import React, { useMemo, useState } from 'react';
import { useLeadStore } from '../store/useLeadStore';
import { Lead } from '../types';
import { ArrowUpDown, Eye, User } from 'lucide-react';

const LeadTable: React.FC = () => {
  const { leads, setSelectedLead } = useLeadStore();
  const [sortField, setSortField] = useState<keyof Lead | null>('score_probability');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const handleSort = (field: keyof Lead) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedLeads = useMemo(() => {
    if (!sortField) return leads;
    return [...leads].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      
      if (aVal === bVal) return 0;
      if (aVal === undefined || aVal === null) return 1;
      if (bVal === undefined || bVal === null) return -1;

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortDirection === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });
  }, [leads, sortField, sortDirection]);

  const getTierColor = (tier?: string) => {
    switch (tier?.toLowerCase()) {
      case 'high': return 'bg-green-100 text-green-700 border-green-200 ring-1 ring-green-600/20';
      case 'medium': return 'bg-yellow-50 text-yellow-700 border-yellow-200 ring-1 ring-yellow-600/20';
      case 'low': return 'bg-red-50 text-red-600 border-red-100 ring-1 ring-red-600/10';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  if (leads.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-xl border border-gray-100 shadow-sm mt-4">
        <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
           <User className="w-8 h-8 text-primary-300" />
        </div>
        <h3 className="text-lg font-medium text-gray-900">No leads uploaded</h3>
        <p className="text-gray-500 mt-1">Upload a CSV or JSON file to get started.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm bg-white mt-4">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-white">
            <tr>
              {[
                { label: 'Name', key: 'Name' },
                { label: 'Company', key: 'Company' },
                { label: 'Lead Source', key: 'lead_source' },
                { label: 'Email', key: 'Email' },
                { label: 'Score', key: 'score_probability' },
                { label: 'Tier', key: 'score_tier' }
              ].map((header) => (
                <th 
                  key={header.key}
                  scope="col" 
                  className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-50 transition-colors border-b-2 border-transparent hover:border-primary-100"
                  onClick={() => handleSort(header.key as keyof Lead)}
                >
                  <div className="flex items-center gap-1">
                    {header.label}
                    <ArrowUpDown className="w-3 h-3 text-gray-300" />
                  </div>
                </th>
              ))}
              <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-50">
            {sortedLeads.map((lead, idx) => (
              <tr 
                key={lead.id || idx} 
                className="hover:bg-green-50/50 transition-colors cursor-pointer group"
                onClick={() => setSelectedLead(lead)}
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-primary-50 text-primary-700 flex items-center justify-center text-xs font-bold mr-3 border border-primary-100">
                      {lead.Name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-gray-900">{lead.Name || 'Unknown'}</div>
                      <div className="text-xs text-gray-500">{lead.Role || 'N/A'}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{lead.Company || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                  <span className="px-2 py-1 bg-gray-50 rounded text-gray-600 border border-gray-100 text-xs">
                    {lead.lead_source || 'N/A'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{lead.Email || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {lead.score_probability !== undefined ? (
                    <div className="flex items-center gap-2">
                       <div className="w-16 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${lead.score_probability > 0.65 ? 'bg-green-500' : lead.score_probability > 0.4 ? 'bg-yellow-500' : 'bg-red-500'}`}
                            style={{ width: `${(lead.score_probability * 100).toFixed(0)}%` }}
                          ></div>
                       </div>
                       <span className={`text-sm font-bold ${lead.score_probability > 0.65 ? 'text-green-700' : lead.score_probability > 0.4 ? 'text-yellow-700' : 'text-red-700'}`}>
                         {(lead.score_probability * 100).toFixed(0)}%
                       </span>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 italic">Pending</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {lead.score_tier ? (
                    <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-bold rounded-full ${getTierColor(lead.score_tier)}`}>
                      {lead.score_tier}
                    </span>
                  ) : (
                    <span className="text-gray-300">-</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button onClick={(e) => { e.stopPropagation(); setSelectedLead(lead); }} className="text-gray-400 hover:text-primary-600 hover:bg-primary-50 p-2 rounded-full transition-all">
                    <Eye className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeadTable;