import {DEFAULT_SKILLS_MODEL,SKILLS_MODEL_CHOICES,modelSuggestions,isTextGenerationModel} from '@/constants/skills-models';
import { AppSettings } from '@/types';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Sparkles, Save, ExternalLink } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';

interface GeminiSettingsProps {
  loading: boolean;
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  geminiKey: string;
  setGeminiKey: (key: string) => void;
}

export default function GeminiSettings({
  loading,
  settings,
  updateSettings,
  geminiKey,
  setGeminiKey,
}: GeminiSettingsProps) {
  const [model,setModel]=useState(settings.geminiSkillsModel||''),[models,setModels]=useState<string[]>([]),[checking,setChecking]=useState(false),[status,setStatus]=useState('');
  const controller=useRef<AbortController|null>(null);
  useEffect(()=>()=>controller.current?.abort(),[]);
  useEffect(()=>{setModel(settings.geminiSkillsModel||'')},[settings.geminiSkillsModel]);
  async function check(mode:'list'|'test'){
    controller.current?.abort();const abort=new AbortController();controller.current=abort;setChecking(true);setStatus('Đang kiểm tra với Gemini…');
    try{
      const response=await fetch('/api/skills/connection',{method:'POST',headers:{'Content-Type':'application/json','x-gemini-api-key':geminiKey.trim(),...(model.trim()?{'x-gemini-model':model.trim()}:{})},body:JSON.stringify({mode}),signal:abort.signal});
      const data=await response.json();if(!response.ok)throw new Error(data.error?.message||'Chưa kiểm tra được kết nối.');
      if(Array.isArray(data.models))setModels(data.models);
      if(!model&&data.model)setModel(data.model);
      setStatus(data.message+(data.available===false?' Model đang chọn không có trong danh sách. Hãy chọn một model bên dưới.':''));
    }catch(e){if(!abort.signal.aborted)setStatus(e instanceof Error?e.message:'Chưa kiểm tra được kết nối.')}finally{if(!abort.signal.aborted)setChecking(false)}
  }
  const [showApiKeys, setShowApiKeys] = useState(false);

  const handleSaveGeminiKey = async () => {
    if(!isTextGenerationModel(model.trim())){toast.error('Chọn model Gemini tạo văn bản trước khi lưu.');return}
    try{await updateSettings({ geminiApiKey: geminiKey.trim() || undefined, geminiSkillsModel:model.trim()||undefined });toast.success('Gemini API key saved')}catch{toast.error('Chưa lưu được Gemini key. Hãy thử lại.')}
  };

  return (
    <div id="gemini-settings">
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles size={20} className="text-accent" />
          Google Gemini AI
        </CardTitle>
        <button data-intent="secondary"
          onClick={() => setShowApiKeys(!showApiKeys)}
          className="text-xs text-muted hover:text-muted"
        >
          {showApiKeys ? 'Hide' : 'Show'}
        </button>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted mb-4">
          Một model Gemini đã chọn dùng chung cho Skills, đánh giá transcript, Reading, Roleplay và phiên âm từ. Không có key vẫn luyện được 9 dạng bài biên soạn.
        </p>
        <div className="space-y-3">
          <Input
            label="Gemini API key"
            disabled={loading}
            autoComplete="off"
            type={showApiKeys ? 'text' : 'password'}
            value={geminiKey}
            onChange={(e) => setGeminiKey(e.target.value)}
            placeholder="Enter your Google Gemini API key"
          />
          <div className="flex items-center gap-2 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <ExternalLink size={16} className="text-accent flex-shrink-0" />
            <p className="text-sm">
              Manage your key at{' '}
              <a 
                href="https://aistudio.google.com/app/apikey" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-accent hover:text-accent underline font-medium"
              >
                Google AI Studio →
              </a>
            </p>
          </div>
          <label className="club-form-row">Model Gemini cho toàn website
            <input aria-label="Model Gemini" list="gemini-skills-models" value={model} onChange={e=>setModel(e.target.value)} placeholder={DEFAULT_SKILLS_MODEL} autoComplete="off"/>
            <datalist id="gemini-skills-models">{modelSuggestions(models).map(name=><option key={name} value={name}>{SKILLS_MODEL_CHOICES.find(m=>m.id===name)?.label||name}{models.includes(name)?' · key đã liệt kê':''}</option>)}</datalist>
          </label>
          <div className="club-form-row"><label htmlFor="skills-model-preset">Chọn nhanh model Gemini</label><select id="skills-model-preset" value={SKILLS_MODEL_CHOICES.some(m=>m.id===model)?model:''} onChange={e=>{if(e.target.value)setModel(e.target.value)}}><option value="" disabled>Model khác / nhập tên ở trên</option>{SKILLS_MODEL_CHOICES.map(m=><option key={m.id} value={m.id}>{m.label}</option>)}</select></div>
          <p className="club-small">Mặc định: Gemini 3.5 Flash-Lite. Danh sách gợi ý chưa xác nhận quyền của key; dùng “Thử model” để kiểm tra. Model 3.5 Flash cũ được Google chuyển sang 3.6 Flash. Bấm Lưu model AI để áp dụng.</p>
          <div className="club-inline"><button data-intent="secondary" type="button" className="club-button secondary" disabled={checking||!geminiKey.trim()} onClick={()=>void check('list')}>Kiểm tra key & tải model</button><button data-intent="secondary" type="button" className="club-button secondary" disabled={checking||!geminiKey.trim()||!isTextGenerationModel(model.trim())} onClick={()=>void check('test')}>Thử model</button></div>
          <p className="club-small">Kiểm tra chỉ gửi yêu cầu mẫu, không gửi bài học. Thử model có thể dùng một ít hạn mức API. Key lưu trên thiết bị; không cần gửi key vào chat.</p>
          {status?<p role="status" className="club-note">{status}</p>:null}
          <div className="club-inline"><button data-intent="secondary" type="button" className="club-button secondary" disabled={!isTextGenerationModel(model.trim())} onClick={()=>void updateSettings({geminiSkillsModel:model.trim()}).then(()=>toast.success('Đã lưu model AI')).catch(()=>toast.error('Chưa lưu được model. Hãy thử lại.'))}>Lưu model AI</button>
          <Button disabled={loading} onClick={handleSaveGeminiKey} icon={<Save size={14} />}>
            Save Gemini Key
          </Button></div>
        </div>
      </CardContent>
    </Card>
    </div>
  );
}
