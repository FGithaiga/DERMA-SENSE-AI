import os
import hashlib
from collections import defaultdict

SKIP_FOLDERS = {
    "dermasense_env",
    ".git",
    ".venv",
    "node_modules",
    "__pycache__"
}

files_by_hash = defaultdict(list)

for root, dirs, files in os.walk("."):
    dirs[:] = [d for d in dirs if d not in SKIP_FOLDERS]

    for filename in files:
        path = os.path.join(root, filename)

        try:
            with open(path, "rb") as file:
                file_hash = hashlib.sha256(file.read()).hexdigest()
            files_by_hash[file_hash].append(path)
        except (PermissionError, OSError):
            continue

duplicates = {
    file_hash: paths
    for file_hash, paths in files_by_hash.items()
    if len(paths) > 1
}

if not duplicates:
    print("No duplicate files found outside excluded folders.")
else:
    print("\nDUPLICATE FILES FOUND:\n")

    for number, paths in enumerate(duplicates.values(), start=1):
        print(f"\nDuplicate group {number}:")
        for path in paths:
            print(f"  {path}")

    print(f"\nTotal duplicate groups: {len(duplicates)}")
