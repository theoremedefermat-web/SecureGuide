# Photos en bandeau (12:5) en tête des articles, tirées des images des Shorts : src/social/illus/<slug>.jpg
# Recadrage autour d'une hauteur choisie, léger éclaircissement, JPEG qualité 72. Sans outil à installer (System.Drawing).
# Usage : powershell -ExecutionPolicy Bypass -File social/outils/photos.ps1
Add-Type -AssemblyName System.Drawing
$root = Resolve-Path "$PSScriptRoot\..\.."
$out = Join-Path $root "src\social\illus"
New-Item -ItemType Directory -Force $out | Out-Null

# article = image source (dans social/shorts), centre vertical du recadrage (0 = haut, 1 = bas)
$map = [ordered]@{
  'appel-gendarme-plainte-arnaque'        = @('s002\img3.jpg', 0.50)
  'faux-conseiller-bancaire-arnaque'      = @('s007\img1.jpg', 0.55)
  'itsme-appel-arnaque'                   = @('s006\img3.jpg', 0.80)
  'sms-colis-frais-douane-arnaque'        = @('s004\img2.jpg', 0.62)
  'sms-controle-technique-expire-arnaque' = @('s009\img3.jpg', 0.40)
  'faux-pv-qr-code-pare-brise-arnaque'    = @('s010\img2.jpg', 0.50)
  'email-wero-payconiq-arnaque'           = @('s003\img1.jpg', 0.65)
  'mail-engie-fuite-donnees-arnaque'      = @('s003\img2.jpg', 0.40)
  'whatsapp-vote-concours-arnaque'        = @('s010\img1.jpg', 0.55)
  'virement-escroc-que-faire'             = @('s007\img3.jpg', 0.42)
  'compte-pirate-que-faire'               = @('s007\img2.jpg', 0.45)
  'donnees-fuite-que-faire'               = @('s005\img3.jpg', 0.45)
  'article-1-gestionnaire-mots-de-passe'  = @('s004\img1.jpg', 0.50)
  'nordpass-ou-1password'                 = @('s009\img1.jpg', 0.50)
  'article-2-vpn-famille'                 = @('s010\img3.jpg', 0.45)
  'article-3-antivirus-windows-11'        = @('s004\img3.jpg', 0.45)
  'antivirus-gratuit-ou-payant'           = @('s006\img1.jpg', 0.42)
  'antivirus-android-faut-il'             = @('s008\img1.jpg', 0.45)
  'bitdefender-avis'                      = @('s008\img3.jpg', 0.40)
}

$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$params = New-Object System.Drawing.Imaging.EncoderParameters 1
$params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 72L
# Éclaircir un peu (x1,12) pour des photos plus douces
$m = New-Object System.Drawing.Imaging.ColorMatrix
$m.Matrix00 = 1.12; $m.Matrix11 = 1.12; $m.Matrix22 = 1.12; $m.Matrix33 = 1; $m.Matrix44 = 1
$m.Matrix40 = 0.03; $m.Matrix41 = 0.03; $m.Matrix42 = 0.03
$attr = New-Object System.Drawing.Imaging.ImageAttributes
$attr.SetColorMatrix($m)

foreach ($slug in $map.Keys) {
  $src = Join-Path $root ("social\shorts\" + $map[$slug][0])
  $img = [System.Drawing.Image]::FromFile($src)
  $w = $img.Width; $h = [int]($w * 5 / 12)
  $y = [int](($img.Height - $h) * $map[$slug][1]); if ($y -lt 0) { $y = 0 }
  $bmp = New-Object System.Drawing.Bitmap $w, $h
  $gr = [System.Drawing.Graphics]::FromImage($bmp)
  $gr.InterpolationMode = 'HighQualityBicubic'
  $gr.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, $w, $h), 0, $y, $w, $h, 'Pixel', $attr)
  $dest = Join-Path $out ($slug + '.jpg')
  $bmp.Save($dest, $codec, $params)
  $gr.Dispose(); $bmp.Dispose(); $img.Dispose()
  '{0} {1} Ko' -f $slug, [int]((Get-Item $dest).Length / 1024)
}
