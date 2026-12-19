#!/usr/bin/env python3
"""Gera os WebP em baixa usados pelo cliente a partir dos assets reais.

Fontes esperadas no workspace do projeto:
  ../agora_cliente/assets_ultima_versao_20261218/assets
  ../agora_arte/icones_faccoes_aprovados_felipe.png

Os PNG originais continuam no Google Drive. Este script só produz as
cópias leves de runtime em src/assets, nos nomes que o cliente procura.
"""
from pathlib import Path
from PIL import Image
import csv
import hashlib

ROOT = Path(__file__).resolve().parents[1]
WORKSPACE = ROOT.parent
ORIGINAIS = WORKSPACE / "agora_cliente/assets_ultima_versao_20261218/assets"
DESTINO = ROOT / "src/assets"

FACCOES = {
    "br1964": ("br-1964", "pecas_BR1964.png"),
    "oposicao": ("oposicao", "pecas_OP_Oposicao.png"),
    "frente-nacional": ("frente-nacional", "pecas_FN_Frente_Nacional.png"),
    "frente-popular": ("frente-popular", "pecas_FP_Frente_Popular.png"),
}
CAPAS = {
    "br1964": "br-1964.png",
    "oposicao": "oposicao-variacao-aprovada.png",
    "frente-nacional": "frente-nacional.png",
    "frente-popular": "frente-popular.png",
}
VERSOS = ["faccao", "eventos", "escandalos", "reviravoltas", "desenvolvimentos", "virgulas"]
# Centros aproximados dos medalhões liberados na prancha oficial 1920x1200.
ICONES = {
    "br1964": (1202, 625),
    "frente-popular": (337, 960),
    "frente-nacional": (782, 960),
    "oposicao": (1647, 960),
}


def salvar(origem: Path, destino: Path, largura: int, qualidade: int = 78) -> dict:
    if not origem.exists():
        raise FileNotFoundError(origem)
    destino.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(origem) as imagem:
        imagem = imagem.convert("RGB")
        if imagem.width > largura:
            altura = round(imagem.height * largura / imagem.width)
            imagem = imagem.resize((largura, altura), Image.LANCZOS)
        imagem.save(destino, "WEBP", quality=qualidade, method=6)
        tamanho = imagem.size
    dados = destino.read_bytes()
    return {
        "arquivo": destino.relative_to(ROOT).as_posix(),
        "origem": origem.name,
        "largura": tamanho[0],
        "altura": tamanho[1],
        "bytes": len(dados),
        "sha256": hashlib.sha256(dados).hexdigest(),
    }


def main() -> None:
    registros = []

    for fac_id, (pasta, pecas) in FACCOES.items():
        cartas = sorted((ORIGINAIS / "cartas" / pasta).glob("*.png"))
        if len(cartas) != 20:
            raise RuntimeError(f"{pasta}: esperadas 20 cartas, encontradas {len(cartas)}")
        for numero, carta in enumerate(cartas, 1):
            registros.append(salvar(carta, DESTINO / f"decks/{fac_id}-{numero:02d}.webp", 420))
        registros.append(salvar(ORIGINAIS / "capas" / CAPAS[fac_id], DESTINO / f"capas/{fac_id}.webp", 520, 82))
        registros.append(salvar(ORIGINAIS / "pecas" / pecas, DESTINO / f"pecas/{fac_id}.webp", 760, 80))

    master = sorted((ORIGINAIS / "cartas/master").glob("*.png"))
    if len(master) != 53:
        raise RuntimeError(f"master: esperadas 53 cartas, encontradas {len(master)}")
    for carta in master:
        registros.append(salvar(carta, DESTINO / f"decks/master-{carta.stem}.webp", 420))

    for verso in VERSOS:
        registros.append(salvar(ORIGINAIS / f"versos/verso_{verso}.png", DESTINO / f"versos/{verso}.webp", 420))

    prancha = WORKSPACE / "agora_arte/icones_faccoes_aprovados_felipe.png"
    with Image.open(prancha) as imagem:
        imagem = imagem.convert("RGB")
        for fac_id, (x, y) in ICONES.items():
            raio = 105
            recorte = imagem.crop((x - raio, y - raio, x + raio, y + raio)).resize((320, 320), Image.LANCZOS)
            destino = DESTINO / f"icones/{fac_id}.webp"
            destino.parent.mkdir(parents=True, exist_ok=True)
            recorte.save(destino, "WEBP", quality=84, method=6)
            dados = destino.read_bytes()
            registros.append({
                "arquivo": destino.relative_to(ROOT).as_posix(),
                "origem": prancha.name,
                "largura": 320,
                "altura": 320,
                "bytes": len(dados),
                "sha256": hashlib.sha256(dados).hexdigest(),
            })

    manifesto = DESTINO / "MANIFESTO_RUNTIME.csv"
    with manifesto.open("w", newline="", encoding="utf-8") as arquivo:
        escritor = csv.DictWriter(arquivo, fieldnames=list(registros[0]))
        escritor.writeheader()
        escritor.writerows(registros)

    total = sum(item["bytes"] for item in registros)
    print(f"{len(registros)} assets de runtime, {total / 1024 / 1024:.2f} MiB")
    print(manifesto)


if __name__ == "__main__":
    main()
