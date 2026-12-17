#!/usr/bin/env python3
"""Sync changes from upstream agentskills/agentskills and translate docs to Simplified Chinese."""

from __future__ import annotations

import json
import os
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SYNC_FILE = ROOT / ".upstream-sync"

TRANSLATABLE_EXTENSIONS = {".md", ".mdx"}
TRANSLATABLE_EXACT = {"docs/docs.json", "docs/snippets/clients.jsx"}
IGNORED_PREFIXES = (".github/", ".upstream-sync")


def run_git(*args: str, check: bool = True) -> str:
    result = subprocess.run(
        ["git", *args],
        cwd=ROOT,
        text=True,
        capture_output=True,
        check=check,
    )
    return result.stdout.strip()


def should_ignore(path: str) -> bool:
    return any(path.startswith(prefix) for prefix in IGNORED_PREFIXES)


def is_translatable(path: str) -> bool:
    if path in TRANSLATABLE_EXACT:
        return True
    p = Path(path)
    if p.suffix.lower() not in TRANSLATABLE_EXTENSIONS:
        return False
    # Translate root README and anything under docs/
    return path == "README.md" or path.startswith("docs/")


def call_llm(system_prompt: str, user_prompt: str) -> str:
    """Call Gemini, OpenAI-compatible API, or GitHub Models using stdlib."""
    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    openai_key = os.environ.get("OPENAI_API_KEY", "").strip()
    github_token = os.environ.get("GITHUB_TOKEN", "").strip()

    if gemini_key:
        model = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{model}:generateContent?key={gemini_key}"
        )
        payload = {
            "system_instruction": {"parts": [{"text": system_prompt}]},
            "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
            "generationConfig": {"temperature": 0.2},
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=180) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        return data["candidates"][0]["content"]["parts"][0]["text"]

    if openai_key:
        base_url = os.environ.get("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
        model = os.environ.get("OPENAI_MODEL", "gpt-4o-mini")
        url = f"{base_url}/chat/completions"
        token = openai_key
    elif github_token:
        url = "https://models.github.ai/inference/chat/completions"
        model = os.environ.get("OPENAI_MODEL", "openai/gpt-4o-mini")
        token = github_token
    else:
        raise RuntimeError(
            "No LLM credentials available. Set GEMINI_API_KEY, OPENAI_API_KEY, or GITHUB_TOKEN."
        )

    payload = {
        "model": model,
        "temperature": 0.2,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {token}",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=180) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    return data["choices"][0]["message"]["content"]


def strip_code_fence(text: str) -> str:
    stripped = text.strip()
    if stripped.startswith("```"):
        lines = stripped.splitlines()
        if len(lines) >= 2 and lines[-1].strip() == "```":
            return "\n".join(lines[1:-1]) + "\n"
    return text


def translate_file(path: str, english_content: str, existing_cn: str | None) -> str:
    system_prompt = (
        "You are a professional technical translator translating the Agent Skills documentation "
        "into natural, accurate Simplified Chinese (简体中文). "
        "Rules:\n"
        "1. Preserve ALL Markdown/MDX syntax, YAML frontmatter keys, JSX tags/imports/props, "
        "URLs, file paths, CLI commands, and code blocks exactly.\n"
        "2. Translate YAML frontmatter values for `title`, `sidebarTitle`, and `description`.\n"
        "3. Keep technical terms like `SKILL.md`, `Agent Skills`, `frontmatter`, `MCP`, `YAML`, `JSON` "
        "accurate and consistent.\n"
        "4. For `docs/docs.json`, only translate user-facing strings (`banner.content`, `navigation` `group` titles) "
        "and keep all JSON keys, page slugs, and structure intact.\n"
        "5. For `docs/snippets/clients.jsx`, only translate each client's `description` field; keep all URLs, "
        "image paths, names, and JS syntax intact.\n"
        "6. Output ONLY the complete translated file content, with no extra commentary or outer markdown fences."
    )
    user_parts = [f"File path: `{path}`\n\nLatest English source:\n{english_content}"]
    if existing_cn:
        user_parts.append(
            f"\nPrevious Chinese translation (for terminology consistency):\n{existing_cn}"
        )
    translated = call_llm(system_prompt, "\n".join(user_parts))
    return strip_code_fence(translated)


def main() -> int:
    if not SYNC_FILE.exists():
        print("Missing .upstream-sync file", file=sys.stderr)
        return 1

    last_sha = SYNC_FILE.read_text(encoding="utf-8").strip()
    upstream_sha = run_git("rev-parse", "upstream/main")

    if last_sha == upstream_sha:
        print(f"Already up to date with upstream/main ({upstream_sha[:8]}).")
        return 0

    print(f"Syncing upstream changes: {last_sha[:8]} -> {upstream_sha[:8]}")
    diff_output = run_git("diff", "--name-status", f"{last_sha}..upstream/main")
    if not diff_output:
        SYNC_FILE.write_text(upstream_sha + "\n", encoding="utf-8")
        return 0

    for line in diff_output.splitlines():
        parts = line.split("\t")
        status = parts[0]
        if status.startswith("R") and len(parts) == 3:
            old_path, new_path = parts[1], parts[2]
            if not should_ignore(old_path) and (ROOT / old_path).exists():
                run_git("rm", "-f", old_path)
            target_path = new_path
            op = "A"
        else:
            target_path = parts[1]
            op = status[0]

        if should_ignore(target_path):
            print(f"Skipping ignored path: {target_path}")
            continue

        if op == "D":
            if (ROOT / target_path).exists():
                run_git("rm", "-f", target_path)
                print(f"Removed: {target_path}")
            continue

        if is_translatable(target_path):
            english_content = run_git("show", f"upstream/main:{target_path}")
            existing_cn = (
                (ROOT / target_path).read_text(encoding="utf-8")
                if (ROOT / target_path).exists()
                else None
            )
            print(f"Translating: {target_path}")
            try:
                translated = translate_file(target_path, english_content, existing_cn)
            except urllib.error.HTTPError as exc:
                body = exc.read().decode("utf-8", errors="replace")
                print(f"LLM API error for {target_path}: {exc.code} {body}", file=sys.stderr)
                return 1
            dest = ROOT / target_path
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(translated.rstrip() + "\n", encoding="utf-8")
        else:
            run_git("checkout", "upstream/main", "--", target_path)
            print(f"Synced verbatim: {target_path}")

    SYNC_FILE.write_text(upstream_sha + "\n", encoding="utf-8")
    print(f"Updated .upstream-sync to {upstream_sha[:8]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
