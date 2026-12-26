# 山海食笺

![山海食笺，晨光里的家常饭](cover.jpg)

一本可以离线翻阅的中式食谱。五卷共收录 **332 道菜**，从一个人的饭面到一家人的两菜一汤。

[下载绿色版 · 免安装](https://github.com/Maxiao-P/shanhai-shijian/releases/download/v1.1.2/Shanhai-Shijian-1.1.2-Portable.exe)　｜　[下载安装版](https://github.com/Maxiao-P/shanhai-shijian/releases/download/v1.1.2/Shanhai-Shijian-1.1.2-Setup.exe)　｜　[开屏预览](https://github.com/Maxiao-P/shanhai-shijian/releases/download/v1.1.2/Shanhai-Shijian-1.1.2-Preview.mp4)

## Windows x64 · v1.1.2

- **绿色版 Portable** 适合直接试用，双击后等待解压即可。
- **安装版 Setup** 适合日常使用，可创建桌面和开始菜单快捷方式。
- 两版任选其一。应用未做数字签名，Windows 可能显示未知发布者。可在 [发布页](https://github.com/Maxiao-P/shanhai-shijian/releases/tag/v1.1.2) 下载 SHA256SUMS.txt 核对文件。

## 检查更新

从 1.1.1 或更早版本升级需要手动下载一次。1.1.2 起，打开「阅读与显示 → 关于与更新」即可查看版本及更新说明。启动时默认每天最多向 GitHub 查询一次公开发布信息，可关闭。查询时不会上传菜谱、笔记或备份。断网不影响阅读。

下载需本人确认。通过 SHA-256 校验后，点「打开所在文件夹」，退出当前应用再运行安装程序或替换绿色版。校验只确认文件与 GitHub 发布附件一致，不能替代发布者数字签名。

## 翻开五卷

| 卷名 | 收录 | 从这里开始 |
| --- | ---: | --- |
| 烟火家常 | 168 | 选好人数，看看今天做哪一桌菜 |
| 麦香面点 | 32 | 从早餐到家庭烘焙 |
| 轻膳体态 | 52 | 按星期查看三餐与加餐 |
| 本草食养 | 32 | 查阅家常饮食建议与传统食养资料 |
| 颐养食笺 | 48 | 给长辈安排一周饭菜，查看软烂做法 |

食养内容供日常饮食参考，不能替代诊疗。菜品配图由 AI 生成，实际成品以食材和做法为准。

## 本机数据

桌面版无需注册，也不依赖 NAS。收藏、笔记、采买清单和私房菜保存在当前 Windows 用户目录。绿色版换电脑时，单独复制 EXE 不会带走个人资料。请在「阅读与显示 → 本机数据」导出并恢复备份。备份未加密，请妥善保管。

## 从源码构建

建议使用 Node.js 24 和 npm。在项目根目录运行以下命令。

```sh
npm ci
npm run verify:data
npm run dev
```

Windows x64 桌面版使用 Electron。前端修改后请重新执行 build:desktop，再按需打包。

```sh
npm run build:desktop
npm --prefix desktop ci
npm --prefix desktop run pack
npm --prefix desktop run pack:portable
```

成品输出到「桌面版EXE」目录。网页前端可用 `npm run build` 构建，生成的 `dist` 可由 `node server/nas-server.mjs` 在受信任的本地网络内提供服务。请勿将家庭数据服务直接暴露到公网。

项目不包含私人部署配置、图片生成凭据或个人数据。
