# Git & GitHub — Step-by-Step Implementation Guide

> **Scenario used throughout this guide:** You are building a small personal project called **"Student Task Tracker"** — a plain Markdown file (`tasks.md` / `todo.md`) that tracks your daily learning tasks. Every topic below uses this same scenario so the commands stay concrete and repeatable.

> **Assumptions:** Git (≥ 2.x) and a GitHub account are already installed/created. Commands below were tested on **Git 2.49.0 (Windows)**. On macOS/Linux, replace `Set-Content`-style examples with your editor of choice; Git commands are identical.

---

## Topic 1 — Understand the Git Workflow and Essential Commands

### 1.1 What Git actually tracks (mental model)

Git has **three areas** you must keep straight before typing any command:

| Area | What it holds | Typical command that touches it |
|---|---|---|
| **Working Directory** | Your actual files on disk, as you edit them | Editors, `git restore <file>` |
| **Staging Area (Index)** | A "proposed next commit" — a snapshot you selected | `git add`, `git restore --staged` |
| **Local Repository (`.git/`)** | Permanent history of committed snapshots | `git commit`, `git log` |

**The workflow loop (memorise this):**

```
Edit files  →  git add  →  git commit  →  (repeat)
(working)      (staging)    (local repo)
```

- A **commit** is an immutable snapshot of the *staging area*, not of your hard disk.
- `git add` is how you *choose* what goes into the next snapshot.
- Nothing is saved to history until `git commit` runs.

### 1.2 One-time identity setup (run once per machine)

Git stamps every commit with an author. Set it before your first commit:

```powershell
git config --global user.name  "Your Name"
git config --global user.email "you@example.com"
git config --global --get user.name    # verify
git config --global --get user.email   # verify
```

**Verified behaviour:** If these are unset, `git commit` fails with `Please tell me who you are`. Use the **same email as your GitHub account** so commits can be linked to your profile later (needed in Topics 2 and 8).

Optional but recommended on Windows:

```powershell
git config --global core.autocrlf true   # Windows: convert LF <-> CRLF on checkout/commit
```

### 1.3 Scenario Part A — Initialising a repository and first commit

Open PowerShell (or Terminal) and run:

```powershell
mkdir git-demo
cd git-demo
git init
git status
```

**Expected output (tested):**

```
Initialized empty Git repository in .../git-demo/.git/
On branch master
No commits yet
nothing to commit (create/copy files and use "git add" to track)
```

