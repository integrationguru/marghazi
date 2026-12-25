# Printable card

`margazhi-letter.pdf` (8.5×11in) and `margazhi-a4.pdf` are the same card at the
two paper sizes. Both carry Krishna from door 02 and a QR code pointing at
<https://integrationguru.github.io/marghazi/>.

| File | What it is |
|---|---|
| `flyer.html` | the source. Edit it, then re-print (see below). |
| `krishna.png` | Krishna cropped from `images/02.jpg`, 1185×945 — 3.95in wide at 300dpi. |
| `qr.svg` | the QR code as vector, for any size. |
| `qr.png` | the same at 888px, if a raster is easier. |

The QR is version 4 at error-correction level Q, so it survives a quarter of
the code being smudged or covered. Printed at 2.35in it reads from arm's
length. Keep the white border around it — that quiet zone is what the camera
locks onto.

To re-print after editing `flyer.html`:

    python3 -m http.server 8777
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
      --headless --no-pdf-header-footer --virtual-time-budget=9000 \
      --print-to-pdf=print/margazhi-letter.pdf \
      http://localhost:8777/print/flyer.html

Change `@page { size: letter }` to `a4` for the other size. Chrome has to fetch
the fonts from Google, so it needs a network connection; the finished PDF
embeds them and does not.

To point the QR somewhere else:

    python3 -c "import segno; segno.make('https://example.com', error='q') \
      .save('print/qr.svg', scale=10, border=2, dark='#3a2410', light=None)"
