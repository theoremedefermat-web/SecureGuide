# Voix clonée de Stéphane (Chatterbox multilingue, gratuit, local, CPU ~1 min/phrase).
# Usage : python voix-clone.py ref.wav dossier_sortie texte.txt   (une ligne = une scène)
# Prérequis : venv avec chatterbox-tts et "setuptools<81" ; hôtes Hugging Face autorisés.
import sys, time, torch, torchaudio
torch.set_num_threads(4)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
ref, outdir = sys.argv[1], sys.argv[2]; lines = open(sys.argv[3], encoding='utf-8').read().strip().split('\n')
t=time.time(); m = ChatterboxMultilingualTTS.from_pretrained(device="cpu"); print("load", round(time.time()-t), flush=True)
for i,tx in enumerate(lines):
    t=time.time(); torch.manual_seed(7)
    w = m.generate(tx, language_id="fr", audio_prompt_path=ref, exaggeration=0.4, cfg_weight=0.5, temperature=0.7)
    torchaudio.save(f"{outdir}/s{i}.wav", w, m.sr); print(i, round(time.time()-t), "s", round(w.shape[1]/m.sr,1), flush=True)