**What happened:** `git init` created a hidden `.git/` folder — that folder *is* your local repository. The branch is named `master` (your install's default; newer installs may say `main` — either is fine).

**Step 1 — Create the project file.** Using any editor, create `tasks.md` in the project folder with:

```markdown
# Student Task Tracker

## Pending Tasks
- [ ] Read Git documentation
- [ ] Practice git commit
```

**Step 2 — Observe untracked state:**

```powershell
git status
```

**Expected output (tested):**

```
On branch master
No commits yet
Untracked files:
  (use "git add <file>..." to include in what will be committed)
	tasks.md
nothing added to commit but untracked files present (use "git add" to track)
```

Key phrase: **"Untracked"** — Git sees the file but is not yet managing it.

**Step 3 — Stage the file:**

```powershell
git add tasks.md
git status
```

**Expected output (tested):**

```
Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
	new file:   tasks.md
```

Key phrase: **"Changes to be committed"** — the file is now in the staging area.

**Step 4 — Create the first commit:**

```powershell
git commit -m "Add initial task list"
git log --oneline
```

**Expected output (tested):**

```
[master (root-commit) 97aabf5] Add initial task list
 1 file changed, 5 insertions(+)
 create mode 100644 tasks.md
97aabf5 Add initial task list
```

**Commit message rules to follow every time:**
- Use the imperative mood: *"Add …"*, *"Fix …"*, *"Update …"* — not *"Added"* or *"I added"*.
- First line ≤ 72 characters.
- Explain *why* in the body (optional for tiny commits, required for complex ones).

### 1.4 Scenario Part B — Edit, inspect the diff, and second commit

**Step 1 — Edit `tasks.md`** to mark one task done and add a new one:

```markdown
# Student Task Tracker

## Pending Tasks
- [ ] Read Git documentation
- [x] Practice git commit
- [ ] Learn git diff
```

**Step 2 — Check what changed (but is NOT yet staged):**

```powershell
git status
git diff
```

**Expected output (tested, abridged):**
```
Changes not staged for commit:
	modified:   tasks.md

diff --git a/tasks.md b/tasks.md
-- a/tasks.md
+++ b/tasks.md
@@ -2,4 +2,5 @@
 ## Pending Tasks
 - [ ] Read Git documentation
-- [ ] Practice git commit
+- [x] Practice git commit
+- [ ] Learn git diff
```

- **`git diff`** = working directory vs staging area (unstaged changes).
- **`git diff --staged`** = staging area vs last commit (what *will* be committed).

**Step 3 — Stage and commit:**

```powershell
git add tasks.md
git commit -m "Mark git commit task done, add diff task"
git log --oneline --graph --decorate
```

**Expected output (tested):**

```
* cef0b7a (HEAD -> master) Mark git commit task done, add diff task
* 97aabf5 Add initial task list
```

**Step 4 — Inspect history in detail (any time):**

```powershell
git log --stat                      # commits + files changed
git log -1 --stat                   # only the latest commit
git show HEAD                       # full patch of latest commit
git log --pretty=format:"%h | %an | %ad | %s" --date=short
```

**Expected output of the last command (tested):**

```
69fd7c9 | Your Name | 2026-12-08 | Add gitignore for local files
cef0b7a | Your Name | 2026-12-08 | Mark git commit task done, add diff task
97aabf5 | Your Name | 2026-12-08 | Add initial task list
```

### 1.5 Scenario Part C — Protect files with `.gitignore`

**Rule:** Create `.gitignore` *before* you accidentally commit junk or secrets.

**Step 1 — Create `.gitignore`** in the project root:

```gitignore
notes.txt
secrets.env
*.log
```

Also create dummy files `notes.txt`, `secrets.env`, `debug.log` in the folder to prove it works.

**Step 2 — Verify they are hidden from Git:**

```powershell
git status
```

**Expected output (tested):** only `.gitignore` appears as untracked; `notes.txt`, `secrets.env`, `debug.log` do **not** appear.

**Step 3 — Commit the ignore rules:**

```powershell
git add .gitignore
git commit -m "Add gitignore for local files"
```

**Never commit:** passwords, API keys, `.env` files, IDE folders (`.vscode/`), OS junk (`Thumbs.db`, `.DS_Store`), `node_modules/`.

### 1.6 Scenario Part D — Undo safely with `git restore`

Make a mistake on purpose:

```powershell
# (edit tasks.md so it says "oops wrong edit")
git status            # shows: modified: tasks.md
git restore tasks.md  # discards the bad edit — file snaps back to last commit
git status            # shows: nothing to commit, working tree clean
```

**Verified result:** after `git restore tasks.md`, `git status` reports `working tree clean` and the file content matches the last commit.

**Which undo command when?**

| Mistake | Command |
|---|---|
| Bad edits, file never staged | `git restore <file>` |
| Staged the wrong file | `git restore --staged <file>` (keeps your edits, unstages) |
| Wrong message on the *last* commit (not pushed) | `git commit --amend -m "New message"` |
| Committed too early (want edits back into working tree) | `git reset --soft HEAD~1` |

### 1.7 Scenario Part E — Rename, remove, and untrack

```powershell
git mv tasks.md todo.md        # rename AND stage the rename in one step
git status                     # shows: renamed: tasks.md -> todo.md
git commit -m "Rename tasks.md to todo.md"

# Untrack a file you committed by mistake (file stays on disk):
git add scratch.tmp
git rm --cached scratch.tmp
git status                     # shows scratch.tmp as untracked again
```

**Tested:** `git mv` reports `renamed: tasks.md -> todo.md` staged for commit; `git rm --cached` removes it from the index while leaving the file on disk. Delete the demo `scratch.tmp` or add it to `.gitignore`.

### 1.8 Getting help

```powershell
git help                 # list main commands
git help add             # full manual for git add (opens browser/HTML on Windows)
git add --help           # same, man-style
git status -h            # short option summary
```

### 1.9 Command cheat-sheet (Topic 1)

| Command | Purpose |
|---|---|
| `git config --global user.name/user.email` | One-time identity setup |
| `git init` | Create a new local repository |
| `git status` | See staged / unstaged / untracked state |
| `git add <file>` / `git add .` | Stage file(s) for the next commit |
| `git diff` / `git diff --staged` | Inspect unstaged / staged changes |
| `git commit -m "msg"` | Save the staging area as a commit |
| `git log --oneline --graph` | View history |
| `git show <commit>` | View one commit in full |
| `git restore <file>` | Discard uncommitted changes |
| `git restore --staged <file>` | Unstage, keep edits |
| `git mv` / `git rm` | Rename / delete with history |
| `.gitignore` | Permanently exclude files from tracking |

### 1.10 Practice exercise (do this before moving on)

1. Create folder `practice-topic1`, run `git init`.
2. Create `README.md` with a one-line project description; commit with message `Add README`.
3. Add a "## Usage" section; run `git diff`, then commit `Document usage section`.
4. Create `temp.txt`, add `temp.txt` to `.gitignore`, verify `git status` hides it.
5. Break `README.md` on purpose, restore it with `git restore README.md`.
6. Run `git log --oneline` and confirm exactly **2 commits** exist.

**Verification checklist — you have understood Topic 1 when:**
- [ ] You can explain the three areas (working / staging / local repo) without notes.
- [ ] `git status` output makes sense to you in every state (untracked, unstaged, staged, clean).
- [ ] You know `git diff` vs `git diff --staged`.
- [ ] You can undo a bad edit and a bad stage without losing work.
- [ ] Your identity is configured and your practice repo has a clean `git log`.

---

## Topic 2 — Create a GitHub Repository and Push Source Code

### 2.1 What you will accomplish

By the end of this topic your local **Student Task Tracker** project will exist on GitHub at a URL such as `https://github.com/<your-username>/task-tracker`, and you will know how to:

1. Create an empty repository on GitHub.
2. Connect a local repo to it (`git remote`).
3. Push commits (`git push`).
4. Clone someone else's repo (`git clone`).
5. Authenticate securely (HTTPS + Git Credential Manager, or SSH).
6. Read and fix the most common push errors.

**Verified environment notes (from the machine running this guide):**
- Git Credential Manager is active (`credential.helper=manager`) — HTTPS pushes open a sign-in window automatically.
- The GitHub CLI (`gh`) is **not** installed here; the web-UI path below is the primary method. (`gh` is listed as an optional alternative.)
- All `git remote` / `push` / `clone` / rejection / conflict-recovery mechanics in this topic were tested end-to-end against a local bare repository that plays the role of GitHub.

### 2.2 Two situations — pick the one that matches yours

| Situation | Path |
|---|---|
| Code already exists locally (you finished Topic 1) | **Path A** — create empty GitHub repo, then push |
| Nothing local yet; you want to start from GitHub | **Path B** — create GitHub repo (with README), then clone |

---

### 2.3 Path A — Push an existing local repository (main path)

**Scenario:** `git-demo` from Topic 1 has commits (`Add initial task list`, …) and no remote yet.

#### Step 1 — Create the repository on GitHub (web UI)

1. Sign in at `https://github.com`.
2. Click the **+** icon (top-right) → **New repository**.
3. Fill in:
   - **Repository name:** `task-tracker`
   - **Description (optional):** `Personal Markdown task tracker`
   - **Visibility:** `Private` (recommended while learning) or `Public`
4. **Critical:** leave **"Add a README file"** and **"Add .gitignore"** **UNCHECKED**.  
   An already-initialised remote rejects your first push (your histories are unrelated). An empty remote accepts your push cleanly.
5. Click **Create repository**.
6. GitHub shows a "Quick setup" page — keep it open; you need the URL from it.

> **Optional (`gh` CLI, if installed):**  
> `gh repo create task-tracker --private --source=. --push`  
> creates the repo and pushes in one command. Not available on this machine, so we use the web UI + `git` commands below.

#### Step 2 — Connect local repo to GitHub

Copy the HTTPS URL from the Quick setup page (looks like `https://github.com/<username>/task-tracker.git`), then:

```powershell
cd path\to\git-demo          # your Topic 1 project folder
git remote add origin https://github.com/<username>/task-tracker.git
git remote -v
```

**Expected output (tested pattern):**

```
origin  https://github.com/<username>/task-tracker.git (fetch)
origin  https://github.com/<username>/task-tracker.git (push)
```

- The remote name **`origin`** is a convention — always use it for the primary GitHub copy.
- `fetch` = download from GitHub; `push` = upload to GitHub.

**To change a wrong URL later:**

```powershell
git remote set-url origin https://github.com/<username>/task-tracker.git
# or remove entirely:
git remote remove origin
```

#### Step 3 — Push your commits

```powershell
git push -u origin master
```

> If your default branch is `main` instead of `master` (check with `git branch`), run `git push -u origin main` instead. `-u` = set upstream so future `git push` / `git pull` need no arguments.

**Expected output (tested pattern):**

```
Enumerating objects: ..., done.
...
To https://github.com/<username>/task-tracker.git
 * [new branch]      master -> master
branch 'master' set up to track 'origin/master'.
```

**What `-u` actually did (verified):**

```powershell
git status -sb
# ## master...origin/master
```

After `-u`, plain `git push` and `git pull` work with no further arguments.

#### Step 4 — Verify on GitHub

Refresh the repository page in the browser. You should see:
- `todo.md` (or `tasks.md`), `.gitignore`
- The commit messages from Topic 1
- The branch selector showing `master`

#### Step 5 — Day-2 workflow (repeat forever)

```powershell
# ...edit files...
git add -A
git commit -m "Update todo list"
git push          # enough once -u was used
```

---

### 2.4 Path B — Clone an existing GitHub repository

**Scenario:** You want the project on a second machine (or a teammate sends you the URL).

#### Step 1 — Create repo on GitHub with a README

1. **New repository** → name `task-tracker-clone-demo` → tick **"Add a README file"** → **Create repository**.

#### Step 2 — Clone it

```powershell
cd path\to\where\you\want\projects
git clone https://github.com/<username>/task-tracker-clone-demo.git
cd task-tracker-clone-demo
git log --oneline        # shows the initial "Update README" commit
git remote -v            # origin already configured for you
```

**What `git clone` does for you (verified):**
- Creates the folder
- Runs `git init` inside it
- Adds `origin` pointing at the URL
- Downloads all history
- Checks out the default branch
- Sets up upstream tracking

**Verified local equivalent** (same mechanics, no network needed):

```powershell
git clone <path-to-bare-repo> clone-demo
# Cloning into 'clone-demo'... done.
# * master 04af7c7 [origin/master] ...
```

#### Step 3 — Everyday clone workflow

```powershell
git pull              # before starting work — sync latest commits
# ...edit, add, commit...
git push
```

---

### 2.5 Authentication — how Git proves it is you

#### Option 1 — HTTPS + Git Credential Manager (default, recommended on Windows)

1. First `git push` over HTTPS opens a **Git Credential Manager** window.
2. Click **Sign in with your browser** → authorize GitHub.
3. Credentials are cached; future pushes are silent.

**Verified on this machine:** `git config --system --list` contains `credential.helper=manager`.

**If the window does not appear / auth fails:**
- Create a **Personal Access Token (PAT)** at GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → generate with `Contents: Read and write` permission.
- When prompted for a password, paste the **token**, not your account password. GitHub no longer accepts account passwords for git operations.

#### Option 2 — SSH (optional, fully key-based)

```powershell
ssh-keygen -t ed25519 -N '""' -f "$env:USERPROFILE\.ssh\id_ed25519"
type "$env:USERPROFILE\.ssh\id_ed25519.pub"     # copy entire line
```

**Verified:** `ssh-keygen -t ed25519` succeeds and outputs a `ssh-ed25519 AAAA...` public key.

Then on GitHub: Settings → SSH and GPG keys → **New SSH key** → paste → Save.

Switch the remote to SSH:

```powershell
git remote set-url origin git@github.com:<username>/task-tracker.git
ssh -T git@github.com    # expect: Hi <username>! You've successfully authenticated...
```

#### Which should you use?

| | HTTPS + GCM | SSH |
|---|---|---|
| Setup effort | Zero (works out of the box) | Key generation + GitHub upload |
| First push | Browser sign-in once | Key must already be added |
| Best for | Beginners, Windows | Users who push often / CI scripts |

---

### 2.6 Push verification commands (run these after every first push)

```powershell
git remote -v                 # origin URL present for fetch AND push
git status -sb                # ## master...origin/master   (no [ahead]/[behind])
git branch -vv                # master  abc1234 [origin/master] message
git log origin/master --oneline -3   # remote history matches what you expect
```

**Healthy output (tested):**

```
## master...origin/master
* master 04af7c7 [origin/master] Add extra line for second push
```

If you see `[ahead N]`, you have unpushed commits → run `git push`.  
If you see `[behind N]`, GitHub has newer commits → run `git pull`.

---

### 2.7 Common errors and exact fixes (all reproduced and solved in testing)

#### Error 1 — Push rejected: "fetch first"

```
! [rejected]  master -> master (fetch first)
error: Updates were rejected because the remote contains work that you do not have locally.
```

**Cause:** Someone (or you on another machine) pushed after your last `git pull`.

**Fix:**

```powershell
git pull origin master     # integrate remote commits first
git push
```

#### Error 2 — Diverged history: "Not possible to fast-forward"

```
hint: Diverging branches can't be fast-forwarded...
fatal: Not possible to fast-forward, aborting.
## master...origin/master [ahead 1, behind 1]
```

**Cause:** Both sides have new commits. `git pull --ff-only` refuses to guess.

**Fix (beginner-safe, tested):** allow the merge, resolve conflicts if asked, commit, push:

```powershell
git pull origin master
# If Git reports CONFLICT:
#   1. Open the conflicted file — you will see <<<<<<< ======= >>>>>>> markers
#   2. Keep the correct content, delete the markers
#   3. git add <file>
#      git commit -m "Merge remote branch: resolve conflicts"
git push
```

**Tested conflict file looked like:**

```
<<<<<<< HEAD
different edit from push-demo
=======
conflict edit from clone
>>>>>>> 588a1b0
```

After resolving, `git commit` created a merge commit and `git push` succeeded (`588a1b0..dacf821 master -> master`).

#### Error 3 — "Repository not found" / "Could not read from remote repository"

| Check | Command / action |
|---|---|
| Wrong URL | `git remote -v` → fix with `git remote set-url origin <correct>` |
| Repo is private, not logged in | Re-auth via GCM window or PAT |
| Remote URL typo (`.git` missing is OK for clone, but be consistent) | Copy URL again from GitHub |

#### Error 4 — Remote already has README, first push rejected (unrelated histories)

```
! [rejected] master -> master (fetch first)
hint: ... divergent branches ... unrelated histories
```

**Cause:** You ticked "Add a README" on GitHub *and* have local commits.

**Fix — pick ONE:**

- **A (recommended for Path A):** recreate the GitHub repo **without** README/.gitignore, push again.
- **B:** integrate the remote README first: `git pull origin main --allow-unrelated-histories`, then `git push`.

#### Error 5 — Auth failed / "Authentication failed for..."

1. Run `git push` again — complete the GCM browser sign-in.
2. Still failing → use a PAT as the password (§2.5 Option 1).
3. SSH users → `ssh -T git@github.com` to test the key; re-add the `.pub` file to GitHub if needed.

---

### 2.8 Command cheat-sheet (Topic 2)

| Command | Purpose |
|---|---|
| `git remote add origin <url>` | Attach GitHub as the remote named `origin` |
| `git remote -v` | Show remote URLs |
| `git remote set-url origin <url>` | Fix a wrong URL |
| `git push -u origin <branch>` | First push + set upstream tracking |
| `git push` / `git pull` | Subsequent sync (no args after `-u`) |
| `git clone <url>` | Download a full copy of a remote repo |
| `git fetch` | Download remote commits *without* merging |
| `git status -sb` | One-line ahead/behind summary |
| `git branch -vv` | Show each branch's upstream |
| `ssh-keygen -t ed25519` | Create SSH key pair |
| `git config --system --get credential.helper` | Confirm GCM is active |

---

### 2.9 Practice exercise

1. On GitHub, create an **empty** private repo named `practice-topic2` (no README, no `.gitignore`).
2. In a local folder: `git init`, create `README.md`, commit `Add README`.
3. `git remote add origin https://github.com/<you>/practice-topic2.git`
4. `git push -u origin <your-branch-name>`
5. Confirm on the GitHub website that `README.md` and your commit message appear.
6. On a second location (or after editing locally), make another commit and push with plain `git push`.
7. Clone the repo into a different folder and verify `git remote -v` shows `origin`.
8. Intentionally run `git remote -v` after a wrong `set-url`, observe the failure, then fix it.

**Verification checklist — you have understood Topic 2 when:**
- [ ] Your Topic 1 project is visible on GitHub with full commit history.
- [ ] `git status -sb` shows `## <branch>...origin/<branch>` with no ahead/behind markers after a push.
- [ ] You can explain what `git push -u` sets up and why the second push needs no arguments.
- [ ] You have cloned a repo successfully and know that `origin` is configured automatically.
- [ ] You can name at least three push errors and their fixes from §2.7.

---

## Topic 3 — Understand Branches and Pull Requests

### 3.1 Why branches exist

A **branch** is a movable label pointing at one commit. Creating a branch does **not** copy files — it costs one tiny pointer. You can:

- Build a feature without touching `master`/`main`
- Fix a bug while someone else keeps working
- Experiment freely, then discard or merge

**Verified cost:** `git switch -c feature/add-dark-mode` from the same commit created a second branch instantly; both branches pointed at the same commit until one advanced.

```
                  ┌── feature/add-dark-mode  (new work here)
main ──●──●──●──●
                 └── (branch created here = same commit, zero file copy)
```

### 3.2 Branch commands (all tested locally)

#### Create and switch

```powershell
git switch -c feature/add-dark-mode   # create branch AND switch to it (modern)
# older equivalent: git checkout -b feature/add-dark-mode

git switch master                     # switch to existing branch
git switch -                          # jump back to previous branch
git branch -v                         # list all local branches with last commit
git branch -a                         # local + remote-tracking branches
git branch --show-current             # to display the curremt branch
```

**Tested output of `git branch -v` after creating a branch:**

```
* feature/add-dark-mode dacf821 Merge remote branch: resolve todo.md conflict
  master                dacf821 Merge remote branch: resolve todo.md conflict
```

Both at the same commit — proof that branching is free.

#### Work on a branch (isolation check)

```powershell
# ON feature branch: edit todo.md, then
git add todo.md
git commit -m "Add dark mode notes to todo"

git switch master
# todo.md on master does NOT contain the dark-mode edits — isolation verified
git switch feature/add-dark-mode
# edits reappear
```

**Verified:** after committing on the feature branch, `git log --oneline master` stopped at the old commit while the feature branch had the new one.

#### Inspect what a branch changes — the three-dot diff

```powershell
git diff master...feature/add-dark-mode
git merge-base master feature/add-dark-mode    # the fork point
```

**Rule of thumb:**
- `git diff A..B` — direct difference between the two tips
- `git diff A...B` — changes on **B since it diverged from A** (what a PR shows)

**Tested:** `git diff master...feature/add-dark-mode` showed only the dark-mode additions, not unrelated history noise.

#### Merge: fast-forward vs `--no-ff`

**Case 1 — Fast-forward (feature has no new main commits):**

```powershell
git switch master
git branch -a     # to list all the branches
git merge feature/fast-forward
# Updating 667087e..da29562
# Fast-forward

git branch -a
git switch -c feature/fast-forward
# Make a quick file change, stage, and commit it:
git add .
git commit -m "Test fast-forward commit"
# Switch back to master and merge:
git switch master
git merge feature/fast-forward

```

History stays linear; no merge commit. **Tested.**

**Case 2 — Preserve branch history with `--no-ff` (recommended for features):**

```powershell
git merge --no-ff feature/add-dark-mode -m "Merge branch 'feature/add-dark-mode'"
git log --oneline --graph -6
```

**Tested graph output:**

```
*   667087e Merge branch 'feature/add-dark-mode'
|\
| * 549f7f0 Add dark mode notes to todo
|/
*   dacf821 Merge remote branch: resolve todo.md conflict
```

You can still see *where* the feature started and ended — valuable in shared repos.

#### Delete a branch (only when safe)

```powershell
git branch -d feature/add-dark-mode    # refuses if unmerged — SAFE (tested)
git branch -D feature/unmerged-test    # force delete — use only when sure
```

**Tested refusal message:**

```
error: the branch 'feature/unmerged-test' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D feature/unmerged-test'
```

After a successful merge, plain `git branch -d` printed: `Deleted branch feature/add-dark-mode (was 549f7f0).`

#### Publish a branch to GitHub (required before a PR)

```powershell
#DON'T RUN THIS
git push -u origin feature/quick-fix #DON'T RUN THIS
# * [new branch]      feature/quick-fix -> feature/quick-fix
git branch -r
#   origin/feature/quick-fix
#   origin/master
```

**Tested:** remote-tracking branches appear under `origin/`; `git status -sb` then reports `## feature/quick-fix...origin/feature/quick-fix`.

---

### 3.3 Pull Requests on GitHub — the collaboration gate

A **Pull Request (PR)** is a GitHub request: *"Please review and merge my branch into `main`."* Git provides the branches; GitHub provides the review UI, checks, and merge button.

#### End-to-end PR flow (scenario: dark-mode feature)

**Step 1 — Push the feature branch** (from §3.2):

```powershell
git push -u origin feature/add-dark-mode
```

**Step 2 — Open the PR (web UI):**

1. GitHub → your `task-tracker` repo → banner **"Compare & pull request"** (appears after a recent push).  
   Or: **Pull requests** tab → **New pull request**.
2. Set:
   - **base:** `master` (the branch you want changes to land in)
   - **compare:** `feature/add-dark-mode` (your branch)
3. Title: `Add dark mode notes to todo` (imperative, like commit messages).
4. Description: what changed, why, screenshots if UI-related, fixes `#issue-number` if applicable.
5. Click **Create pull request**.

**Step 3 — Review:**

- GitHub shows the **Files changed** tab — the same content as `git diff master...feature` (three-dot diff).
- Reviewers leave line comments; you push commits to the *same branch* and the PR updates automatically.
- Request review from a teammate (or use a second account to practice).

**Step 4 — Merge — choose one strategy:**

| Button | What it does | When to use |
|---|---|---|
| **Merge commit** | Creates a `--no-ff` merge commit | Default; keeps full feature history |
| **Squash and merge** | Collapses all feature commits into one | Small tidy features |
| **Rebase and merge** | Replays commits linearly onto base | Clean linear history (advanced) |

**Step 5 — Verify and clean up:**

```powershell
git switch master
git pull                      # downloads the merged result
git log --oneline --graph -5  # merge commit visible
git branch -d feature/add-dark-mode
git push origin --delete feature/add-dark-mode   # remove remote branch
```

GitHub also offers **"Delete branch"** on the PR page after merge.

#### Reopening / iterating on a PR

```powershell
git switch feature/add-dark-mode
# ...fix review comments, commit...
git push                      # PR updates in place — do NOT open a new PR
```

---

### 3.4 Anatomy of a good PR

| Element | Good example |
|---|---|
| Title | `Add dark mode notes to todo` |
| Description | Why the change; how to test; screenshots |
| Size | Small, single-purpose (easier review) |
| Commits | Meaningful messages (`Fix typo in task list`, not `update`) |
| Checks | All green before requesting review |
| Base branch | Up to date with `master` (use **Update branch** button if behind) |

---

### 3.5 Local-only rehearsal (no GitHub needed)

Practice the full branch → merge cycle offline first:

```powershell
git switch -c practice/topic3
# edit a file, commit
git switch master
git merge --no-ff practice/topic3 -m "Merge branch 'practice/topic3'"
git log --oneline --graph -5
git branch -d practice/topic3
```

**Tested pattern:** identical graph shape to what GitHub will show after a merged PR.

---

### 3.6 Command cheat-sheet (Topic 3)

| Command | Purpose |
|---|---|
| `git switch -c <name>` | Create + switch to branch |
| `git switch <name>` / `git switch -` | Move between branches |
| `git branch -v` / `-a` | List branches (local / all) |
| `git diff A...B` | Changes on B since diverging from A (PR view) |
| `git merge-base A B` | Find fork point |
| `git merge <branch>` | Fast-forward or auto-merge |
| `git merge --no-ff <branch>` | Force a merge commit (keep history) |
| `git branch -d` / `-D` | Delete (safe / force) |
| `git push -u origin <branch>` | Publish branch (PR prerequisite) |
| `git push origin --delete <branch>` | Delete remote branch |

---

### 3.7 Practice exercise

1. From your practice repo, create `feature/practice`.
2. Edit any file; commit `Practice branch commit`.
3. Run `git diff master...feature/practice` and interpret the output.
4. Push the branch: `git push -u origin feature/practice`.
5. Open a PR on GitHub (base = `master`), observe the **Files changed** tab — confirm it matches your three-dot diff.
6. Merge using **Merge commit**, then locally `git switch master && git pull`.
7. Delete the branch locally and on GitHub.
8. Run `git log --oneline --graph` — you should see the merge commit.

**Verification checklist — you have understood Topic 3 when:**
- [ ] You can create, switch, and delete a branch without fear of losing work.
- [ ] You understand that branches are pointers, not file copies.
- [ ] You can explain fast-forward vs `--no-ff` and show a graph of each.
- [ ] You know a PR requires a **pushed** branch and a correct **base/compare** pair.
- [ ] You have completed one PR on GitHub (even if the repo is private).

---

## Topic 4 — Observe a Complete Collaborative Development Workflow

### 4.1 The scenario you will watch end-to-end

Two developers — **Alice** (feature author) and **Bob** (reviewer/maintainer) — ship one change through the full lifecycle:

```
Issue → Branch → Commit → Push → Review → Feedback → Fix → Merge → Sync → Cleanup
```

This entire flow was **executed and verified** on this machine using:

- A bare repository playing the role of GitHub (`collab-remote.git`)
- Two separate clones (`alice/`, `bob/`) with **different `user.name`/`user.email`** so commit authors are distinguishable
- The same commands you will run against real GitHub

> On real GitHub, the middle steps happen in the PR UI (Topic 3); everything Git-side is identical.

---

### 4.2 Stage 0 — Team setup (one-time)

```powershell
# Shared bare "remote" (on GitHub this step is "Create repository")
git init --bare collab-remote.git

# Alice's machine
git clone collab-remote.git alice
cd alice
git config user.name "Alice"
git config user.email "alice@example.com"
# ...create README, commit, push:
git commit -m "Initial commit"
git push -u origin master

# Bob's machine
git clone collab-remote.git bob
cd bob
git config user.name "Bob"
git config user.email "bob@example.com"
git log --oneline        # sees Alice's "Initial commit"
```

**Verified:** Bob's clone started at `5288020 Initial commit` with `origin` already configured.

**Rule:** each contributor sets a **local** (per-repo) identity that matches their GitHub account so PR authors and commit authors line up.

---

### 4.3 Stage 1 — Pick up work (the issue)

**On GitHub (real world):** Issues tab → create issue *"Add a Tasks section to README"* → assign yourself → copy the issue number (e.g. `#7`).

**Locally:** every future commit references it:

```powershell
git switch master
git pull                          # always start from latest master
git switch -c feature/add-tasks-section
```

**Convention:** branch names encode intent — `feature/…`, `fix/…`, `docs/…`, optionally with issue number: `feature/7-add-tasks-section`.

---

### 4.4 Stage 2 — Implement and publish

**Alice:**

```powershell
# edit README.md — add:
#   ## Tasks
#   - [ ] Learn Git basics

git add README.md
git commit -m "Add tasks section to README"
git switch -c feature/add-tasks-section
git push -u origin feature/add-tasks-section # very IMPORTANT step this is what creates the PR
#  * [new branch]      feature/add-tasks-section -> feature/add-tasks-section
```

**Commit message conventions verified in this workflow:**
- Imperative: *Add…*, *Address…*, *Merge…*
- First commit describes the change; later commits describe *why* (e.g. `Address review: add second task per feedback`)

---

### 4.5 Stage 3 — Review (Bob's perspective)

```powershell
cd bob
git fetch origin
#  * [new branch]      feature/add-tasks-section -> origin/feature/add-tasks-section

# Option A — inspect without switching (safe, read-only):
git diff master...origin/feature/add-tasks-section
git log origin/feature/add-tasks-section --oneline -3

# Option B — check it out for a hands-on review:
git switch -c review/alice-tasks origin/feature/add-tasks-section
```

**Verified diff (exactly what the GitHub PR "Files changed" tab shows):**

```diff
 # Student Task Tracker
+
+## Tasks
+- [ ] Learn Git basics
```

**Review checklist a maintainer runs:**
1. Does the change match the issue?
2. Is it small enough to reason about?
3. Any secrets, junk files, or unrelated edits? (`git status`, scan the diff)
4. Do commit messages make sense?
5. Would tests/docs need updating?

Bob's verdict: **request one change** — *"add a second task so the section looks real."*

---

### 4.6 Stage 4 — Address feedback (Alice iterates)

```powershell
cd alice
# still on feature/add-tasks-section — edit README, then:
git add README.md
git commit -m "Address review: add second task per feedback"
git push
#   a586002..19e6bdc  feature/add-tasks-section -> feature/add-tasks-section
```

**Key principle (verified):** you push to the **same branch**; the existing PR updates automatically. Never open a second PR for the same change.

Bob re-reviews with the same commands — now sees both commits:

```
19e6bdc Address review: add second task per feedback
a586002 Add tasks section to README
5288020 Initial commit
```

---

### 4.7 Stage 5 — Merge (Bob acts as maintainer)

Equivalent of clicking **"Merge pull request"** on GitHub:

```powershell
cd bob
git switch master
git pull origin master                 # ensure base is current
git merge --no-ff origin/feature/add-tasks-section -m "Merge branch 'feature/add-tasks-section' via PR review"
git push origin master
#   5288020..2ebd7a9  master -> master
```

**Verified history after merge:**

```
*   2ebd7a9 Merge branch 'feature/add-tasks-section' via PR review
|\
| * 19e6bdc Address review: add second task per feedback
| * a586002 Add tasks section to README
|/
* 5288020 Initial commit
```

The graph shows **who did what, when it branched, when it merged** — the whole point of `--no-ff`.

**Delete the remote feature branch** (GitHub's post-merge "Delete branch" button):

```powershell
git push origin --delete feature/add-tasks-section
#  - [deleted]         feature/add-tasks-section
```

---

### 4.8 Stage 6 — Everyone syncs

**Alice (author) after the merge:**

```powershell
cd alice
git switch master
git pull origin master
# Updating 5288020..2ebd7a9
# Fast-forward
git log --oneline --graph -5           # sees the merge commit
git branch -d feature/add-tasks-section  # safe delete — already merged
git status -sb
# ## master...origin/master            # clean, fully synced
```

**Verified final README on both machines:**

```markdown
# Student Task Tracker

## Tasks
- [ ] Learn Git basics
- [ ] Practice collaborative workflow
```

---

### 4.9 Stage 7 — Cleanup discipline

| Artefact | Action | Command / button |
|---|---|---|
| Local feature branch | Delete after merge | `git branch -d <name>` |
| Remote feature branch | Delete after merge | `git push origin --delete <name>` or GitHub button |
| Stale local refs | Optional prune | `git fetch --prune` |
| Issue | Close | GitHub: `Fixes #7` in merge/PR text auto-closes |
| Review branch (`review/…`) | Delete (Bob did this locally) | `git branch -d review/alice-tasks` |

---

### 4.10 The full loop — one diagram

```
        ALICE                                GITHUB/REMOTE                         BOB
          │                                       │                                 │
          │  git switch -c feature/x              │                                 │
          │  edit → commit → push -u ───────────► │  feature/x published            │
          │                                       │ ◄──── fetch + diff master...x ──│
          │                                       │        review comments          │
          │  ◄──── "add another task" ────────────│                                 │
          │  commit → push (same branch) ───────► │  PR auto-updates                │
          │                                       │ ◄──── merge --no-ff + push ─────│
          │                                       │       delete feature/x          │
          │  git pull ──────────────────────────► │  fast-forward to merge commit   │
          │  git branch -d feature/x              │                                 │
          ▼                                       ▼                                 ▼
                         both histories identical, working trees clean
```

---

### 4.11 Daily habits of a collaborative repo

1. **`git pull` before starting work** — always branch from fresh `master`.
2. **One concern per PR** — if the diff does not fit on one screen comfortably, split it.
3. **Rebase or merge master into your branch only if the PR is behind** — use GitHub's **Update branch** button when possible.
4. **Never force-push a shared branch** (`git push --force` is only for *your own* PR branch, and rarely).
5. **Write commits for the next reader** — history is documentation.
6. **Small PRs merge faster** — measurable in every team.

---

### 4.12 Rehearse the whole cycle locally (no GitHub required)

```powershell
# Terminal 1 — "remote"
git init --bare team.git

# Terminal 2 — you as author
git clone team.git dev1 && cd dev1
git config user.name "Dev1"
echo "# Project" > README.md
git add README.md && git commit -m "Initial commit" && git push -u origin master
git switch -c feature/hello
echo "Hello" >> README.md
git add README.md && git commit -m "Add greeting" && git push -u origin feature/hello

# Terminal 3 — you as reviewer
cd .. && git clone team.git dev2 && cd dev2
git config user.name "Dev2"
git fetch origin
git diff master...origin/feature/hello
git switch master
git merge --no-ff origin/feature/hello -m "Merge feature/hello after review"
git push origin master

# Terminal 2 — author syncs
cd ../dev1 && git pull && git branch -d feature/hello
git log --oneline --graph -5
```

**Verification checklist — you have understood Topic 4 when:**
- [ ] You can narrate the 7 stages from issue to cleanup without notes.
- [ ] You know that review feedback leads to *more commits on the same branch*, not a new PR.
- [ ] You understand why the maintainer (not the author) merges, and why `--no-ff` is used.
- [ ] Both clones in your rehearsal show identical `git log --graph` output.
- [ ] No stale feature branches remain locally or on the remote.

---

## Topic 5 — Understand How to Use GitHub Copilot

### 5.1 What Copilot is (and is not)

| | |
|---|---|
| **Is** | An AI pair-programmer inside your IDE: ghost-text completions, chat, inline edits, multi-file changes |
| **Is not** | A replacement for understanding code; it does not guarantee correctness |
| **Access** | GitHub account with a Copilot plan (**Free** tier exists with monthly limits; **Pro** removes most limits) |
| **Runs where** | VS Code, JetBrains, Visual Studio, Neovim, GitHub.com, CLI |

**Verified on this machine:**
- Visual Studio Code **1.149.0** is installed.
- **GitHub Copilot ships as a built-in extension** (`copilot-chat` **v0.77.0** under `resources/app/extensions/copilot`) — since VS Code ~1.116 you no longer search the Marketplace for "Copilot Chat"; it is already present.
- Trying `code --install-extension GitHub.copilot` here correctly *attempted* but failed with `cannot be downgraded to version 0.48.1` — because the newer built-in already satisfies the dependency. **Sign in to the built-in feature instead of forcing an old extension.**
- The GitHub Pull Requests extension (`github.vscode-pull-request-github@0.184.0`) is also installed — useful for Topic 3/4 PR review from the IDE.

---

### 5.2 One-time enablement and sign-in

1. Open VS Code.
2. Look for the **Copilot / sparkle icon** in the title bar or status bar (bottom).
3. Select **Use AI Features** (or **Sign in to use Copilot**).
4. A browser window opens → **Authorize with your GitHub account** (the same account from Topic 2).
5. Back in VS Code, confirm the status bar shows you are signed in and Copilot is active.

**If you do not have a plan:** GitHub prompts you to start **Copilot Free** (limited completions + chat per month) or start a trial of Pro.

**Troubleshooting sign-in (in order):**

1. Command Palette (`Ctrl+Shift+P`) → `Developer: Reload Window`
2. Sign out → sign in again from the Copilot menu
3. Confirm your GitHub account actually has Copilot enabled at `https://github.com/settings/copilot`
4. If in an organization, ask the admin whether Copilot is enabled for members

---

### 5.3 The three entry points (memorise these shortcuts — Windows/Linux)

| Surface | Shortcut | Best for |
|---|---|---|
| **Chat view** (sidebar) | `Ctrl+Alt+I` | Multi-step questions, whole-file explanation, architecture |
| **Inline chat** (in editor) | `Ctrl+I` | Edit the selection/cursor location in place, with a diff |
| **Quick chat** (floating) | `Ctrl+Shift+Alt+L` | One-off questions without leaving your flow |
| **New chat** (chat focused) | `Ctrl+N` | Switch topics cleanly |
| **Accept ghost suggestion** | `Tab` | Accept the grey inline completion |
| **Dismiss suggestion** | `Esc` | Reject it |
| **Accept next word only** | `Ctrl+→` | Partial accept |
| **Cycle alternatives** | `Alt+]` / `Alt+[` | Next / previous suggestion |
| **Completions panel** (up to N variants) | `Ctrl+Enter` | Compare options |
| **Trigger suggestion manually** | `Alt+\` | Nudge Copilot when it goes quiet |
| **Agent mode** (multi-file, tool-using) | `Ctrl+Shift+I` | Larger tasks — use after you trust Keep/Undo |

*Sources: VS Code official AI features cheat sheet + docs, verified against 2026 shortcuts; same chords confirmed across multiple 2026 references.*

---

### 5.4 Scenario A — Understand existing code (Chat, no edits)

**Context:** your Student Task Tracker now has `todo.md`; you want a Python helper later. First, use Copilot to *read*.

1. Open `todo.md` in VS Code.
2. Press `Ctrl+Alt+I`.
3. Prompt (use the pattern **what → constraints → how to verify**):

```text
Explain what this Markdown task list contains and how many tasks are
pending vs done. Do not modify any file. Answer in under 10 lines.
```

4. Read the answer. Spot-check the counts yourself — never trust blindly.

**Slash commands to try in chat:**

| Command | Use |
|---|---|
| `/explain` | Walk through selected code |
| `/fix` | Propose a fix for a bug/error you paste |
| `/tests` | Generate unit tests for selection |
| `/doc` | Write docstrings/comments for selection |
| `/clear` | Start a fresh conversation |

---

### 5.5 Scenario B — Generate code with Inline Chat (`Ctrl+I`)

**Task:** create `count_tasks.py` that parses a GitHub-flavoured Markdown checkbox list.

1. Create empty file `count_tasks.py`.
2. Press `Ctrl+I` (inline chat opens at the cursor).
3. Type:

```text
Write a Python function count_tasks(path) that reads a Markdown file,
counts lines starting with "- [ ]" as pending and "- [x]" as done,
and returns (pending, done). Include a if __name__ == "__main__" block
that prints both counts for todo.md. No external dependencies.
```

4. Press `Enter` → Copilot shows a **diff** in the editor.
5. Choose **Keep** (accept) or **Undo** (reject). *(In current builds the buttons are Keep/Undo — never accept code you have not read.)*

**Verify the generated code the hard way (this is mandatory):**

```powershell
python count_tasks.py
# run against a real todo.md and confirm numbers by eye
```

---

### 5.6 Scenario C — Explain a failure and fix it (`/fix`)

1. Introduce a bug on purpose (e.g. typo `lstrip("[")` misuse, or open a real error).
2. Select the broken lines → `Ctrl+I` or right-click → **Copilot → Ask**.
3. Paste the **exact error message** and ask:

```text
Here is the traceback: <paste>. Find the root cause, propose the
minimal fix, and explain in one sentence why it failed. Do not
change the function signature.
```

4. Apply with Keep → **re-run the program** to confirm.

---

### 5.7 Scenario D — Tests and commit messages

```text
# In chat, with count_tasks.py selected:
/tests for count_tasks covering: empty file, only pending, mixed
checkboxes, missing file (should raise FileNotFoundError).
Use unittest, no pytest dependency.
```

```text
# Commit message help — or use the Source Control view's
# "Generate Commit Message" (Copilot) action:
Summarise these staged changes as one imperative-mood commit
message, max 72 characters.
```

---

### 5.8 Giving Copilot good context

Copilot only sees what you give it (open tabs, selection, explicit attachments):

| Mechanism | How |
|---|---|
| **Selection** | Highlight code *before* `Ctrl+I` — scope is the selection |
| **File reference** | In chat, type `#` → pick a file (`#count_tasks.py`) |
| **Add context button** | `+` next to the chat input → attach files |
| **Explicit paste** | Paste errors, API docs, requirements directly |
| **Agent mode** | For multi-file work: `Ctrl+Shift+I`, prefer **Ask** first, then **Edit/Agent** |

**Prompt formula (use every time):**

```
WHAT you want  +  CONSTRAINTS (language, style, limits)  +  HOW to verify
```

**Weak:** `"write a function"`  
**Strong:** `"Write count_tasks(path) in Python stdlib only that returns
(pending, done) for GFM checkboxes; handle missing file with
FileNotFoundError; include 3 unittest cases."`

---

### 5.9 Copilot on GitHub.com (browser side)

Outside the IDE, at `github.com`:

| Feature | Where |
|---|---|
| **PR summaries & walkthrough** | Open any PR → Copilot button |
| **Code review comments** | PR **Files changed** → Copilot icon |
| **Explain a file** | Repo file view → Copilot |
| **Issue drafting** | Issues → Copilot assist |

Use these when reviewing teammates' PRs (Topic 4) — they speed up reading, but **you** still approve the merge.

---

### 5.10 Responsible-use rules (non-negotiable)

1. **Read every line you accept.** If you cannot explain it, do not commit it.
2. **Never paste secrets** (tokens, keys, passwords, private customer data) into chat.
3. **Test generated code** — Copilot hallucinates APIs that do not exist.
4. **Learning mode:** for assignments/exams where AI is prohibited, do not use Copilot; for normal project work, disclose AI assistance if your course/employer requires it.
5. **License/IP:** generated code can resemble public code; do not paste proprietary code into Copilot if your contract forbids it.
6. **Prefer small asks** — a 500-line generation is harder to review than five 50-line steps.

---

### 5.11 Practice exercise

1. Confirm Copilot is signed in (status bar / `Ctrl+Alt+I` opens chat without a login wall).
2. Open `todo.md` → `Ctrl+I` → ask for a one-line summary; verify counts manually.
3. Create `count_tasks.py` via inline chat; **run it** and compare to manual counts.
4. Break the script; use `/fix` (or paste the traceback) to repair it; re-run.
5. Generate unit tests; run them with `python -m unittest`.
6. Stage your files; use Copilot to draft a commit message; commit.
7. Press `Ctrl+Enter` on a completion to see alternative suggestions; cycle with `Alt+]`.

**Verification checklist — you have understood Topic 5 when:**
- [ ] You can open all three surfaces (Chat, Inline, Quick) from memory.
- [ ] You know `Tab` vs `Esc` vs `Alt+]` without thinking.
- [ ] You have used `#file` or `+` to attach explicit context at least once.
- [ ] You have *run and verified* Copilot-generated code, not just accepted it.
- [ ] You can state two limits of Copilot (hallucination, context blindness, secrets risk).

---

## Topic 6 — Understand How to Publish a Website Using GitHub Pages

### 6.1 What GitHub Pages is

- **Free** static hosting on `https://<username>.github.io/<repo>/` (project site) or `https://<username>.github.io/` (user/organization site from a special repo).
- Accepts plain files: HTML, CSS, JS, images, Markdown (with Jekyll processing if you want).
- **No server-side code** (no PHP, no databases, no `POST` handlers).
- Updates when you **push** to the published source — no build server required for plain HTML.

**Scenario:** publish the Student Task Tracker as a small static page listing tasks.

**Verified on this machine:** Python 3.13.3 is available for local preview; the sample site returned **HTTP 200** with correct body content when served with `python -m http.server`.

---

### 6.2 Choose a source strategy (three verified layouts)

| Strategy | Where `index.html` lives | Best when |
|---|---|---|
| **A. Branch root** | `main` (or `master`) at repository root | The repo *is* the site (most beginner-friendly) |
| **B. `/docs` folder** | `main` → `docs/index.html` | Repo also holds source code you do not want published |
| **C. `gh-pages` branch** | Dedicated orphan branch | Want zero coupling between app code and site |

#### Layout A — root of `main` (used below)

```
pages-demo/
├── index.html      ← served at https://<user>.github.io/<repo>/
├── README.md       ← not served as the homepage
└── .gitignore
```

**Tested structure:** `git ls-files` → `README.md`, `index.html`; commit `Add static site: index.html and README`.

#### Layout B — `/docs` folder

```
pages-docs-demo/
├── README.md
└── docs/
    └── index.html  ← served as the site root
```

**Tested:** `git ls-files` → `README.md`, `docs/index.html`.

#### Layout C — `gh-pages` orphan branch

```powershell
git switch --orphan gh-pages     # brand-new history, empty tree
# add ONLY site files here, then:
git add -A
git commit -m "Publish site"
git push -u origin gh-pages
git switch main                   # return to app code — histories stay separate
```

**Tested:** after `git switch --orphan gh-pages` + empty commit, `git log --oneline --all --graph` showed two independent roots (`main` and `gh-pages`), and `main` still had `app.py`.

---

### 6.3 Build a minimal valid page (Layout A)

Create `index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Student Task Tracker</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 2rem auto; padding: 0 1rem; }
    li.done { text-decoration: line-through; color: #666; }
  </style>
</head>
<body>
  <h1>Student Task Tracker</h1>
  <ul>
    <li class="done">Learn Git basics</li>
    <li class="done">Practice collaborative workflow</li>
    <li>Publish with GitHub Pages</li>
  </ul>
  <p>Built with GitHub Pages.</p>
</body>
</html>
```

Commit and push:

```powershell
git add index.html README.md
git commit -m "Add static site: index.html and README"
git push -u origin main
```

---

### 6.4 Preview locally before publishing (always)

**Method 1 — Python (verified here):**

```powershell
python -m http.server 8000
# open http://127.0.0.1:8000/  in your browser
```

**Verified:** requests to `/` and `/index.html` both returned **HTTP 200**, body contained `Student Task Tracker` and `Built with GitHub Pages`.

**Method 2 — VS Code:** install the **Live Server** extension → right-click `index.html` → *Open with Live Server*.

Stop the Python server with `Ctrl+C` in that terminal.

---

### 6.5 Enable Pages on GitHub (web UI)

1. Open your repository on GitHub → **Settings** → **Pages** (left sidebar).
2. Under **Build and deployment**:
   - **Source:** Deploy from a branch
   - **Branch:** `main` (or `gh-pages` for strategy C)
   - **Folder:** `/ (root)` for Layout A, `/docs` for Layout B
3. Click **Save**.
4. Wait ~1 minute; the top of the Settings → Pages panel shows:  
   `Your site is live at https://<username>.github.io/<repo>/`
5. Visit the URL — hard-refresh with `Ctrl+F5` if you see an old version (CDN cache).

**First-time repo URL rules:**
- Project site: `https://<username>.github.io/task-tracker/` (trailing slash matters for relative links).
- User site: create repo named exactly `<username>.github.io`, publish from its root → `https://<username>.github.io/`.

---

### 6.6 Every update after that

```powershell
# edit index.html ...
git add index.html
git commit -m "Update task list on homepage"
git push
```

GitHub Pages rebuilds automatically (usually under a minute). No manual "deploy" button for branch-based sources.

**Optional status check:** repo → **Actions** tab → *pages build and deployment* workflow → green check.

---

### 6.7 Custom domain (optional)

1. Buy a domain; at your registrar add:
   - `A` record → `185.199.108.153` (and the other three GitHub IPs from docs)
   - `CNAME www` → `<username>.github.io`
2. In repo Settings → Pages → **Custom domain** → enter domain → Save.
3. Wait for DNS check to pass → tick **Enforce HTTPS**.
4. Commit a `CNAME` file (Pages does this automatically once saved).

---

### 6.8 Jekyll / Markdown sites (optional upgrade)

- Files like `about.md` are rendered by GitHub's Jekyll automatically.
- Add front matter to control layout:

```markdown
---
layout: default
title: About
---
# About this tracker
```

- Want a theme? Add `_config.yml`:

```yaml
theme: minima
```

- Local Jekyll build requires Ruby — skip it while learning; push and let GitHub build.

---

### 6.9 Troubleshooting

| Symptom | Fix |
|---|---|
| 404 on site URL | Check Settings → Pages shows the green live URL; confirm branch/folder match where `index.html` actually is |
| Old content | Hard refresh; wait 60s; check Actions run status |
| CSS/images 404 | Use **relative** paths (`style.css`, `img/logo.png`), never absolute (`C:\...` or `/home/...`) |
| Blank page | Open browser DevTools → Console; validate HTML; ensure file is UTF-8 |
| `index.html` in subfolder only | Point Pages folder to `/docs`, or move file to root |
| Pushed but Pages not rebuilding | Settings → Pages source still on old branch; re-save |

---

### 6.10 Command cheat-sheet (Topic 6)

| Command / action | Purpose |
|---|---|
| `python -m http.server 8000` | Local preview |
| `git switch --orphan gh-pages` | Start independent site branch |
| Settings → Pages → branch/folder | Choose publish source |
| `git push` | Triggers rebuild |
| `CNAME` file / Settings custom domain | Custom hostname |

---

### 6.11 Practice exercise

1. Create repo `task-tracker-site` (public — Pages needs public for free accounts on some plans; private Pages may require Pro).
2. Add the `index.html` from §6.3; push to `main`.
3. Preview with `python -m http.server 8000` **before** enabling Pages — confirm HTTP 200.
4. Settings → Pages → `main` / root → Save.
5. Open the live URL; confirm content matches local preview.
6. Edit the page, push, and observe the auto-update.
7. (Stretch) Move the file to `docs/`, switch Pages folder to `/docs`, verify the site still works.

**Verification checklist — you have understood Topic 6 when:**
- [ ] You can name the three source strategies and when to use each.
- [ ] You have previewed a site locally and seen HTTP 200 with your content.
- [ ] Your GitHub repo shows a live `*.github.io` URL with the correct page.
- [ ] You know a plain `git push` is the deploy command.
- [ ] You can diagnose a 404 by checking branch/folder vs Settings → Pages source.

---

## Topic 7 — Know How to Identify Beginner-Friendly Open-Source Contributions

### 7.1 What "beginner-friendly" actually means

A suitable first contribution is:

- **Small and scoped** — a maintainer can review the diff in a few minutes
- **Clearly described** — the issue says what is wrong, where to look, and what "done" looks like
- **On an active repo** — someone still merges PRs (recent commits, recent replies)
- **Not already claimed** — no assignee, no linked open PR, nobody deep in the comments
- **Within your skills** — documentation, tests, typo fixes, tiny bug fixes, examples

**Good first task types (in ascending difficulty):**

| Type | Why it is safe |
|---|---|
| Typos / README fixes | Zero runtime risk |
| Documentation gaps | Verify by reading |
| Missing unit tests | Behaviour already defined |
| Small bug with repro steps | Clear pass/fail |
| `good first issue`-labeled code tasks | Maintainer pre-vetted |

**Avoid for your first PR:** auth/security changes, database migrations, dependency bumps, public API redesigns, release tooling, anything with a 40-file diff.

---

### 7.2 Labels to know (they are not all equal)

| Label | Meaning |
|---|---|
| `good first issue` | GitHub's standard newcomer label (space-separated) |
| `good-first-issue` | Same idea, **hyphenated** — a *different* label string; search both |
| `help wanted` | Maintainers want help; difficulty varies — wider net after your first PR |
| `beginner-friendly`, `first-timers-only` | Explicit newcomer labels (project-specific) |
| `easy`, `starter`, `E-easy`, `difficulty: easy` | Lower complexity; not always first-timer-only |
| `documentation`, `tests`, `bug` | Scope hints — docs/tests are excellent first targets |

**Critical rule:** labels are a *signal, not a guarantee*. Always open the issue and read it (§7.4).

---

### 7.3 Where to find issues (in the order you should use them)

#### Method 1 — Software you already use (best)

1. List tools/libraries you touch daily (VS Code extensions, Python packages, frameworks from your course).
2. Open that repo on GitHub → append **`/contribute`** to the URL:

```
https://github.com/<owner>/<repo>/contribute
```

This hidden page lists contributing guidelines plus open `good first issue` items. *(Confirmed by GitHub's own docs and blog.)*

3. If empty, check **Issues → Labels → `good first issue`** or **`help wanted`**.

#### Method 2 — GitHub search (copy-paste ready)

Paste into the github.com search bar (adjust language/date):

```text
is:issue is:open label:"good first issue" language:python no:assignee -linked:pr updated:>2026-09-01 pushed:>2026-06-01
```

| Qualifier | Purpose |
|---|---|
| `is:issue is:open` | Open issues only (drops PRs) |
| `label:"good first issue"` | Beginner label (run a **second** search for `label:"good-first-issue"`) |
| `language:python` | Match a language you can actually patch |
| `no:assignee` | Nobody formally claimed it |
| `-linked:pr` | No PR already attached (huge noise filter) |
| `updated:>…` | Issue itself is still alive |
| `pushed:>…` | Repository received recent pushes (not a museum) |
| `comments:<3` | Optional: less crowded threads |
| `stars:>100` | Optional: crude "real project" filter |
| `repo:owner/name` or `org:name` | Narrow once you picked a project |

**Bookmark** one filtered search URL and revisit weekly.

#### Method 3 — Aggregators (pre-filtered indexes)

| Site | Notes |
|---|---|
| **goodfirstissue.org** | Indexes hundreds of thousands of open `good first issue`s; filter by language; shows difficulty/time estimates *(live in Dec 2026 — verified via search)* |
| **helpwanted.dev** | Live hubs per language; scores active repos; blog documents the 2026 search approach |
| **up-for-grabs.net** | Long-running; each project declares its own newcomer label |
| **CodeTriage** | Emails you one issue per day from projects you follow |
| **firsttimersonly** | Curated for absolute first contributions |
| **goodfirstissue.dev** | Projects admitted only if active + documented + licensed |

#### Method 4 — Events with deadlines

- **Hacktoberfest** (October) — many repos add `hacktoberfest` labels
- **Google Summer of Code**, **Outreachy** — larger programs, apply via their timelines
- **Hacktoberfest-quality repos year-round:** freeCodeCamp (`help wanted`), public-apis, docs repos (`github/docs`, `mdn/content`)

#### Method 5 — Copilot as a finder (ties to Topic 5)

On `github.com` → Copilot chat → **Ask** mode:

```text
I'm looking for open source projects written in Python that accept new
contributors. Use the good first issue or help wanted labels and have
over 100 stars. List 10 with links.
```

---

### 7.4 Vet the issue before you write a line of code (5-minute checklist)

Open the issue and confirm **all** of these:

- [ ] **Still open** — not closed while you were browsing
- [ ] **No assignee** and no comment like *"working on this"* / *"PR incoming"*
- [ ] **No linked open PR** (check the issue's development sidebar)
- [ ] **Description is actionable** — expected vs actual, file paths, examples
- [ ] **Repo is alive** — last commit within a few months; maintainers replied recently
- [ ] **You can run the project locally** — README has setup steps
- [ ] **`CONTRIBUTING.md` exists** and you have *read* it (branch naming, PR rules, CLA/DCO, AI-code policy)
- [ ] **License exists** (MIT, Apache-2.0, etc.) — no license = no safe contribution
- [ ] **Scope fits a first PR** — you can explain the change in two sentences

**If the issue lacks detail:** comment before coding:

```text
Hi! I'd like to take this as my first contribution. My plan is to
<one-sentence approach>. Is that the direction you want? I'll open a
PR once confirmed.
```

Asking first prevents wasted weekends — this is normal etiquette, not weakness.

---

### 7.5 The contribution workflow (Git commands you already know)

This reuses Topics 1–4 exactly — only the remote changes (you do not have push rights, so you **fork**).

```powershell
# 1. Fork the repo on GitHub (button: Fork → Create fork)

# 2. Clone YOUR fork
git clone https://github.com/<you>/<repo>.git
cd <repo>

# 3. Add the original project as "upstream"
git remote add upstream https://github.com/<owner>/<repo>.git
git fetch upstream

# 4. Branch from up-to-date default branch
git switch -c fix/issue-123-typo upstream/main

# 5. Make the change, verify (run tests/build if any)
# ...edit files...
git add -A
git commit -m "Fix typo in installation docs (fixes #123)"

# 6. Push to YOUR fork
git push -u origin fix/issue-123-typo

# 7. Open PR on GitHub: base = upstream main, head = your fork branch
```

**PR body template (what maintainers want to see):**

```markdown
## What
- Fixes #123
- Corrected the install command for Windows

## Why
- Command as written fails on PowerShell

## How to test
1. Follow README install steps on Windows
2. Command completes without error
```

**After review feedback:** same branch, new commits, `git push` (Topic 4, Stage 4).  
**After merge:** delete your local/remote branch; `git fetch upstream` and start the next issue from a fresh `upstream/main`.

---

### 7.6 Contribution types that are always welcome

1. **Documentation** — fix broken links, clarify setup, translate README sections, improve error messages in docs.
2. **Tests** — add a missing test for existing behaviour (never change behaviour in a test-only PR).
3. **Bug reports** — even without code: minimal repro steps, expected vs actual, environment.
4. **Reviewing others' PRs** — try the branch, leave a polite comment; maintainers notice.
5. **Triaging issues** — add labels (if allowed), reproduce bugs, close duplicates with kind notes.

---

### 7.7 Red flags (walk away)

| Red flag | Why |
|---|---|
| No `CONTRIBUTING.md`, no README setup | You will guess wrong |
| Last commit years ago | PRs will rot unreviewed |
| Issue open 18+ months with zero maintainer replies | Abandoned backlog |
| "good first issue" that needs architecture knowledge | Misleading label |
| Bots auto-close PRs from new accounts without explanation | Hostile onboarding |
| Repo demands CLA you cannot sign (employer conflict) | Legal blocker |
| Comments show three people already attempting it | Collision risk |

---

### 7.8 Practice exercise

1. Pick **one tool you already use** that lives on GitHub.
2. Visit `https://github.com/<owner>/<repo>/contribute` — note what you find.
3. Run a GitHub search from §7.3 Method 2 with your favourite language; save the bookmark.
4. Open **three** candidate issues; complete the §7.4 checklist on each; reject at least one with a stated reason.
5. On the survivor: read `CONTRIBUTING.md` fully; comment claiming intent if no assignee.
6. Fork → branch → change → commit referencing the issue number → push → open PR using the template.
7. Respond to any review feedback on the same branch.
8. After merge (or closure), record what you learned for next time.

**Verification checklist — you have understood Topic 7 when:**
- [ ] You can construct a GitHub search that filters unclaimed, active, language-matched beginner issues.
- [ ] You know `good first issue` vs `help wanted` vs `good-first-issue` (string difference!).
- [ ] You have run the 5-minute vetting checklist and can justify rejecting an issue.
- [ ] You understand fork → `upstream` → branch → PR, and can map each step to a Topic 1–4 command.
- [ ] You have read a real `CONTRIBUTING.md` and can name one project-specific rule from it.

---

## Topic 8 — Understand How to Improve Your GitHub Profile for Placements

### 8.1 How a recruiter actually reads your profile (~11–30 seconds)

Ordered by what multiple 2026 recruiter/hiring-manager breakdowns report they check first:

| Priority | Element | What they are really asking |
|---|---|---|
| 1 | **Pinned repositories** (max 6) | "Can this person finish and present real work?" |
| 2 | **README quality** of those repos | "Can they explain what they built?" |
| 3 | **Live demo / deploy link** | "Does it actually run?" |
| 4 | **Recent activity** (graph + last commits) | "Are they coding now?" |
| 5 | **Commit history quality** | "Do they work incrementally or one giant dump?" |
| 6 | **Open-source PRs** | "Can they work in someone else's codebase?" |
| 7 | **Profile README + bio** | "Who are they, what do they want?" |
| 8 | **Code quality** in one opened file | "Would I want to review their PRs?" |

**Implication:** optimize in this order. A gorgeous profile README cannot save empty pins; perfect pins with no README still lose.

---

### 8.2 Profile README — the special repository

**Rule (GitHub official):** create a **public** repository named **exactly your username**, with a non-empty `README.md` at the root. It renders at the top of `github.com/<you>`.

```powershell
# On GitHub: New repository → name = your username → Public → Add README
git clone https://github.com/<you>/<you>.git
cd <you>
```

**What goes in it (in this order):**

1. **One-line positioning** — role + stack + focus (not "passionate coder on a journey")
2. **Currently building** — 1–2 active projects, one line each
3. **Selected work** — 3–5 links matching your target role
4. **Contact** — email + LinkedIn (channels you actually check)
5. Optional: hiring status, one small stats widget *at most*

**Template (copy and edit):**

```markdown
# Hi, I'm <Name>

<Backend / Frontend / Data> engineer focused on <specific area>.
Currently looking for: <role type> roles.

**Start here**
- [project-a](link) — <one-line problem + outcome, with a number if real>
- [project-b](link) — <one-line problem + outcome>
- [oss-contribution](link) — merged PR into <upstream project>

**Stack:** <5–8 items max, matching the job description>

**Elsewhere:** [LinkedIn](link) · [Portfolio/Pages site](link) · email in profile
```

**Skip (they actively hurt with technical readers):**
- Skill-icon walls (40 logos = no depth signal)
- Visitor counters, trophy spam, animated pandas
- 25-language lists your repos do not support
- A README that needs a table of contents

**Update quarterly** — a "currently building" line from 2024 signals neglect.

---

### 8.3 Pinned repositories — quality over quantity

| Rule | Detail |
|---|---|
| **Max 6** (repos + gists combined) | **3–5 strong pins beat 6 padded ones** |
| **Strongest first** | Recruiters read left→right, rarely reach pin 6 |
| **Match the target role** | Backend roles → lead with APIs/services, not CSS demos |
| **Own work over raw forks** | A fork with zero of your commits dilutes the grid |
| **Include one collaboration signal** | A merged open-source PR shows you can work upstream |
| **Recent** | At least one pin with commits in the last 6 months |
| **Every pin has a written "About" description** | Value, not stack: *"Rate-limited URL shortener with Redis analytics, 94% test coverage"* ≠ *"Node project"* |

**Curation actions:**
- Profile → **Customize your pins** → drag to reorder
- **Archive** (`Settings → Archive this repository`) abandoned tutorial junk
- **Unpin** anything you cannot explain for 20 minutes in an interview — *every pinned project becomes an interview question*

---

### 8.4 Project README — the 45-minute highest-ROI fix

Each pinned repo's README must answer, **in this order**, within the first screen:

1. **What** — one sentence, plain English  
2. **Why** — the problem it solves  
3. **Looks like** — screenshot / GIF / demo link (if UI)  
4. **How to run** — copy-pasteable clone → install → start  
5. **Architecture** (optional) — 3 bullets or a diagram  
6. **What I'd do next / known limits** — signals engineering maturity  

**Plus repo hygiene:**

```text
[ ] Description filled in (About box)
[ ] 5–8 topics/tags set (discoverability)
[ ] LICENSE file (MIT/Apache-2.0)
[ ] .gitignore excludes secrets, node_modules, .env
[ ] Live demo link when applicable (GitHub Pages from Topic 6, Vercel, Render)
[ ] Green CI badge if you have Actions tests
[ ] Sensible commit history (atomic messages from Topic 1 — not one "final final" dump)
[ ] No API keys ever committed (rotate any that were)
```

**Secret sweep before pinning:**

```powershell
git log --all --pretty=format: --name-only | Sort-Object -Unique | Select-String -Pattern "\.env|secret|credential|id_rsa|\.pem"
```

If anything sensitive appears in history, rotate the credential first, then purge (filter-repo) — rotation is non-negotiable.

---

### 8.5 Contribution graph — honest and correctly attributed

**What counts (GitHub rules):**
- Commits to **default branch** (or `gh-pages`) of repos
- With an **email linked to your GitHub account**
- Issues, PRs, reviews, discussions (when they meet criteria)
- Creating/forking repos always counts

**What does NOT count:**
- Commits on long-lived feature branches never merged (only the merged ones count after merge, on the default branch)
- Commits authored with an unlinked email
- Pushes to forks you never PR'd

**Verify your email is linked (run now):**

```powershell
git config --global user.email          # must match a email in GitHub → Settings → Emails
git log -1 --format=%ae                 # author email of last commit
```

**Both must be an email you have added (and ideally verified) on GitHub**, or your green squares will not move no matter how much you push.

**Optional:** Settings → Emails → *Include private contributions* if your real work is on private repos (counts show, names stay hidden).

**Never:** empty-commit scripts, fake daily commits, contribution bots. Experienced reviewers spot a manufactured graph in seconds — a sparse honest graph beats a fake dense one.

---

### 8.6 Bio, photo, and discoverability

| Item | Guideline |
|---|---|
| **Avatar** | Clear face photo (not anime/landscape) — profiles with real photos get more profile visits |
| **Display name** | Real name matching your resume |
| **Bio (160 chars)** | Role + stack + focus, e.g. `CS undergrad · Python & React · building developer tools` |
| **Location** | City (helps local recruiters) |
| **Website** | Your GitHub Pages portfolio (Topic 6) or personal site |
| **Social links** | LinkedIn at minimum |
| **Settings → Jobs Profile** | *"Available for hire"* if you want inbound |
| **Resume** | Put `github.com/<you>` on the resume itself (GitHub's own career guide recommends this) |
| **Username** | Professional, stable; renaming breaks old links |

---

### 8.7 The one-hour cleanup checklist

1. **Profile README** created in `<you>/<you>` with the §8.2 template.  
2. **Pin 3–5** strongest, role-relevant repos; strongest first; write About lines.  
3. **Archive/unpin** tutorial clones, `test2`, half-finished experiments.  
4. **README pass** on every pin (§8.4) — 45 minutes total for 3 repos.  
5. **Demo links** wherever a static deploy is possible (reuse Topic 6 Pages).  
6. **Secret scan** (§8.4 command) on all pinned repos.  
7. **Email check** (§8.5) so activity is attributed.  
8. **Topics + LICENSE + description** on each pin.  
9. **Profile photo, bio, LinkedIn, portfolio URL** set.  
10. **Open a browser in incognito** and visit your own profile — can you understand it in 30 seconds? Ask a friend for a 10-second reaction.

---

### 8.8 30-day placement plan (maps to earlier topics)

| Week | Action | Uses |
|---|---|---|
| **1** | Cleanup + profile README + pins | §8.2–8.7 |
| **2** | Polish 2 project READMEs; deploy one demo with Pages | Topics 6, 8.4 |
| **3** | Ship one small open-source PR (Topic 7 workflow) | Topics 3, 4, 7 |
| **4** | Add tests/CI to your best project; write a short "lessons" section in its README | Topics 1–5 |

**Ongoing habits:**
- Small, meaningful commits with imperative messages (Topic 1)
- Branch → PR → review even on solo repos (Topics 3–4) so history tells a story
- One merged external PR per quarter is worth more than 100 green squares
- Re-read pinned projects before each interview — you will be asked about them

---

### 8.9 Common placement-killing mistakes

| Mistake | Why it hurts |
|---|---|
| Pinned forks with no personal commits | Looks like you only clone |
| Default CRA/`create-*` READMEs untouched | Signals tutorial-following, not building |
| One giant `initial commit` per project | No evidence of incremental work |
| Committed `.env` / API keys | Careless or worse — immediate trust loss |
| Repo named `major-project`, `xyz-final` | Cannot be understood at a glance |
| Code you cannot explain (AI wrote it) | Fails the first technical question |
| Empty graph for 6 months | "Not currently coding" perception |
| Badge-soup profile README | Noise; recruiters skip it |

---

### 8.10 Final self-audit (answer yes/no)

- [ ] Incognito visitor understands my role and focus in 10 seconds  
- [ ] 3–5 pins, strongest first, all with descriptions and real READMEs  
- [ ] At least one live demo URL works right now  
- [ ] At least one project I can defend for 20 minutes in an interview  
- [ ] ≥1 merged open-source PR (or a clear plan this month)  
- [ ] Commit emails linked; graph shows recent honest activity  
- [ ] No secrets anywhere in pinned repos  
- [ ] Profile URL is on my resume  
- [ ] Bio, photo, LinkedIn complete  
- [ ] I would hire the person on this profile for my target role  

**Score 9+/10 → placement-ready. 6–8 → fix the unchecked items this week. ≤5 → start with §8.7 in order.**

---

## Appendix A — Full-command revision (Topics 1–8)

```bash
# Setup
git config --global user.name / user.email

# Local cycle
git init | git status | git add | git diff | git commit -m "Imperative message"
git log --oneline --graph | git restore | git mv | .gitignore

# Remote cycle
git remote add origin <url> | git push -u origin <branch> | git push | git pull | git clone <url>

# Branches & PRs
git switch -c <branch> | git diff A...B | git merge --no-ff | git branch -d
git push -u origin <branch>   # then open PR on GitHub

# Collaboration
git fetch origin | (review) | fix on same branch | maintainer merges | author pulls

# Copilot (VS Code)
Ctrl+Alt+I chat · Ctrl+I inline · Tab accept · Esc dismiss · #file context

# Pages
python -m http.server 8000 | Settings → Pages → branch/folder | git push = deploy

# Open source
/github.com/<owner>/<repo>/contribute
is:issue is:open label:"good first issue" language:<lang> no:assignee -linked:pr
fork → remote add upstream → branch from upstream/main → PR

# Profile
repo <username>/<username> README | pin 3–5 | email linked | archive junk
```

---

## Appendix B — Verification log (what was tested while writing this guide)

| Topic | Verified on machine |
|---|---|
| 1 | `init/add/commit/log/diff/restore/mv/rm --cached/.gitignore` — full cycle, Git 2.49 |
| 2 | `remote add/set-url/remove`, `push -u`, clone, fetch, **push rejection → pull → conflict → resolve → push**; `ssh-keygen`; GCM `credential.helper=manager`; `gh` absent → web UI path documented |
| 3 | `switch -c/-`, three-dot diff, `merge-base`, fast-forward vs `--no-ff` graphs, `branch -d` refusal + `-D`, push feature branch, `branch -r` |
| 4 | Two-clone Alice/Bob simulation: issue→branch→push→fetch/diff review→feedback commits→merge `--no-ff`→push→delete remote branch→pull sync; final graphs identical |
| 5 | VS Code 1.149 + built-in `copilot-chat` 0.77.0 confirmed; install CLI path exercised; shortcuts cross-checked vs 2026 official docs |
| 6 | Three layouts (root / `docs/` / orphan `gh-pages`) committed; **local HTTP 200** with correct HTML body via `python -m http.server` |
| 7 | 2026-current aggregators and search qualifiers researched (goodfirstissue.org, helpwanted.dev, `/contribute`, label string differences) |
| 8 | 2026 recruiter-audit sources + GitHub official profile/resume docs; email-attribution commands documented |

---

*End of guide — Topics 1–8 complete.*

