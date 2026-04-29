# Agent Instructions: Safe File Handling Strategy

## Safe Execution Mode [ACTIVE]
This repository operates under a strict **Safe Execution Mode** to ensure absolute stability during debugging and zero interruption of currently running services.

### 1. In-Place Modifications Only
- **NO file deletion.**
- **NO file moving.**
- **NO renaming existing files.**
- Only edit existing files or create brand new ones.
- **Always confirm before structural changes.**
- Avoid large-scale file system restructuring. Keep the existing directory structure intact and simply append or edit what is necessary.

### 2. Safeguards Against Destructive Actions
- **Ask First:** Before performing any potentially destructive action (such as wiping a file's contents entirely or attempting to delete a folder), you must explicitly ask the user for permission and receive approval.
- **Skip if Locked:** If a file operation fails with `EPERM`, `EBUSY`, or a file lock error (which frequently occurs on Windows when a file is actively open in VS Code, or a dev server like Node/Python is running), gracefully catch the error. Do not force the operation. Notify the user of the lock and ask them to close the process before retrying.

### 3. Windows Compatibility
- Never use generic bash commands like `mv`, `rm`, or `cp` directly in terminal execution, as these can trigger native Windows permission faults or lock conflicts.
- Always rely on native, specific API tools for file modifications rather than terminal scripting.
- Execute file edits sequentially. Do not run parallel file modifications on the same file, as Windows will lock the resource during the first write.

---
*By following these rules, agents will ensure seamless compatibility with the Windows OS and prevent permission/locking crashes during project execution.*
