# biliweekly Monorepo 迁移方案

目标：把前端 `nocode` 和后端 `backend` 合并到同一个远程仓库 `biliweekly`，同时保留两个子项目各自的 commit 历史。

## 1. 上传前不要进仓库的内容

建议不要上传以下内容：

- `backend/.idea/`
- `nocode/.vscode/`
- `backend/target/`
- `nocode/node_modules/`
- `nocode/build/`
- `nocode/dist/`
- `nocode/.env`
- `nocode/.env.local`
- `sql/bili_weekly_backup_2026-06-24.sql`
- `sql/import-data.sql`
- 其他本地生成的 `*.log`、`.DS_Store`、`*.iml`

这批文件里最敏感的是：

- `backend/.idea/dataSources*.xml`
  这些文件通常会保存本地数据库连接信息。
- `sql/bili_weekly_backup_2026-06-24.sql`
  这是本地数据库备份，不适合直接公开。
- `sql/import-data.sql`
  文件较大，而且属于本地初始化数据，不建议默认随源码公开。

可以保留并提交的内容：

- `sql/init-bili-weekly.sql`
- `sql/mysql-utf8mb4-migration.sql`
- `docs/`
- `scripts/`
- 根目录 `README.md`

## 2. 公开前还建议再处理的安全项

当前后端配置文件里还有默认密码回退值，建议在公开前改掉：

- `backend/src/main/resources/application.yml`
  - `DB_PASSWORD:123456789a`
  - `RABBITMQ_PASSWORD:guest`

更安全的做法是只从环境变量读取，不提供默认密码。例如：

```yml
password: ${DB_PASSWORD}
password: ${RABBITMQ_PASSWORD}
```

如果这些值曾经提交到任一历史里，公开前应先轮换凭据，再决定是否清理历史。

## 3. 为什么不能直接在当前外层仓库里推

当前目录结构里：

- 外层 `/Users/macbookair/Downloads/front/2` 已经有一个 `.git`
- `backend/` 自己也是一个独立仓库
- `nocode/` 自己也是一个独立仓库

并且外层仓库当前记录的是 `gitlink`，不是普通目录。这种状态直接上传，会变成“仓库引用仓库”，不适合你要的单仓库源码托管方式。

## 4. 推荐方案

新建一个干净仓库 `biliweekly`，然后用 `git subtree` 分别导入：

- `backend` 的完整历史到 `backend/`
- `nocode` 的完整历史到 `nocode/`

最后再把共享目录和根文档单独提交一次。

## 5. 操作步骤

以下命令会新建一个独立目录，不破坏你当前项目：

```bash
mkdir /Users/macbookair/Downloads/front/biliweekly
cd /Users/macbookair/Downloads/front/biliweekly
git init
```

先导入后端历史：

```bash
git remote add backend-local /Users/macbookair/Downloads/front/2/backend
git fetch backend-local
git subtree add --prefix=backend backend-local master
```

再导入前端历史：

```bash
git remote add nocode-local /Users/macbookair/Downloads/front/2/nocode
git fetch nocode-local
git subtree add --prefix=nocode nocode-local master
```

再复制共享文件：

```bash
cp -R /Users/macbookair/Downloads/front/2/docs .
cp -R /Users/macbookair/Downloads/front/2/scripts .
cp -R /Users/macbookair/Downloads/front/2/sql .
cp /Users/macbookair/Downloads/front/2/README.md .
cp /Users/macbookair/Downloads/front/2/.gitignore .
```

然后删除不该进入新仓库的本地文件：

```bash
rm -rf backend/.idea nocode/.vscode
rm -f sql/bili_weekly_backup_2026-06-24.sql
rm -f sql/import-data.sql
```

提交共享内容：

```bash
git add .
git commit -m "chore: add shared docs scripts sql and root config"
```

## 6. 关联远程仓库

在 GitHub 或 Gitee 上先创建空仓库 `biliweekly`，不要勾选初始化 README。

然后执行：

```bash
git branch -M main
git remote add origin <你的仓库地址>
git push -u origin main
```

## 7. 迁移完成后的使用方式

你可以继续分开使用 IDE：

- VSCode 打开 `biliweekly/nocode`
- IDEA 打开 `biliweekly/backend`

但提交代码时，统一在 `biliweekly` 这个根仓库里完成。

## 8. 迁移完成后建议检查

推送前至少跑一次：

```bash
git status
git log --oneline --graph --decorate --all | head -n 30
git ls-files | rg '(.env|.idea|.vscode|node_modules|target|backup.*sql|import-data.sql)'
```

如果最后一条命令还能匹配到结果，说明还有不该上传的内容混进去了。
