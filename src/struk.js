// Helper cetak struk thermal 58mm untuk POS BUMDes.
const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

const rp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')

export function cetakStruk(header = {}, items = []) {
  const w = window.open('', '_blank', 'width=380,height=640')
  if (!w) return false

  const rows = (items || [])
    .map(
      (it) => `<tr>
        <td>${esc(it.NAMA_PRODUK || '-')}<br><small>${Number(it.QTY) || 0} x ${rp(it.HARGA_SATUAN)}</small></td>
        <td style="text-align:right;vertical-align:top">${rp(it.SUBTOTAL)}</td>
      </tr>`,
    )
    .join('')

  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Struk</title>
<style>
@page{size:58mm auto;margin:4mm}
body{font-family:ui-monospace,Menlo,monospace;font-size:11px;color:#000;margin:0}
h2{font-size:13px;text-align:center;margin:0 0 2px;letter-spacing:.08em}
.center{text-align:center}
hr{border:0;border-top:1px dashed #000;margin:6px 0}
table{width:100%;border-collapse:collapse}
td{font-size:10.5px;padding:1px 0}
.big{font-size:13px;font-weight:700}
</style></head><body>
<h2>SIKAP-PRO</h2>
<div class="center">Bukti Transaksi Kasir</div>
<hr>
<div>ID: ${esc(header.ID_TRANSAKSI || '-')}</div>
<div>Waktu: ${esc(String(header.TANGGAL || '').replace('T', ' ').slice(0, 19))}</div>
<div>Kasir: ${esc(header.KASIR || '-')}</div>
<div>Metode: ${esc(header.METODE_BAYAR || '-')}</div>
<hr>
<table>${rows || '<tr><td colspan="2">Tidak ada rincian item.</td></tr>'}</table>
<hr>
<table><tr><td class="big">TOTAL</td><td class="big" style="text-align:right">${rp(header.TOTAL)}</td></tr></table>
<div class="center" style="margin-top:4px">Status: ${esc(header.STATUS || '-')}</div>
<hr>
<div class="center">Terima kasih</div>
<script>window.onload=function(){window.print()}<\/script>
</body></html>`

  w.document.open()
  w.document.write(html)
  w.document.close()
  return true
}
