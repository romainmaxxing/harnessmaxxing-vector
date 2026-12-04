"""Vector: the workspace as a map (projects, topics, memories, plans, skills, recent sessions and their links).

GET graph[?days=21|60|0][&fresh=1] -> {generated, root, days, since, nodes, edges}; days = sessions period
(0 = all), cached 5 min per period in state_dir (fresh=1 recomputes).

Reads, never writes: the Markdown files of the workspace (CLAUDE.md, memory*.md, plans/, UPPERCASE.md files, skills)
and the session records of Harness Maxxing (title, dates, last answer, files read or written). It writes only its
cache in its own state_dir, uses no key and makes no network call.
"""
import json
import os
import re
import time
from pathlib import Path

TTL = 300
DAYS = 21
MAX_SESSIONS = 1200
# folders never walked (code, builds, uploads), and the files kept: CLAUDE.md, memory*.md, UPPERCASE.md (README, PLAN...)
SKIP = {"node_modules", "repo", ".git", "attachments", "work", "tmp", "dist", "build", "vendor", "venv", ".venv"}
KEEP = re.compile(r"^(CLAUDE|memory[-\w]*|[A-Z][A-Z0-9_-]*)\.md$")
RE_PATH = re.compile(r"projects/([\w.-]+)/topics/([\w.-]+)(/[\w./-]+\.md)?")
RE_TOPIC = re.compile(r"`(?:topics/)?([\w-]+)/([\w-]+)`|topic `([\w-]+)`|`topics/([\w-]+)`")
RE_MDLINK = re.compile(r"\]\(([^)\s]+\.md)\)|`([\w./-]+\.md)`|\[\[([^\]|#]+)")
RE_TOUCH = re.compile(r'"file_path": *"(/[^"]+)"')


def _excerpt(txt, first_par=False):
    t = re.sub(r"^---\n.*?\n---\n", "", txt, flags=re.S)
    out = []
    for line in t.splitlines():
        line = line.strip()
        if line.startswith("#") or line.startswith("@"):
            if first_par and out:
                break
            continue
        if not line:
            if first_par and out:
                break
            if out and out[-1]:
                out.append("")
            continue
        out.append(line)
        if sum(map(len, out)) > 420:
            break
    return "\n".join(out).strip()[:480]


def sessions_dir(ctx):
    """The sessions of Harness Maxxing: <state>/sessions, next to <state>/extensions/<id>/ (the state_dir)."""
    env = os.environ.get("MAXXING_STATE")
    return Path(env) / "sessions" if env else Path(ctx["state_dir"]).resolve().parents[1] / "sessions"


