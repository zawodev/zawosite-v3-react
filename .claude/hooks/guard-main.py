#!/usr/bin/env python3
# PreToolUse hook: main moves only through merged PRs, so block commits, merges and pushes onto it
# text heuristics against agent mistakes, not a security boundary
import json
import os
import re
import shlex
import subprocess
import sys

WRITE_SUBCOMMANDS = {"commit", "merge", "rebase", "cherry-pick", "revert", "am"}
PROTECTED = "main"


def deny(reason):
    print(json.dumps({
        "hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": reason,
        }
    }))
    sys.exit(0)


def current_branch(path):
    try:
        out = subprocess.run(
            ["git", "-C", path, "branch", "--show-current"],
            capture_output=True, text=True, timeout=5,
        )
        return out.stdout.strip()
    except Exception:
        return ""


def split_segments(command):
    return [s for s in re.split(r"&&|\|\||;|\||\n", command) if s.strip()]


def parse_git(tokens, cwd):
    # returns (repo path, subcommand, args) or None when the segment is not a git call
    if not tokens or tokens[0] != "git":
        return None
    path, i = cwd, 1
    while i < len(tokens) and tokens[i].startswith("-"):
        if tokens[i] == "-C" and i + 1 < len(tokens):
            path = os.path.join(cwd, tokens[i + 1])
            i += 2
        elif tokens[i] == "-c" and i + 1 < len(tokens):
            i += 2
        else:
            i += 1
    if i >= len(tokens):
        return None
    return path, tokens[i], tokens[i + 1:]


def targets_main(refspec, branch):
    ref = refspec.lstrip("+")
    dst = ref.split(":", 1)[1] if ":" in ref else ref
    dst = dst.removeprefix("refs/heads/")
    return dst == PROTECTED or (dst == "HEAD" and branch == PROTECTED)


def check_push(args, branch):
    flags = [a for a in args if a.startswith("-")]
    positional = [a for a in args if not a.startswith("-")]
    if "--all" in flags or "--mirror" in flags:
        deny("pushing all branches would touch main; push your own branch explicitly")
    refspecs = positional[1:]
    if not refspecs:
        if "--tags" in flags or "--delete" in flags or "-d" in flags:
            return
        if branch == PROTECTED:
            deny("this would push main directly; main moves only through merged PRs")
        return
    if any(targets_main(r, branch) for r in refspecs):
        deny("this would push main directly; main moves only through merged PRs")


def main():
    data = json.load(sys.stdin)
    command = data.get("tool_input", {}).get("command", "")
    cwd = data.get("cwd") or "."
    for segment in split_segments(command):
        try:
            tokens = shlex.split(segment)
        except ValueError:
            continue
        parsed = parse_git(tokens, cwd)
        if not parsed:
            continue
        path, sub, args = parsed
        branch = current_branch(path)
        if sub in WRITE_SUBCOMMANDS and branch == PROTECTED:
            deny(f"git {sub} on main is blocked; create a branch first (docs/agents/git.md)")
        if sub == "push":
            check_push(args, branch)


if __name__ == "__main__":
    main()
