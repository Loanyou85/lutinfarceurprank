#!/usr/bin/env sh
# Génère les bruitages utilisés au montage, entièrement synthétisés avec ffmpeg :
# aucune licence tierce. Pour utiliser une banque de sons libres de droits (CC0),
# déposez simplement vos propres step.wav / bell.wav / ambience.wav dans assets/sfx/ :
# les fichiers existants ne sont pas écrasés.
set -eu
DIR="$(cd "$(dirname "$0")/.." && pwd)/assets/sfx"
mkdir -p "$DIR"
ff() { ffmpeg -hide_banner -loglevel error -y "$@"; }

# Petit pas de jouet sur un parquet / tapis : bruit rose filtré, attaque brève.
[ -f "$DIR/step.wav" ] || ff -f lavfi -i "anoisesrc=d=0.09:color=pink:amplitude=0.9:seed=7" \
  -af "highpass=f=180,lowpass=f=2200,afade=t=in:d=0.004,afade=t=out:st=0.012:d=0.075,volume=0.9" \
  -ar 44100 -ac 1 "$DIR/step.wav"

# Grelot doré : quatre petits tintements métalliques (partiels inharmoniques, décroissance rapide).
[ -f "$DIR/bell.wav" ] || ff -f lavfi -i "aevalsrc='0.28*(sin(2*PI*2637*t)+0.55*sin(2*PI*3951*t)+0.35*sin(2*PI*5274*t)+0.2*sin(2*PI*6643*t))*exp(-22*mod(t,0.13))*lt(t,0.52)':s=44100:d=0.75" \
  -af "afade=t=out:st=0.5:d=0.25" -ac 1 "$DIR/bell.wav"

# Ambiance de pièce la nuit : souffle grave + léger ronflement électrique de caméra.
[ -f "$DIR/ambience.wav" ] || ff -f lavfi -i "anoisesrc=d=12:color=brown:amplitude=0.35:seed=3" \
  -f lavfi -i "sine=f=50:d=12" \
  -filter_complex "[0]lowpass=f=420[a];[1]volume=0.012[b];[a][b]amix=inputs=2:normalize=0,volume=0.35" \
  -ar 44100 -ac 1 "$DIR/ambience.wav"

echo "Bruitages prêts dans $DIR"
