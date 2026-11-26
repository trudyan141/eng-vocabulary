'use client';
import './cloud-learning.css';
import {useState, useEffect, useCallback} from 'react';
import Card from '@/components/ui/Card';
import Popup from '@/components/ui/Popup';
import {useCloud} from './CloudProvider';
import {browserAuth,cloudConfigured} from '@/lib/cloud/auth-browser';
import {currentScope,freezeScope,SCOPE_KEY} from '@/lib/cloud/scope';
import {
  adoptGuest,
  resolveConflict,
  getGuestAdoptionPreview,
  getScopeStats,
  type AdoptPreview,
  type ScopeStats,
  syncCounts,
} from '@/lib/cloud/sync';
import {flushLearningStorage} from '@/lib/cloud/storage';
import {clearPwaCacheAndReload} from '@/lib/pwa/refresh';
import {adoptGuestToeicData,ensureToeicCloudSynced} from '@/lib/toeic/storage';
import {ensureIeltsCloudSynced} from '@/lib/ielts/storage';
import {syncAiDrillsWithCloud} from '@/lib/ielts/ai-drills-storage';
import {getRawDB} from '@/services/storage';
import type {CloudConflict} from '@/lib/cloud/types';
import {
  CloudCheck,
  CloudUpload,
  CloudOff,
  RefreshCw,
  BookOpen,
  Layers,
  Sparkles,
  GitMerge,
  CheckCircle2,
  Database,
  Smartphone,
} from 'lucide-react';

function branchSummary(value:unknown,deleted=false){
 if(deleted)return 'Đã xóa ở bản này';if(!value||typeof value!=='object')return 'Bản này chưa có nội dung';const v=value as Record<string,unknown>;const date=typeof v.updatedAt==='number'?new Date(v.updatedAt).toLocaleString('vi-VN'):null;const snippets:string[]=[];
 const visit=(node:unknown,depth=0)=>{if(depth>5||snippets.length>=3||!node||typeof node!=='object')return;for(const [key,item] of Object.entries(node)){if(['draft','paragraph','text'].includes(key)&&typeof item==='string'&&item.trim())snippets.push(item.slice(0,180));else if(item&&typeof item==='object')visit(item,depth+1);if(snippets.length>=3)break}};visit(value);return [date?`Cập nhật ${date}`:'Thời điểm chưa được ghi nhận',...snippets].join(' · ');
}

