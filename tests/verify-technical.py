"""Independent executable examples; no production, network, tenant or device changes."""
import json, subprocess, sqlite3, ipaddress, tempfile, os
from pathlib import Path

root = Path(__file__).resolve().parent.parent
with tempfile.TemporaryDirectory() as tmp:
    out = Path(tmp) / "review.json"
    subprocess.run(["node", "tests/validate.mjs", "--export-review"], cwd=root,
                   env={**os.environ, "ACADEMY_REVIEW_FILE": str(out)}, check=True, stdout=subprocess.DEVNULL)
    lessons = json.loads(out.read_text())["lessons"]
    # Real Python interpreter: exact commands and expected examples from lesson 1520.
    for command, fixture in zip(lessons[1520]["lab"]["goal"], lessons[1520]["lab"]["outputs"]):
        result = subprocess.check_output(["bash", "-c", command], text=True, cwd=tmp).strip()
        assert result == fixture.split("\n", 1)[1].strip(), (command, result, fixture)
    # Bash syntax check succeeds even for a missing runtime dependency. Bad syntax fails.
    script = Path(tmp) / "script.sh"
    script.write_text("command_that_does_not_exist_12345\n")
    checked = subprocess.check_output(["bash", "-c", lessons[1521]["lab"]["goal"][0] + "; " + lessons[1521]["lab"]["goal"][1]], text=True, cwd=tmp)
    assert checked.strip() == "0"
    assert subprocess.run(["bash", str(script)], capture_output=True).returncode == 127
    script.write_text("if true; then\n")
    assert subprocess.run(["bash", "-n", str(script)], capture_output=True).returncode != 0
    # Git: a clean tree with a commit is not evidence of external approval.
    repo=Path(tmp)/"repo"; repo.mkdir(); (repo/"script.sh").write_text("echo example\n")
    def git(*args): return subprocess.check_output(["git", *args], text=True, cwd=repo).strip()
    git("init", "-q", "-b", "main")
    git("add", "script.sh")
    git("-c", "user.name=Academy test", "-c", "user.email=test@example.test", "commit", "-qm", "Example")
    assert git("status", "--short", "--branch") == "## main"
    assert git("log", "--oneline", "-5").endswith("Example")
    # The IPv4 /32 in the corrected route example is nonmatching.
    dst = ipaddress.ip_address("10.20.5.9")
    routes = list(map(ipaddress.ip_network, ["10.20.5.8/32", "10.20.5.0/24", "10.20.0.0/16", "0.0.0.0/0"]))
    assert max((r for r in routes if dst in r), key=lambda r:r.prefixlen).prefixlen == 24
    assert len(list(ipaddress.ip_network("192.0.2.0/31").hosts())) == 2
    # SQLite's documented differences from ordinary SQL primary key expectations.
    with sqlite3.connect(":memory:") as db:
        db.execute("CREATE TABLE legacy (k TEXT PRIMARY KEY)")
        db.execute("INSERT INTO legacy VALUES (NULL)")
        db.execute("INSERT INTO legacy VALUES (NULL)")
        assert db.execute("SELECT count(*) FROM legacy").fetchone()[0] == 2
        db.execute("CREATE TABLE strictkey (k TEXT PRIMARY KEY NOT NULL)")
        try:
            db.execute("INSERT INTO strictkey VALUES (NULL)")
        except sqlite3.IntegrityError:
            pass
        else:
            raise AssertionError("NOT NULL key constraint failed")
    with sqlite3.connect(":memory:") as db:
        db.execute("PRAGMA foreign_keys=ON")
        db.executescript("CREATE TABLE parent(id INTEGER PRIMARY KEY); CREATE TABLE child(id INTEGER REFERENCES parent(id));")
        try:
            db.execute("INSERT INTO child VALUES (1)")
        except sqlite3.IntegrityError:
            pass
        else:
            raise AssertionError("foreign key enforcement failed")
    # Real filesystem requested mode + umask, ordinary directory (no inherited ACL assumed).
    old = os.umask(0o027)
    try:
        fd = os.open(Path(tmp) / "mode-test", os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o666)
        os.close(fd)
    finally:
        os.umask(old)
    assert (Path(tmp) / "mode-test").stat().st_mode & 0o777 == 0o640
print("PASS: executable Python CSV/JSON examples, Bash syntax/runtime distinction, Git local state, IPv4 routing and /31, SQLite NULL/FK behavior, and ordinary umask.")