def build(workspace, sessions, days=DAYS):
    W = Path(workspace)
    SESSIONS = Path(sessions)
    nodes, edges, idx = [], set(), {}

    def add(nid, kind, label, **kw):
        if nid not in idx:
            idx[nid] = len(nodes)
            nodes.append(dict(id=nid, kind=kind, label=label, **kw))
        return nid

    def edge(a, b, kind):
        if a in idx and b in idx and a != b:
            edges.add((a, b, kind))

    def fmeta(fp):
        s = fp.stat()
        return dict(path=str(fp.relative_to(W)), size=s.st_size, mtime=int(s.st_mtime))

    projects = W / "projects"
    for p in sorted(projects.iterdir()) if projects.is_dir() else []:
        if not p.is_dir() or p.name.startswith("."):
            continue
        pid = add(f"p:{p.name}", "project", p.name, project=p.name, dir=str(p.relative_to(W)))
        tdir = p / "topics"
        for t in sorted(tdir.iterdir()) if tdir.is_dir() else []:
            if not t.is_dir() or t.name.startswith("."):
                continue
            tid = add(f"t:{p.name}/{t.name}", "topic", t.name, project=p.name, dir=str(t.relative_to(W)))
            edge(pid, tid, "tree")
            for root, dirs, files in os.walk(t):
                dirs[:] = [d for d in dirs if d not in SKIP and not d.startswith("wt-") and not d.startswith(".")]
                rel = Path(root).relative_to(t)
                if len(rel.parts) > 3:
                    dirs[:] = []
                    continue
                for f in files:
                    if not f.endswith(".md") or not (KEEP.match(f) or "plans" in rel.parts):
                        continue
                    fp = Path(root) / f
                    kind = "memory" if f.startswith("memory") else "claude" if f == "CLAUDE.md" else "plan" if "plans" in rel.parts else "doc"
                    lab = f if not rel.parts else f"{rel}/{f}"
                    m = fmeta(fp)
                    add(f"f:{m['path']}", kind, lab, project=p.name, where=f"{p.name}/{t.name}", **m)
                    edge(tid, f"f:{m['path']}", "tree")
            for sk in sorted((t / ".claude" / "skills").glob("*/SKILL.md")):
                m = fmeta(sk)
                add(f"f:{m['path']}", "skill", "skill " + sk.parent.name, project=p.name, where=f"{p.name}/{t.name}", **m)
                edge(tid, f"f:{m['path']}", "tree")
        for f in ("CLAUDE.md", "memory.md"):
            if (p / f).exists():
                m = fmeta(p / f)
                add(f"f:{m['path']}", "memory" if f[0] == "m" else "claude", f, project=p.name, **m)
                edge(pid, f"f:{m['path']}", "tree")
    for f in ("CLAUDE.md", "memory.md"):
        if (W / f).exists():
            add(f"f:{f}", "memory" if f[0] == "m" else "claude", f"workspace/{f}", project="(workspace)", **fmeta(W / f))

    # links between files
    topics = {n["id"][2:] for n in nodes if n["kind"] == "topic"}
    files = [n for n in nodes if n["id"].startswith("f:")]
    byname = {}
    for n in files:
        byname.setdefault(Path(n["path"]).name, []).append(n["id"])
    texts = {}
    for n in files:
        try:
            txt = (W / n["path"]).read_text(errors="ignore")[:200000]
        except OSError:
            continue
        texts[n["id"]] = txt
        here = W / n["path"]
        for m in RE_PATH.finditer(txt):
            if m.group(3):
                edge(n["id"], f"f:projects/{m.group(1)}/topics/{m.group(2)}{m.group(3)}", "link")
            edge(n["id"], f"t:{m.group(1)}/{m.group(2)}", "mention")
        for m in RE_TOPIC.finditer(txt):
            if m.group(1) and f"{m.group(1)}/{m.group(2)}" in topics:
                edge(n["id"], f"t:{m.group(1)}/{m.group(2)}", "mention")
            t = m.group(3) or m.group(4)
            if t and f"{n['project']}/{t}" in topics:
                edge(n["id"], f"t:{n['project']}/{t}", "mention")
        for m in RE_MDLINK.finditer(txt):
            tgt = m.group(1) or m.group(2) or m.group(3)
            if not tgt or tgt.startswith("http"):
                continue
            if m.group(3):
                tgt = tgt.strip() + ("" if tgt.endswith(".md") else ".md")
            try:
                r = str((here.parent / tgt).resolve().relative_to(W))
            except (ValueError, OSError):
                r = None
            if r and f"f:{r}" in idx:
                edge(n["id"], f"f:{r}", "link")
                continue
            name = Path(tgt).name
            same = [x for x in byname.get(name, []) if x.split("/")[1:2] == n["id"].split("/")[1:2]]
            if len(same) == 1 and name not in ("CLAUDE.md", "memory.md"):
                edge(n["id"], same[0], "link")

    # recent sessions
    cut = time.time() - days * 86400 if days else 0
    ss = []
    for j in SESSIONS.glob("*.json") if SESSIONS.is_dir() else []:
        try:
            if j.stat().st_mtime < cut:
                continue
            d = json.loads(j.read_text())
            if float(d.get("updated") or 0) >= cut:
                ss.append(d)
        except (OSError, ValueError, TypeError):
            continue
    ss.sort(key=lambda d: -float(d["updated"]))
    wroot = str(W) + "/"
    for d in ss[:MAX_SESSIONS]:
        path = d.get("path") or ""
        m = re.match(r"projects/([\w.-]+)/topics/([\w.-]+)(?:/agents/([\w.-]+))?$", path)
        if not m:
            continue
        sid = add(f"s:{d['id'][:8]}", "session", (d.get("title") or d["id"][:8])[:60], project=m.group(1),
                  where=f"{m.group(1)}/{m.group(2)}", sid=d["id"], tpath=path, updated=int(float(d["updated"])),
                  turns=int(d.get("turns") or 0), source="agent" if m.group(3) else d.get("source") or "web", agent=m.group(3) or "", cron=bool(d.get("cron")),
                  created=int(float(d.get("created") or d["updated"])), archived=bool(d.get("archived")),
                  running=d.get("state") == "running", excerpt=(d.get("last_text") or "")[:260])
        edge(sid, f"t:{m.group(1)}/{m.group(2)}", "in")
        log = SESSIONS / f"{d['id']}.log"
        if not log.exists():
            continue
        seen = set()
        try:
            with open(log, errors="ignore") as fh:
                for line in fh:
                    if '"Write"' not in line and '"Edit"' not in line and '"Read"' not in line:
                        continue
                    wrote = '"Edit"' in line or '"Write"' in line
                    for fp in RE_TOUCH.findall(line):
                        if not fp.startswith(wroot) or fp in seen:
                            continue
                        seen.add(fp)
                        edge(sid, f"f:{fp[len(wroot):]}", "wrote" if wrote else "read")
        except OSError:
            pass

    # excerpts
    for n in nodes:
        if n["id"] in texts:
            n["excerpt"] = _excerpt(texts[n["id"]])
        elif n["kind"] in ("topic", "project"):
            f = W / n["dir"] / "CLAUDE.md"
            try:
                n["excerpt"] = _excerpt(f.read_text(errors="ignore"), True)
            except OSError:
                pass
    kept = [n["created"] for n in nodes if n["kind"] == "session"]
    since = int(cut) if days else (min(kept) if kept else int(time.time()) - DAYS * 86400)
    return dict(generated=int(time.time()), root=str(W), days=days, since=since, nodes=nodes,
                edges=[dict(s=a, t=b, k=k) for a, b, k in sorted(edges)])


def handle(ctx, method, path, query, body):
    if method == "GET" and path == "graph":
        q = query or {}
        try:
            days = max(0, min(int(q.get("days", DAYS)), 3650))
        except (TypeError, ValueError):
            days = DAYS
        cache = Path(ctx["state_dir"]) / f"graph-{days}.json"
        fresh = str(q.get("fresh", "")) in ("1", "true")
        if not fresh and cache.exists() and time.time() - cache.stat().st_mtime < TTL:
            try:
                return json.loads(cache.read_text())
            except ValueError:
                pass
        data = build(ctx["workspace"], sessions_dir(ctx), days)
        tmp = cache.with_suffix(".tmp")
        tmp.write_text(json.dumps(data, ensure_ascii=False))
        tmp.replace(cache)
        return data
    return {"error": "not_found", "message": f"{method} {path}"}
