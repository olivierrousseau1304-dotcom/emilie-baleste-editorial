#!/usr/bin/env bash
# Régénère l'aperçu du CV affiché sur le site à partir du PDF.
# À relancer chaque fois que assets/cv/Emilie_Baleste_CV.pdf change.
# Nécessite pdftoppm (paquet poppler-utils).
set -euo pipefail
cd "$(dirname "$0")/.."
pdftoppm -r 150 -png -singlefile assets/cv/Emilie_Baleste_CV.pdf assets/img/cv-preview
echo "Aperçu mis à jour : assets/img/cv-preview.png"
