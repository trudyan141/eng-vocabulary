# ENV và thiết lập manual Google Login / Cloud Sync

Ngày 17/10/2026 · cấu hình theo code trong nhánh `codex/learning-cloud-sync`. Không cần gửi secret hoặc tài khoản cho Codex. Code/migration local không tự tạo project, không push/deploy. Làm trên project DEV và fixture trước dữ liệu thật.

## 1. Ba biến ứng dụng cần điền

Tại thư mục repo `/Users/trunglk/Documents/trung-github/eng-vocabulary`, mở/tạo `.env.local` (đã ignore), **thêm vào file hiện có, không xóa các biến cũ**:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_REF_DEV.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=THAY_BANG_PUBLISHABLE_KEY_CUA_PROJECT_DEV
NEXT_PUBLIC_APP_URL=http://127.0.0.1:3102
```

`PROJECT_REF_DEV`/giá trị khóa phải được thay thật. `NEXT_PUBLIC_APP_URL` là origin bạn thực sự chạy, không path hoặc dấu slash cuối; nếu dùng port khác thì sửa cả app, Google origins và Supabase Redirect URLs. `127.0.0.1` và `localhost` là hai origin khác nhau. Các public vars cần restart dev server, và build lại bản production sau khi sửa.

| Biến | Vào đâu lấy | Chú ý |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | [Supabase Dashboard](https://supabase.com/dashboard) → chọn project DEV → **Connect** → App Frameworks/Next.js → Project URL | URL gốc Supabase, không phải website của bạn và không thêm `/auth/v1/callback` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Cùng Connect dialog hoặc **Project Settings → API Keys → Publishable key** | Thường có dạng `sb_publishable_…`. Không dùng `sb_secret_…`, legacy `service_role` hay DB password. Publishable key được ship tới browser; dữ liệu vẫn do session/RLS bảo vệ |
| `NEXT_PUBLIC_APP_URL` | Bạn chọn origin local; sau này dùng domain HTTPS bạn quản lý | Ví dụ `http://127.0.0.1:3102`; không phải Supabase URL |

**Không cần** `GOOGLE_CLIENT_SECRET`, `DATABASE_URL`, Supabase secret/service-role key trong app này. Google client secret chỉ đặt trong provider Supabase ở bước3. SQL RPC xóa account chỉ cho người dùng đang xác thực xóa chính họ; không dùng admin secret ở browser. Gemini/Supadata/TTS keys vẫn là cấu hình local trong Settings của từng vùng người học, không upload cùng progress. Đổi thiết bị có thể cần nhập lại key/chọn giọng có sẵn.

## 2. Project và consent Google

1. Supabase Dashboard → **New project** trong organization của bạn, tên ví dụ `coachmyenglish-dev`; giữ DB password trong password manager, chọn region/gói phù hợp. Mở **Authentication → Sign In / Providers → Google**, copy **Callback URL (for OAuth)**.
2. [Google Cloud Console](https://console.cloud.google.com/) → project selector → **New project** → chọn đúng project vừa tạo.
3. [Google Auth Platform → Branding](https://console.cloud.google.com/auth/branding) → **Get started** nếu cần. App name `CoachMyEnglish Dev`; user support/contact email của bạn. Chọn **External** cho Gmail cá nhân/người ngoài Workspace.
4. [Audience](https://console.cloud.google.com/auth/audience): trong Testing, **Test users → Add users** thêm Gmail của bạn và một tài khoản thử khác. Chưa cần Publish app.
5. [Data Access](https://console.cloud.google.com/auth/scopes) → **Add or remove scopes** → chỉ `openid`, `https://www.googleapis.com/auth/userinfo.email`, `https://www.googleapis.com/auth/userinfo.profile` → Save. Không cần Gmail/Drive/YouTube quyền truy cập.

## 3. OAuth client và hai callback khác nhau

[Google Auth Platform → Clients](https://console.cloud.google.com/auth/clients) → **Create client → Web application**, tên ví dụ `CoachMyEnglish Web Dev`.

| Nơi điền | Giá trị DEV mẫu |
|---|---|
| Google **Authorized JavaScript origins** | `http://127.0.0.1:3102` (origin app) |
| Google **Authorized redirect URIs** | URL đã copy từ Supabase: `https://PROJECT_REF_DEV.supabase.co/auth/v1/callback` |
| Supabase **Authentication → URL Configuration → Site URL** | `http://127.0.0.1:3102` |
| Supabase **Redirect URLs → Add URL** | `http://127.0.0.1:3102/auth/callback` |

Google client tạo xong: lưu **Client ID + Client secret** trong password manager; quay Supabase **Authentication → Sign In / Providers → Google**, bật Enable, dán hai giá trị đúng ô và **Save**. Giữ kiểm tra bảo mật mặc định, không bật skip nonce để né lỗi. Client secret không đưa vào `.env` public, Git hoặc chat.

Luồng: app → Supabase → Google → callback **Supabase `/auth/v1/callback`** → callback **app `/auth/callback`** → Settings. Không dán app callback vào ô redirect của Google khi dùng Supabase hosted. `127.0.0.1:54321/auth/v1/callback` thuộc Supabase CLI local stack, không dùng trong hướng dẫn hosted này.

## 4. Tạo schema/RLS bằng migration đã có

Trong **đúng project DEV**, mở Supabase **SQL Editor → New query**, dán toàn bộ nội dung file [202610170001_learning_sync.sql](../../../supabase/migrations/202610170001_learning_sync.sql) → xem lại → **Run**. Không tắt RLS hoặc tạo thêm policy public để chữa lỗi.

Migration tạo `learning_entities`, `learning_mutations`, `learning_changes`, `learning_sync_rate` và RPC `learning_sync_push`, `learning_sync_pull`, `learning_delete_data`. Canonical entities có owner/kind/key/revision; API validate schema feature, RPC validate loại/kích thước/secret và owner, transaction lock+CAS/idempotency/rate bound. Không tự tạo lại bảng feature khác bằng nút New table.

**Table Editor**: kiểm tra các bảng đã có. **Authentication → Policies** / RLS của table: RLS enabled; `learning_entities` chỉ owner đọc được, không có quyền ghi trực tiếp; writes qua RPC đã kiểm tra session. SQL Editor dùng quyền quản trị nên nhìn thấy rows ở đây không chứng minh user A/B cách ly. Migration có thể chạy lại để cập nhật function/policy, giữ dữ liệu; vẫn nên lưu backup trước khi thay schema thật.

## 5. Chạy và tự test

Sau khi điền env, dùng Node24/npm theo docs phát triển. Dependencies đã được cài trong checkout này. Để test local ở port ví dụ trên:

```sh
node --version # dùng Node24
npm run dev -- --hostname 127.0.0.1 --port 3102
```

Hoặc kiểm tra production local (build lại **sau** khi điền env thật):

```sh
npm run build
npm start -- --hostname 127.0.0.1 --port 3102
```

Build kiểm thử của Codex dùng thư mục ignored `.next-cloud-sync` và public env giả lập, chỉ phục vụ fixture; không dùng build đó để đăng nhập thật. Chọn port đã cấu hình. Không chạy chồng vào server của task khác. Trong app mở **`/settings` → Tài khoản & đồng bộ → Tiếp tục với Google**.

- Sau login, Supabase **Authentication → Users** có user Google. Chọn **Gộp dữ liệu khách** nếu muốn copy dữ liệu máy này vào account; hoặc giữ riêng guest. Guest gốc vẫn giữ recoverable.
- Nhập draft Reading/Dictation/Speaking/Viết, ôn một thẻ, mở News và đánh dấu/vị trí đọc; chờ ack. Mở browser/profile thứ hai, login cùng Gmail, xem `/skills/progress` → Mở bài. Không AI-generate lại đề đã lưu.
- Thử offline/reconnect và hai máy sửa cùng draft. Trong Settings có số thay đổi chờ gửi và mục Xung đột. Chọn nhánh đang học; hai snapshot được giữ ở dữ liệu khôi phục local.
- Đăng xuất rồi dùng Gmail khác: không thấy dữ liệu account trước. Guest có dữ liệu riêng. Không gửi hàng đợi A bằng session B.
- Export backup trong Settings trước test delete. **Xóa tài khoản cloud** xóa user ứng dụng và cloud data của chính user đó, không xóa tài khoản Google; bản local cũ vẫn riêng trên máy, không tự gửi sang tài khoản mới.

Điện thoại không mở được `127.0.0.1` của máy tính. Để test hai máy vật lý, cần cùng HTTPS test origin bạn quản lý, cấu hình origins/redirect/env cho đúng. Hosting/deploy là bước riêng do bạn quyết định; không được thực hiện trong nhiệm vụ local này. Microphone/voice và HTTPS-PWA phải test thật, mock không thay thế.

## 6. Lỗi thường gặp

| Lỗi | Kiểm tra |
|---|---|
| Chưa cấu hình Supabase | Ba biến đúng file root, restart/rebuild sau khi sửa |
| `redirect_uri_mismatch` | Google Clients: Supabase callback đúng project, protocol/path và không dư slash |
| Provider disabled / invalid client | Supabase Google Enable+Save; đúng Client ID/secret của môi trường |
| Quay về sai domain | Site URL, Redirect URLs và APP_URL cùng origin DEV/PROD |
| Đăng nhập được nhưng sync unavailable | SQL migration/function/grants/RLS đã chạy đúng project; không dùng secret để bỏ qua lỗi |
| Không xác minh được tài khoản | Kết nối, session/cookie, env; app không tự lộ dữ liệu của account khác khi xác minh lỗi |
| Máy mới thiếu API/giọng/recording | Thiết lập provider/voice ở Settings; audio gốc mặc định local |

Production: tạo project+OAuth client riêng, lặp với domain HTTPS thật; Google Branding có homepage/privacy/terms/authorized domains phù hợp; Audience/Verification Center xử lý publish/brand review theo console. Chỉ nhập production env tại nơi host sau khi bạn quyết định phát hành. Không dùng dữ liệu thật để diễn tập migration lần đầu.

Nguồn chính thức: [Google/Supabase OAuth](https://supabase.com/docs/guides/auth/social-login/auth-google), [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls), [API keys](https://supabase.com/docs/guides/getting-started/api-keys), [Google consent](https://developers.google.com/workspace/guides/configure-oauth-consent), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).
