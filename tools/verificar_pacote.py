#!/usr/bin/env python3
"""Confere se o pacote offline tem cliente e todos os assets dinâmicos."""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
html = (SRC / "index.html").read_text(encoding="utf-8", errors="ignore")

esperados = []
for fac in ["br1964", "oposicao", "frente-nacional", "frente-popular"]:
    esperados += [f"assets/decks/{fac}-{n:02d}.webp" for n in range(1, 21)]
    esperados += [f"assets/capas/{fac}.webp", f"assets/icones/{fac}.webp", f"assets/pecas/{fac}.webp"]
for arte in sorted(set(re.findall(r'"art":\s*"([^"]+)"', html))):
    esperados.append(f"assets/decks/master-{arte}.webp")
for verso in ["faccao", "eventos", "escandalos", "reviravoltas", "desenvolvimentos", "virgulas"]:
    esperados.append(f"assets/versos/{verso}.webp")

faltando = [item for item in esperados if not (SRC / item).exists()]
externos = re.findall(r'(?:src|href)=["\']https?://', html)
print(f"cliente: {(SRC / 'index.html').stat().st_size / 1024 / 1024:.2f} MiB")
print(f"assets dinâmicos esperados: {len(esperados)}")
print(f"faltando: {len(faltando)}")
for item in faltando:
    print(" -", item)
print(f"referências externas src/href: {len(externos)}")
sys.exit(1 if faltando or externos else 0)
