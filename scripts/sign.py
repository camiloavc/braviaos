"""Sign the aligned APK using environment-supplied keystore credentials (never hardcoded)."""
from pathlib import Path
import os, subprocess, sys

tools = Path(sys.argv[1])
keystore = os.environ.get("BRAVIA_KEYSTORE", str(tools / "braviaos.keystore"))
alias = os.environ.get("BRAVIA_KEY_ALIAS", "braviaos")
ks_pass = os.environ.get("KS_SECRET")
key_pass = os.environ.get("KEY_SECRET", ks_pass)
if not ks_pass:
    raise SystemExit("Set KS_SECRET (and optionally KEY_SECRET, BRAVIA_KEYSTORE, BRAVIA_KEY_ALIAS) before signing.")

env = dict(os.environ, KS_SECRET=ks_pass, KEY_SECRET=key_pass)
subprocess.run(
    [
        str(tools / "android-sdk/build-tools/34.0.0/apksigner"),
        "sign",
        "--ks", keystore,
        "--ks-pass", "env:KS_SECRET",
        "--key-pass", "env:KEY_SECRET",
        "--ks-key-alias", alias,
        "--out", sys.argv[3],
        sys.argv[2],
    ],
    check=True,
    env=env,
)
