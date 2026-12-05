"""Import downloaded agent guidance as inert, pinned project references.

Usage: python3 scripts/install_agent_library.py /tmp/agent-install
Downloads are prepared separately; no upstream scripts or installers are executed.
"""

import hashlib
import json
import shutil
import sys
from pathlib import Path


def install(staging: Path, destination: Path) -> dict:
    collections = []
    for key, label in (("agency", "agency-agents"), ("ecc", "ecc")):
        metadata = json.loads((staging / f"{key}-meta.json").read_text())
        commit = (staging / f"{key}-commit.txt").read_text().strip()
        roots = list((staging / key).iterdir())
        if len(roots) != 1 or not roots[0].is_dir():
            raise ValueError(f"Expected one source root for {key}")
        source = roots[0]
        if key == "agency":
            divisions = json.loads((source / "divisions.json").read_text())["divisions"]
            agent_paths = sorted(p for name in divisions for p in (source / name).rglob("*.md"))
            selected = list(divisions) + ["strategy", "examples", "divisions.json", "README.md", "LICENSE", "SECURITY.md"]
        else:
            agent_paths = sorted((source / "agents").rglob("*.md"))
            selected = ["agents", "rules", "contexts", "commands", "skills", ".agents/skills", "README.md", "LICENSE", "SECURITY.md", "VERSION"]
        target = destination / label
        if target.exists():
            shutil.rmtree(target)
        target.mkdir(parents=True)
        records = []
        for relative in selected:
            entry = source / relative
            if not entry.exists():
                continue
            candidates = sorted(entry.rglob("*")) if entry.is_dir() else [entry]
            for path in candidates:
                rel = path.relative_to(source)
                if path.is_symlink():
                    raise ValueError(f"Refusing symbolic link: {rel}")
                if not path.is_file() or any(part in {".git", "node_modules", "__pycache__"} for part in rel.parts):
                    continue
                output = target / rel
                output.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(path, output)
                output.chmod(0o644)
                records.append({"path": str(rel), "sha256": hashlib.sha256(output.read_bytes()).hexdigest()})
        agents = [str(p.relative_to(source)) for p in agent_paths]
        installed_paths = {record["path"] for record in records}
        if not agents or not set(agents).issubset(installed_paths):
            raise ValueError(f"Missing source agent profiles for {label}")
        collections.append({
            "name": label,
            "repository": f"https://github.com/{metadata['full_name']}",
            "commit": commit,
            "license": "MIT",
            "mode": "reference-only-no-runtime",
            "agent_count": len(agents),
            "agents": agents,
            "files": records,
        })
    manifest = {"schema_version": 1, "collections": collections}
    (destination / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    return manifest


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: install_agent_library.py STAGING_DIRECTORY")
    project = Path(__file__).resolve().parent.parent
    result = install(Path(sys.argv[1]), project / ".agent-library")
    for collection in result["collections"]:
        print(f"{collection['name']}: {collection['agent_count']} agent profiles, {len(collection['files'])} reference files")