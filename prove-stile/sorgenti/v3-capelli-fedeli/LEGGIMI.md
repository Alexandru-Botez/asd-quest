# Immagini di Hana: metodo «capelli fedeli» (in uso nel gioco)

Da qui si rigenerano tutte le immagini di `assets/hana/`. Si parte sempre dai disegni in `originali/`, mai da
`assets/hana/`, che contiene già il risultato.

## Cosa serve

- **ComfyUI** acceso su `http://127.0.0.1:8188` (provato con la versione portable 0.48 e una scheda da 12 GB).
- Il modello **chosen-mix XL v4.1**, da https://civitai.com/models/1064295/chosen-mixxl, in `ComfyUI/models/checkpoints/`
  con il nome `chosen-mix_XLV4.1.safetensors`. Pesa 6,9 GB, per questo non è nella repo.
  SHA-256: `bc3d335767c805a754eb4c0a3a039820b589d05fff9a586fde6418a19e2f66ef`
- **Python** con `numpy` e `pillow`.

Se ComfyUI non è in `C:/AI/ComfyUI_windows_portable`, imposta `COMFY_INPUT` con la sua cartella `input`
(e `COMFY_URL` se l'indirizzo è un altro).

## Comandi, dalla radice della repo

```bash
V=prove-stile/sorgenti/v3-capelli-fedeli
python $V/fedele.py                                     # 1. gli 8 vestiti           -> corpi/
python $V/visi3.py                                      # 2. 14 visi, occhi, bocca   -> hana/
python $V/chiusi3.py                                    # 3. occhi chiusi per viso   -> closed/
python $V/monta3.py                                     # 4. montaggio               -> assets/hana/ e closed_fin/
python tools/build_eye_layers.py --chiusi $V/closed_fin # 5. occhi a livelli         -> assets/hana/eyes-*.webp
node tests/verify.js
```

I primi tre comandi accettano i nomi da rifare, per esempio `fedele.py divisa,felpa` o `visi3.py shy`.
I visi e gli occhi dipendono dalla divisa: se cambia `corpi/divisa.png`, rifai tutto dal punto 2.
Per provare senza toccare nulla: variabile `LAVORO` con un'altra cartella, e `monta3.py corpi,visi ALTRA_CARTELLA`.

Controllato il 12 dicembre 2026: due vestiti, un viso e un battito rigenerati da qui sono identici pixel per pixel,
sullo stesso computer. Con un'altra scheda video possono esserci piccole differenze.

## Regole da non perdere

- La sagoma (trasparenza) resta quella dell'originale, e i capelli hanno poca libertà (`H` = 0.3).
- Niente ripasso delle linee sui capelli: creava bordi neri solo su alcune ciocche.
- Non partire da sfondo bianco: lasciava pixel bianchi tra le ciocche.
- Fermaglio e scritta «O(1)» della felpa restano quelli originali.
- Hana deve sembrare un'adulta di 20 anni.

## File

| File | Cosa contiene |
|---|---|
| `originali/` | i 24 disegni di partenza |
| `jobs_outfit.json`, `testi.py` | testi (prompt) per vestiti e visi |
| `corpi/`, `hana/`, `closed/`, `closed_fin/` | risultati di ogni passaggio |
| `fori.py`, `crisp.py` | chiusura dei forellini e ripasso leggero, usati da `monta3.py` |
| `sim.py` | simula sguardo e battito: `python sim.py RADICE_REPO uscita.png normal,wink` |
