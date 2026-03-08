# 🚀 RustChain 钱包扩展开发指南

**项目位置**: `/Users/houzhuo/.openclaw/workspace/rustchain-wallet-extension`
**GitHub**: 需要创建并推送
**Bounty**: https://github.com/Scottcjn/rustchain-bounties/issues/730

---

## ✅ Day 1 完成状态 (2026-03-07)

### 已完成任务
- [x] 创建项目目录结构
- [x] 创建 manifest.json (Manifest V3)
- [x] 创建 package.json (依赖配置)
- [x] 创建 webpack.config.js (构建配置)
- [x] 创建加密模块 (crypto.js)
  - BIP39 助记码生成
  - Ed25519 密钥对派生
  - 地址生成 (RTC + SHA256)
- [x] 创建密钥库模块 (keystore.js)
  - PBKDF2 密钥派生
  - AES-256-GCM 加密
  - 密码验证
- [x] 创建 API 客户端 (rustchain.js)
  - 余额查询
  - 交易提交
  - 交易历史
- [x] 创建 Popup UI
  - 现代化渐变设计
  - 余额显示
  - 钱包列表
  - 发送/接收按钮
- [x] 创建后台服务 (background.js)
  - 钱包解锁/锁定
  - 自动锁定 (5 分钟)
  - 消息处理
- [x] 创建内容脚本 (content.js)
  - dApp 注入
  - 网站连接
- [x] 创建 README.md
- [x] 创建.gitignore
- [x] Git 初始化并提交

### 完成度：**100%** ✅

---

## 📅 下一步：Day 2 任务

### 1. 安装依赖
```bash
cd /Users/houzhuo/.openclaw/workspace/rustchain-wallet-extension
npm install
```

### 2. 创建 GitHub 仓库并推送
```bash
# 在 github.com 创建仓库 rustchain-wallet-extension
# 然后执行：
git remote add origin https://github.com/hauenzo/rustchain-wallet-extension.git
git push -u origin main
```

### 3. 测试构建
```bash
# 开发模式
npm run dev

# 生产构建
npm run build
```

### 4. 加载到 Chrome 测试
1. 打开 `chrome://extensions/`
2. 启用"开发者模式"
3. 点击"加载已解压的扩展程序"
4. 选择 `dist` 文件夹
5. 测试创建钱包功能

---

## 🎯 关键功能测试清单

### 创建钱包
- [ ] 生成 24 词助记码
- [ ] 确认助记码备份
- [ ] 设置密码 (最少 8 字符)
- [ ] 生成 RTC 地址
- [ ] 显示在 UI 中

### 加密存储
- [ ] 密码加密 keystore
- [ ] 存储到 Chrome storage
- [ ] 密码验证正确
- [ ] 错误密码拒绝

### 余额查询
- [ ] 连接到节点
- [ ] 获取余额
- [ ] 显示在 UI
- [ ] 刷新功能

### 发送交易 (Day 3-4)
- [ ] 输入接收地址
- [ ] 验证地址格式
- [ ] 输入金额
- [ ] 签名交易
- [ ] 提交到节点
- [ ] 显示交易结果

---

## 📊 项目进度总览

| 阶段 | 任务 | 状态 | 完成度 |
|------|------|------|--------|
| **Day 1** | 项目框架 | ✅ 完成 | 100% |
| **Day 2** | 依赖安装 + GitHub | 🔄 待开始 | 0% |
| **Day 3-4** | 核心功能开发 | ⏳ 待开始 | 0% |
| **Day 5** | 测试 + 优化 | ⏳ 待开始 | 0% |
| **Day 6-8** | 完善功能 | ⏳ 待开始 | 0% |
| **Day 9-10** | 商店发布 | ⏳ 待开始 | 0% |

**总体进度**: 10% (1/10 天)

---

## 🔧 常见问题

### Q: npm install 失败？
```bash
# 清除缓存
npm cache clean --force

# 使用国内镜像
npm config set registry https://registry.npmmirror.com

# 重试
npm install
```

### Q: Webpack 构建错误？
```bash
# 检查 Node 版本 (需要 18+)
node --version

# 删除 node_modules 重装
rm -rf node_modules
npm install
```

### Q: Chrome 扩展加载失败？
1. 检查 manifest.json 格式
2. 确保 dist 文件夹存在
3. 查看 chrome://extensions 错误信息

---

## 📞 需要帮助？

### 技术文档
- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [Manifest V3](https://developer.chrome.com/docs/extensions/mv3/intro/)
- [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)

### Bounty 讨论
- [任务链接](https://github.com/Scottcjn/rustchain-bounties/issues/730)
- [我的 Claim 评论](https://github.com/Scottcjn/rustchain-bounties/issues/730#issuecomment-4014971752)

---

**最后更新**: 2026-03-07 08:45 AM
**状态**: 🟢 Day 1 完成，准备 Day 2
