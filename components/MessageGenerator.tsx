import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { leadService } from '../services/api';
import { Lead, MessageRequest } from '../types';
import { Loader2, Copy, Check, Send, Phone, Mail, MessageSquare } from 'lucide-react';

interface Props {
  lead: Lead;
}

const MessageGenerator: React.FC<Props> = ({ lead }) => {
  const { register, handleSubmit, watch } = useForm<MessageRequest>({
    defaultValues: {
      channel: 'email',
      tone: 'friendly'
    }
  });

  const [generatedMessage, setGeneratedMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string|null>(null);

  const selectedChannel = watch('channel');

  const onSubmit = async (data: any) => {
    setLoading(true);
    setGeneratedMessage('');
    setError(null);
    try {
      const response = await leadService.generateMessage({
        lead,
        channel: data.channel.toLowerCase(),
        tone: data.tone.toLowerCase()
      });
      setGeneratedMessage(response.message);
    } catch (err) {
      console.error(err);
      setError("Failed to generate message. Check if backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const ChannelIcon = () => {
    switch(selectedChannel) {
      case 'email': return <Mail className="w-4 h-4" />;
      case 'sms': return <MessageSquare className="w-4 h-4" />;
      case 'call': return <Phone className="w-4 h-4" />;
      default: return <Mail className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Channel</label>
            <select 
              {...register('channel')}
              className="w-full rounded-lg border-gray-300 border p-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-gray-50"
            >
              <option value="email">Email</option>
              <option value="sms">SMS</option>
              <option value="call">Call Script</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Tone</label>
            <select 
              {...register('tone')}
              className="w-full rounded-lg border-gray-300 border p-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-gray-50"
            >
              <option value="friendly">Friendly</option>
              <option value="formal">Formal</option>
              <option value="premium">Premium</option>
            </select>
          </div>
        </div>
        
        <button 
          type="submit" 
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-primary-700 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-primary-800 transition-colors disabled:opacity-70 disabled:cursor-not-allowed shadow-md shadow-primary-500/20"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          {loading ? 'Drafting...' : 'Generate Draft'}
        </button>
      </form>

      {error && (
         <div className="text-red-600 text-xs bg-red-50 p-2 rounded">{error}</div>
      )}

      {generatedMessage && (
        <div className="flex-1 flex flex-col animate-in slide-in-from-bottom-2 duration-300">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase flex items-center gap-1">
              <ChannelIcon /> Generated Content
            </span>
            <button 
              onClick={handleCopy}
              className="text-xs flex items-center gap-1 text-primary-600 hover:text-primary-800 font-medium"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy Text'}
            </button>
          </div>
          
          <div className="flex-1 bg-white border border-gray-200 rounded-xl p-4 shadow-inner overflow-y-auto text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
            {generatedMessage}
          </div>
          
          <div className="mt-4 flex gap-2">
            {selectedChannel === 'email' && (
              <>
                <a 
                  href={`mailto:${lead.Email}?subject=Regarding your interest&body=${encodeURIComponent(generatedMessage)}`} 
                  className="flex-1 bg-primary-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <Send className="w-4 h-4" /> Send Email
                </a>
                <button 
                  onClick={() => alert('Email scheduled for optimal send time (feature demo)')}
                  className="px-4 bg-white border border-gray-300 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
                >
                  Schedule
                </button>
              </>
            )}
            {selectedChannel === 'sms' && (
              <button 
                onClick={() => alert(`SMS would be sent to lead's phone (feature demo)`)}
                className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageSquare className="w-4 h-4" /> Send SMS
              </button>
            )}
            {selectedChannel === 'call' && (
              <button 
                onClick={() => alert('Call scheduled in CRM (feature demo)')}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <Phone className="w-4 h-4" /> Schedule Call
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageGenerator;