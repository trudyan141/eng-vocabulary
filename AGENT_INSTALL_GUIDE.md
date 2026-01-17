# Hướng dẫn Cài đặt & Phân phối .agent Cá nhân

File này hướng dẫn bạn cách đóng gói folder `.agent` (bộ não AI) của bạn thành một công cụ có thể cài đặt nhanh chóng vào bất kỳ dự án nào bằng lệnh `npx`.

---

## 🚀 Tạo "Bộ cài đặt" (npx Initializer) - Step-by-Step

Để tạo lệnh `npx my-agent-init` giúp "cấy ghép" bộ não AI vào bất kỳ project nào, hãy làm theo các bước dưới đây:

### Bước 1: Khởi tạo Project CLI

Tạo một thư mục mới để chứa mã nguồn của bộ cài đặt.

```bash
mkdir my-agent-init && cd my-agent-init
npm init -y
mkdir bin
```

### Bước 2: Cấu hình `package.json`

Mở `package.json` và thêm trường `bin`. Đây là phần quan trọng nhất để npm nhận diện lệnh chạy.

```json
{
  "name": "my-agent-init",
  "version": "1.0.0",
  "bin": {
    "my-agent-init": "./bin/init.js"
  },
  "type": "module",
  "dependencies": {
    "chalk": "^5.0.0"
  }
}
```

### Bước 3: Viết Script khởi tạo (`bin/init.js`)

File này sẽ tự động clone folder `.agent` từ GitHub của bạn về dự án hiện tại.

```javascript
#!/usr/bin/env node
import { execSync } from "child_process";
import fs from "fs";
import chalk from "chalk";

// THAY ĐỔI URL NÀY THÀNH REPO CHỨA FOLDER .AGENT CỦA BẠN
const REPO_URL = "https://github.com/username/my-ai-brain.git";

console.log(chalk.blue('🚀 Đang khởi chuẩn bị "cấy ghép" bộ não AI...'));

if (fs.existsSync(".agent")) {
  console.log(chalk.yellow("⚠️ Thư mục .agent đã tồn tại trong dự án này."));
  process.exit(0);
}

try {
  // Clone repo vào folder tạm .agent
  execSync(`git clone ${REPO_URL} .agent`, { stdio: "inherit" });

  // Xóa folder .git bên trong để tránh xung đột với repo chính của dự án
  fs.rmSync(".agent/.git", { recursive: true, force: true });

  console.log(
    chalk.green("✅ Cài đặt thành công! AI của bạn đã sẵn sàng làm việc.")
  );
} catch (error) {
  console.error(chalk.red("❌ Lỗi không thể tải bộ não AI:"), error.message);
  process.exit(1);
}
```

### Bước 4: Đưa lên chợ ứng dụng (npm)

Nếu bạn muốn dùng lệnh `npx`, bạn cần publish nó lên npm.

```bash
npm login
npm publish --access public
```

_(Lưu ý: Bạn có thể đặt tên package khác nếu tên `my-agent-init` đã bị trùng)._

### Bước 5: Sử dụng mọi lúc, mọi nơi

Ở bất kỳ dự án mới nào, bạn chỉ cần mở Terminal và gõ:

```bash
npx my-agent-init
```

---

## 🔗 Các phương pháp khác

Nếu bạn không muốn dùng npm, bạn có thể dùng:

- **Git Submodule:** `git submodule add <url-repo-agent> .agent`
- **Symbolic Link:** `ln -s /duong/dan/den/agent/goc .agent`

> [!TIP]
> Việc dùng `npx` giúp bạn không cần nhớ đường dẫn file trên máy, chỉ cần có internet là bạn có thể "triệu hồi" trợ lý AI của mình ở bất cứ đâu.