export default function AccountSettings(){
 const cloud=useCloud(),
  [busy,setBusy]=useState(false),
  [error,setError]=useState(''),
  [notice,setNotice]=useState(''),
  [popup,setPopup]=useState<'details'|'adopt'|'conflicts'|'delete'|null>(null),
  [conflicts,setConflicts]=useState<CloudConflict[]>([]),
  [preview,setPreview]=useState<AdoptPreview|null>(null),
  [previewLoading,setPreviewLoading]=useState(false),
  [stats,setStats]=useState<ScopeStats>({words:0,cards:0,lessons:0}),
  [guestStats,setGuestStats]=useState<ScopeStats>({words:0,cards:0,lessons:0});

 const work=async(fn:()=>Promise<void>)=>{if(busy)return;setBusy(true);setError('');try{await fn()}catch(e){setError(e instanceof Error?e.message:'Chưa thực hiện được. Thử lại.')}finally{setBusy(false)}};

 const refreshData=useCallback(async()=>{
  try{
   const userScope=currentScope();
   const s=await getScopeStats(userScope);
   setStats(s);
   const g=await getScopeStats('guest');
   setGuestStats(g);
   if(userScope.startsWith('user:')){
    const p=await getGuestAdoptionPreview();
    setPreview(p);
   }
  }catch{}
 },[]);

 useEffect(()=>{
  void refreshData();
  const onChange=()=>{void refreshData()};
  window.addEventListener('cloud-local-change',onChange);
  window.addEventListener('cloud-remote-change',onChange);
  return()=>{
   window.removeEventListener('cloud-local-change',onChange);
   window.removeEventListener('cloud-remote-change',onChange);
  };
 },[refreshData,cloud?.status.lastSync]);

 const login=()=>work(async()=>{await flushLearningStorage();const origin=process.env.NEXT_PUBLIC_APP_URL||location.origin;const dev=new Set(['localhost','127.0.0.1','0.0.0.0']);const isDevMatch=(()=>{try{const a=new URL(origin);return dev.has(a.hostname)&&dev.has(location.hostname)&&a.port===location.port}catch{return false}})();if(new URL(origin).origin!==location.origin&&!isDevMatch)throw Error('NEXT_PUBLIC_APP_URL khác địa chỉ đang mở. Dùng đúng origin đã cấu hình.');const {error}=await browserAuth().auth.signInWithOAuth({provider:'google',options:{redirectTo:`${location.origin}/auth/callback`}});if(error)throw Error('Chưa mở được đăng nhập Google. Kiểm tra cấu hình provider.')});
 const signout=()=>work(async()=>{await flushLearningStorage();const {error}=await browserAuth().auth.signOut({scope:'local'});if(error)throw Error('Chưa đăng xuất được. Thử lại khi có mạng.');freezeScope();localStorage.setItem(SCOPE_KEY,'guest');location.assign('/settings')});
 const showConflicts=()=>work(async()=>{const db=await getRawDB();setConflicts(await db.getAllFromIndex('cloudConflicts','by-scope',currentScope()));setPopup('conflicts')});

 const openAdoptModal=async()=>{
  setPreviewLoading(true);
  setPopup('adopt');
  try{
   const p=await getGuestAdoptionPreview();
   setPreview(p);
  }finally{
   setPreviewLoading(false);
  }
 };

 const handleAdopt=()=>work(async()=>{
  await adoptGuest();
  setPopup(null);
  await refreshData();
  const counts=await syncCounts();
  setNotice(`Đã nạp ${preview?.newWords||0} từ mới và ${preview?.newCards||0} thẻ ôn tập vào hàng đợi (${counts.pending} thay đổi chờ gửi). Hãy bấm nút "Đồng bộ ngay" bên dưới để lưu lên Cloud Database!`);
 });

 const handleSyncNow=()=>work(async()=>{
  await adoptGuestToeicData();
  await ensureToeicCloudSynced();
  await ensureIeltsCloudSynced();
  await syncAiDrillsWithCloud();
  await cloud?.sync();
  await refreshData();
  setNotice('Đã đồng bộ thành công lên Cloud Database! Tất cả dữ liệu máy, TOEIC, IELTS và Cloud hoàn toàn đồng nhất.');
 });

 const handleClearPwaCache=()=>work(async()=>{
  setNotice('Đang xóa cache PWA, đồng bộ dữ liệu & tải lại ứng dụng...');
  await clearPwaCacheAndReload();
 });

 const isGuest=currentScope()==='guest';
 const pendingCount=cloud?.status.pending||0;
 const isSyncing=cloud?.status.phase==='syncing';

 return <Card className="cloud-section">
  <h2>Tài khoản & đồng bộ</h2>
  <p className="club-sub">{cloud?.user?.email|| (isGuest?'Bạn đang học khách trên thiết bị này.':'Dữ liệu tài khoản trên thiết bị · đang offline')}</p>

  {!cloudConfigured()?(
   <p className="club-note">Đăng nhập chưa được cấu hình. Điền env và chạy SQL theo docs/work/learning-cloud-sync/ENV-SETUP.md; học khách vẫn được lưu.</p>
  ):isGuest?(
   <>
    <p className="club-note">Bạn đang học ở chế độ khách trên thiết bị này. Đăng nhập để đồng bộ toàn bộ dữ liệu vào tài khoản Google, học mọi lúc trên điện thoại và máy tính.</p>
    <div className="club-inline mt-3">
     <button data-intent="primary" className="club-button" disabled={busy} onClick={()=>void login()}>Tiếp tục với Google</button>
     <button data-intent="secondary" className="club-button secondary" onClick={()=>setPopup('details')}>
      <Database className="mr-1.5 inline" size={16}/>
      Dữ liệu trên máy ({guestStats.words} từ)
     </button>
    </div>
   </>
  ):(
   <>
    <p role="status" className="club-note">
     {isSyncing?'Đang đồng bộ…':cloud?.status.phase==='synced'?'Đã đồng bộ':cloud?.status.phase==='offline'?'Đang offline — thay đổi chờ gửi được giữ trên máy':'Đã lưu trên máy'} · {pendingCount} thay đổi chờ gửi{cloud?.status.lastSync?` · Lần cuối ${new Date(cloud.status.lastSync).toLocaleString('vi-VN')}`:''}
    </p>

    {notice&&(
     <div className="cloud-banner notice" role="status">
      <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5"/>
      <div>{notice}</div>
     </div>
    )}

    <div className="club-inline mt-3">
     <button
      data-intent={pendingCount>0?'primary':'secondary'}
      className={`club-button ${pendingCount>0?'':'secondary'}`}
      disabled={busy||isSyncing}
      onClick={()=>void handleSyncNow()}
     >
      {isSyncing?<RefreshCw className="animate-spin mr-1.5 inline" size={16}/>:<CloudUpload className="mr-1.5 inline" size={16}/>}
      Đồng bộ ngay {pendingCount>0?`(${pendingCount})`:''}
     </button>
     <button
      data-intent="secondary"
      className="club-button secondary"
      onClick={()=>setPopup('details')}
     >
      <Database className="mr-1.5 inline" size={16}/>
      Dữ liệu tài khoản ({stats.words} từ)
     </button>
     <button
      data-intent="secondary"
      className="club-button secondary"
      disabled={busy}
      onClick={()=>void openAdoptModal()}
     >
      <GitMerge className="mr-1.5 inline" size={16}/>
      Gộp dữ liệu khách
     </button>
     <button
      data-intent="secondary"
      className="club-button secondary"
      disabled={busy}
      onClick={()=>void showConflicts()}
     >
      Xung đột ({cloud?.status.conflicts||0})
     </button>
     <button
      data-intent="secondary"
      className="club-button secondary"
      disabled={busy}
      onClick={()=>void handleClearPwaCache()}
     >
      <RefreshCw className="mr-1.5 inline" size={16}/>
      Xóa cache PWA &amp; Tải lại
     </button>
     <button data-intent="secondary" className="club-button quiet" disabled={busy} onClick={()=>void signout()}>Đăng xuất</button>
     <button data-intent="secondary" className="club-button quiet" onClick={()=>setPopup('delete')}>Xóa tài khoản cloud</button>
    </div>
   </>
  )}

  {(error||cloud?.status.error)&&<p role="alert" className="club-error">{error||cloud?.status.error}</p>}

  <Popup open={popup==='details'} onClose={()=>setPopup(null)} title="Dữ liệu tài khoản & Đồng bộ">
   <div className="cloud-compare-container">
    <div className="cloud-sync-status-card">
     <div className="cloud-sync-status-row">
      {isSyncing?(
       <span className="cloud-sync-status-pill" data-phase="syncing"><RefreshCw className="animate-spin" size={16}/> Đang tải lên Cloud Database…</span>
      ):pendingCount>0?(
       <span className="cloud-sync-status-pill" data-phase="pending"><CloudUpload size={16}/> Có {pendingCount} thay đổi chờ gửi</span>
      ):cloud?.status.phase==='offline'?(
       <span className="cloud-sync-status-pill" data-phase="offline"><CloudOff size={16}/> Đang offline — dữ liệu an toàn trên máy</span>
      ):(
       <span className="cloud-sync-status-pill" data-phase="synced"><CloudCheck size={16}/> Đã đồng bộ hoàn tất · Máy & Cloud đồng nhất</span>
      )}
      <span className="cloud-sync-meta">
       {cloud?.status.lastSync?`Lần cuối: ${new Date(cloud.status.lastSync).toLocaleString('vi-VN')}`:'Chưa đồng bộ'}
      </span>
     </div>
     <p className="cloud-sync-meta">
      {pendingCount>0?'Dữ liệu mới trên máy đang chờ bạn bấm "Đồng bộ ngay" để lưu lên cơ sở dữ liệu Cloud.':'0 thay đổi chờ gửi · Toàn bộ từ vựng và tiến trình học đã lưu an toàn trên máy chủ.'}
     </p>
    </div>

    <div className="cloud-stats-grid">
     <div className="cloud-stat-card">
      <div className="cloud-stat-card-head"><BookOpen size={14}/> {isGuest?'Từ vựng máy khách':'Từ vựng tài khoản'}</div>
      <div className="cloud-stat-card-number">{isGuest?guestStats.words:stats.words}</div>
      <div className="cloud-stat-card-desc">{isGuest?'Lưu trên trình duyệt':'Đã lưu trên tài khoản'}</div>
     </div>
     <div className="cloud-stat-card">
      <div className="cloud-stat-card-head"><Layers size={14}/> Thẻ ghi nhớ</div>
      <div className="cloud-stat-card-number">{isGuest?guestStats.cards:stats.cards}</div>
      <div className="cloud-stat-card-desc">Lịch sử ôn tập SRS</div>
     </div>
     <div className="cloud-stat-card">
      <div className="cloud-stat-card-head"><Sparkles size={14}/> Bài học & Luyện</div>
      <div className="cloud-stat-card-number">{isGuest?guestStats.lessons:stats.lessons}</div>
      <div className="cloud-stat-card-desc">Bài đọc, nói & nghe</div>
     </div>
    </div>

    {!isGuest&&(guestStats.words>0||guestStats.cards>0)&&(
     preview?.alreadyAdopted?(
      <div className="cloud-banner guest-hint">
       <CheckCircle2 size={18} className="shrink-0 mt-0.5"/>
       <div>Dữ liệu khách trên thiết bị này ({guestStats.words} từ, {guestStats.cards} thẻ) đã được gộp vào tài khoản của bạn.</div>
      </div>
     ):(
      <div className="cloud-banner guest-hint">
       <Smartphone size={18} className="shrink-0 mt-0.5"/>
       <div>
        Phát hiện dữ liệu học khách trên máy: <strong>{guestStats.words} từ vựng</strong>, <strong>{guestStats.cards} thẻ ghi nhớ</strong>.
       </div>
      </div>
     )
    )}

    <div className="club-inline mt-3">
     {!isGuest&&(
      <button
       data-intent={pendingCount>0?'primary':'secondary'}
       className={`club-button ${pendingCount>0?'':'secondary'}`}
       disabled={busy||isSyncing}
       onClick={()=>void handleSyncNow()}
      >
       {isSyncing?<RefreshCw className="animate-spin mr-1.5 inline" size={16}/>:<CloudUpload className="mr-1.5 inline" size={16}/>}
       Đồng bộ ngay {pendingCount>0?`(${pendingCount})`:''}
      </button>
     )}
     <button data-intent="secondary" className="club-button secondary" onClick={()=>setPopup(null)}>Đóng</button>
    </div>
   </div>
  </Popup>

  <Popup open={popup==='adopt'} onClose={()=>setPopup(null)} title="So sánh & Gộp dữ liệu khách">
   {previewLoading?(
    <p className="club-note">Đang đối chiếu dữ liệu máy khách với tài khoản…</p>
   ):preview?.alreadyAdopted?(
    <div className="cloud-compare-container">
     <div className="cloud-banner guest-hint">
      <CheckCircle2 size={18} className="shrink-0 mt-0.5"/>
      <div>Dữ liệu khách trên thiết bị này đã được gộp vào tài khoản của bạn trước đó. Không có thêm dữ liệu khách mới để gộp.</div>
     </div>
     <div className="club-inline mt-3">
      <button data-intent="secondary" className="club-button" onClick={()=>setPopup(null)}>Đóng</button>
     </div>
    </div>
   ):(!preview||(preview.guestWords===0&&preview.guestCards===0&&preview.guestLessons===0))?(
    <div className="cloud-compare-container">
     <p>Thiết bị này hiện chưa có dữ liệu học khách (0 từ vựng, 0 thẻ ghi nhớ). Toàn bộ dữ liệu đang có đều thuộc về tài khoản này.</p>
     <div className="club-inline mt-3">
      <button data-intent="secondary" className="club-button" onClick={()=>setPopup(null)}>Đóng</button>
     </div>
    </div>
   ):(
    <div className="cloud-compare-container">
     <p className="club-sub">Dưới đây là so sánh chi tiết giữa dữ liệu khách trên máy và tài khoản Cloud:</p>

     <div className="cloud-compare-grid">
      <div className="cloud-compare-col guest">
       <div className="cloud-compare-col-title"><Smartphone size={16}/> Máy khách (Trên máy)</div>
       <div className="cloud-compare-item"><span>Từ vựng:</span><span className="cloud-compare-val">{preview.guestWords} từ</span></div>
       <div className="cloud-compare-item"><span>Thẻ ghi nhớ:</span><span className="cloud-compare-val">{preview.guestCards} thẻ</span></div>
       <div className="cloud-compare-item"><span>Bài học & Luyện:</span><span className="cloud-compare-val">{preview.guestLessons} mục</span></div>
      </div>
      <div className="cloud-compare-col account">
       <div className="cloud-compare-col-title"><Database size={16}/> Tài khoản (Cloud)</div>
       <div className="cloud-compare-item"><span>Từ vựng:</span><span className="cloud-compare-val">{preview.userWords} từ</span></div>
       <div className="cloud-compare-item"><span>Thẻ ghi nhớ:</span><span className="cloud-compare-val">{preview.userCards} thẻ</span></div>
       <div className="cloud-compare-item"><span>Bài học & Luyện:</span><span className="cloud-compare-val">{preview.userLessons} mục</span></div>
      </div>
     </div>

     <div className="cloud-projection-card">
      <div className="cloud-projection-title"><Sparkles size={16}/> Dự kiến kết quả sau khi gộp:</div>
      <ul className="cloud-projection-list">
       <li className="cloud-projection-item">
        <span className="font-semibold text-emerald-700">+{preview.newWords} từ vựng mới</span> sẽ được nạp vào tài khoản.
       </li>
       {preview.overlapWords>0&&(
        <li className="cloud-projection-item">
         <span className="font-medium text-amber-700">{preview.overlapWords} từ đã có sẵn</span> (tự động giữ nguyên bản tài khoản, không tạo từ trùng).
        </li>
       )}
       <li className="cloud-projection-item">
        <span>+{preview.newCards} thẻ ôn tập flashcard</span>
       </li>
       {preview.newLessons>0&&(
        <li className="cloud-projection-item">
         <span>+{preview.newLessons} bài học & tiến trình</span>
        </li>
       )}
       <li className="cloud-projection-item">
        <span>{preview.predictedConflicts===0?'✅ 0 xung đột nội dung':`⚠️ ${preview.predictedConflicts} bản xung đột cần duyệt`}</span>
       </li>
      </ul>
     </div>

     <div className="cloud-step-hint">
      💡 <strong>Quy trình thực hiện:</strong> Bấm <strong>&ldquo;Xác nhận gộp (Chuẩn bị gửi)&rdquo;</strong> để nạp dữ liệu vào hàng đợi trên máy này. Dữ liệu chưa lưu lên Cloud ngay. Sau đó bạn hãy bấm nút <strong>&ldquo;Đồng bộ ngay&rdquo;</strong> ở màn hình chính để gửi lên API và lưu vào database.
     </div>

     <div className="club-inline mt-2">
      <button data-intent="primary" className="club-button" disabled={busy} onClick={()=>void handleAdopt()}>
       Xác nhận gộp (Chuẩn bị gửi)
      </button>
      <button data-intent="secondary" className="club-button secondary" onClick={()=>setPopup(null)}>
       Hủy / Giữ riêng dữ liệu khách
      </button>
     </div>
    </div>
   )}
  </Popup>

  <Popup open={popup==='conflicts'} onClose={()=>setPopup(null)} title="Chọn bản để tiếp tục">
   <p>Hai bản luôn được giữ trong dữ liệu khôi phục trên máy trước khi bạn chọn bản đang học. Không chọn theo điểm cao hơn.</p>
   {conflicts.length?conflicts.map(c=>(
    <section className="club-note cloud-section" key={c.id}>
     <h3 className="cloud-conflict-title">{(c.local as {title?:string})?.title|| (c.kind==='local'&&c.key.startsWith('roleplay_session')?'Buổi luyện nói':c.kind==='local'&&c.key.startsWith('dictation_sessions')?'Bài luyện nghe':c.kind==='readingLearning'?'Tiến trình bài đọc':'Bản học đang lưu')}</h3>
     <p><strong>Máy này:</strong> {branchSummary(c.local)}</p>
     <p><strong>Cloud:</strong> {branchSummary(c.remote,c.remoteDeleted)}</p>
     <div className="club-inline">
      <button data-intent="secondary" className="club-button secondary" disabled={busy} onClick={()=>void work(async()=>{await resolveConflict(c.id,'local');await cloud?.sync();location.reload()})}>Tiếp tục bản máy này</button>
      <button data-intent="secondary" className="club-button secondary" disabled={busy} onClick={()=>void work(async()=>{await resolveConflict(c.id,'remote');await cloud?.sync();location.reload()})}>Tiếp tục bản cloud</button>
     </div>
    </section>
   )):(
    <p>Không có bản xung đột. Các nhánh đã chọn trước đây vẫn được giữ trong phần recovery của file backup ở Cài đặt dữ liệu.</p>
   )}
  </Popup>

  <Popup open={popup==='delete'} onClose={()=>setPopup(null)} title="Xóa tài khoản cloud?">
   <p>Thao tác xóa tài khoản Google liên kết trong ứng dụng và toàn bộ dữ liệu cloud của tài khoản này, không xóa tài khoản Google của bạn. Bản local cũ vẫn nằm riêng trên thiết bị và không tự gửi sang tài khoản mới. Hãy xuất backup trước khi xóa.</p>
   <button data-intent="secondary" className="club-button" disabled={busy} onClick={()=>void work(async()=>{await flushLearningStorage();const response=await fetch('/api/cloud/account',{method:'DELETE'});if(!response.ok)throw Error('Chưa xóa được tài khoản.');freezeScope();localStorage.setItem(SCOPE_KEY,'guest');location.assign('/settings')})}>Xác nhận xóa tài khoản cloud</button>
  </Popup>
 </Card>;
}
