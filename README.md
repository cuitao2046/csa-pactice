# CodeDay

Windows 下安装 Chrome 和 Node.js 24。运行 npm ci，再运行 npm start，打开 http://127.0.0.1:3131/ 。

默认代理为 http://127.0.0.1:7890，可在启动前设置 GEMINI_PROXY。后台任务使用独立目录 %LOCALAPPDATA%\CodeDay\GeminiPersonal，勿分享该目录。

首次使用后台出题或批改，以及登录过期时，普通 Chrome 会打开 Gemini。请在五分钟内完成登录，看到对话页后关闭该独立窗口。不要关闭练习页。服务随后重新启动启用沙箱的无头 Chrome 并检查会话。登录失败会提示，不会无限重试。请求已发出时仅尝试读取原对话，无法确认时请手动核对。

如遇页面改版、网络或账号问题，可展开备用面板使用扩展。运行 npm test 检查模拟流程。停止其他后台任务后运行 node check-login.cjs 可向 Gemini 发送一条 CSA_OK 测试。
