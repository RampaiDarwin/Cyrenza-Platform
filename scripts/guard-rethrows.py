#!/usr/bin/env python3
"""Guard all `throw error;` re-throws in store catch blocks with isSilentError."""

import re
import os

STORES_DIR = '/Users/tumelorampai/Cyrenza-Platform-Vite/apps/workspace/src/stores'
IMPORT_LINE = "import { isSilentError } from '@/lib/api/errors';"

def process_file(fpath):
    with open(fpath, 'r') as f:
        content = f.read()

    original = content

    # 1. Add isSilentError import if missing
    if 'isSilentError' not in content:
        lines = content.split('\n')
        last_single_import_idx = -1
        for i, line in enumerate(lines):
            stripped = line.strip()
            # Match single-line imports: import ... from '...';
            if stripped.startswith('import ') and 'from' in stripped and stripped.endswith("';"):
                last_single_import_idx = i
        if last_single_import_idx >= 0:
            lines.insert(last_single_import_idx + 1, IMPORT_LINE)
            content = '\n'.join(lines)

    # 2. Replace all `throw error;` with guarded version
    content = re.sub(
        r'^(\s+)throw error;',
        r'\1if (!isSilentError(error)) throw error;',
        content,
        flags=re.MULTILINE,
    )

    if content != original:
        with open(fpath, 'w') as f:
            f.write(content)
        count = content.count('if (!isSilentError(error)) throw error;')
        print(f'  {fpath}: {count} throw(s) guarded')
        return True
    return False


def main():
    modified = 0
    print(f'Walking: {STORES_DIR}')
    for root, _dirs, files in os.walk(STORES_DIR):
        for fname in sorted(files):
            if not fname.endswith('.ts'):
                continue
            fpath = os.path.join(root, fname)
            with open(fpath, 'r') as f:
                raw = f.read()
            has_throw = 'throw error;' in raw
            print(f'  {fname}: has_throw={has_throw}')
            if not has_throw:
                continue
            if process_file(fpath):
                modified += 1
    print(f'\nTotal: {modified} files modified')


if __name__ == '__main__':
    main()
